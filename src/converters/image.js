const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { htmlToPdfBuffer, withCanvasWindow } = require('./render-win');

const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'avif', 'bmp', 'gif', 'svg', 'ico', 'tif', 'tiff'];

const MIME_MAP = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  bmp: 'image/bmp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
};

const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256];

function packIco(entries) {
  const count = entries.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const dir = Buffer.alloc(16 * count);
  let offset = 6 + 16 * count;
  entries.forEach(({ size, png }, i) => {
    const base = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, base);
    dir.writeUInt8(size >= 256 ? 0 : size, base + 1);
    dir.writeUInt8(0, base + 2);
    dir.writeUInt8(0, base + 3);
    dir.writeUInt16LE(1, base + 4);
    dir.writeUInt16LE(32, base + 6);
    dir.writeUInt32LE(png.length, base + 8);
    dir.writeUInt32LE(offset, base + 12);
    offset += png.length;
  });

  return Buffer.concat([header, dir, ...entries.map((e) => e.png)]);
}

function runFfmpeg(ffmpegPath, args, { onSpawn } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, args, { windowsHide: true });
    if (onSpawn) onSpawn(child);
    let stderr = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (c) => { stderr += c; });
    child.on('error', (err) => reject(err));
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(stderr.trim().split(/\r?\n/).at(-1) || 'FFmpeg image conversion failed.'));
    });
  });
}

async function toReadableDataUrl(filePath, ext, ffmpegPath, { onSpawn } = {}) {
  if (ext === 'tif' || ext === 'tiff') {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mainframe-tiff-'));
    const tmpPng = path.join(tmpDir, 'decoded.png');
    try {
      await runFfmpeg(
        ffmpegPath,
        ['-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file,pipe', '-i', filePath, '-frames:v', '1', tmpPng],
        { onSpawn },
      );
      const buf = fs.readFileSync(tmpPng);
      return `data:image/png;base64,${buf.toString('base64')}`;
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    }
  }
  const mime = MIME_MAP[ext] || 'application/octet-stream';
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

async function probeImage(filePath, sizeBytes, ffmpegPath, existingWin = null) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  const baseName = path.basename(filePath, path.extname(filePath));
  const dataUrl = await toReadableDataUrl(filePath, ext, ffmpegPath);

  const runProbe = (win) => win.webContents.executeJavaScript(`(async () => {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Could not decode that image file.'));
      img.src = ${JSON.stringify(dataUrl)};
    });
    const width = img.naturalWidth || img.width || 0;
    const height = img.naturalHeight || img.height || 0;
    let previewUrl = '';
    try {
      const thumbMax = 160;
      const w = Math.max(1, width || thumbMax);
      const h = Math.max(1, height || thumbMax);
      const scale = Math.min(1, thumbMax / Math.max(w, h));
      const tw = Math.max(1, Math.round(w * scale));
      const th = Math.max(1, Math.round(h * scale));
      const c = document.createElement('canvas');
      c.width = tw;
      c.height = th;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, tw, th);
      previewUrl = c.toDataURL('image/webp', 0.84);
    } catch {}
    return { width, height, previewUrl };
  })()`);

  const probe = existingWin ? await runProbe(existingWin) : await withCanvasWindow(runProbe);

  return {
    family: 'image',
    path: filePath,
    name: path.basename(filePath),
    baseName,
    ext: ext.toUpperCase(),
    size: sizeBytes,
    duration: 0,
    hasVideo: false,
    hasAudio: false,
    kind: 'image',
    width: probe.width,
    height: probe.height,
    previewUrl: probe.previewUrl || '',
    metaSummary: probe.width && probe.height ? `${probe.width}×${probe.height} px · ${ext.toUpperCase()}` : `${ext.toUpperCase()} image`,
  };
}

async function convertImage({ inputPath, outputPath, format, quality, maxSize = 0, ffmpegPath, onProgress, onSpawn, isCancelled }) {
  if (isCancelled?.()) return;
  const ext = path.extname(inputPath).replace(/^\./, '').toLowerCase();
  onProgress?.(null, 'decoding');
  const dataUrl = await toReadableDataUrl(inputPath, ext, ffmpegPath, { onSpawn });
  if (isCancelled?.()) return;

  if (format === 'pdf') {
    onProgress?.(null, 'rendering-pdf');
    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page { margin: 0; }
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #ffffff; }
  body { display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px; box-sizing: border-box; }
  img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
</style>
</head>
<body><img src="${dataUrl}" alt=""></body>
</html>`;
    const pdfBuf = await htmlToPdfBuffer(html, { pageSize: quality === 'letter' ? 'Letter' : 'A4', margins: 'none' });
    if (isCancelled?.()) return;
    fs.writeFileSync(outputPath, pdfBuf);
    return;
  }

  if (format === 'ico') {
    const sizes = quality === '256' ? [256] : ICO_SIZES;
    onProgress?.(0, 'building-ico');
    const entries = await withCanvasWindow(async (win) => {
      await win.webContents.executeJavaScript(`(async () => {
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error('Could not decode image.'));
          img.src = ${JSON.stringify(dataUrl)};
        });
        window.__mfImg = img;
      })()`);
      const out = [];
      for (let i = 0; i < sizes.length; i++) {
        if (isCancelled?.()) return out;
        const size = sizes[i];
        const b64 = await win.webContents.executeJavaScript(`(() => {
          const img = window.__mfImg;
          const w = img.naturalWidth || 256;
          const h = img.naturalHeight || 256;
          const c = document.createElement('canvas');
          c.width = ${size};
          c.height = ${size};
          const ctx = c.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          const scale = Math.min(${size} / w, ${size} / h);
          const dw = Math.max(1, Math.round(w * scale));
          const dh = Math.max(1, Math.round(h * scale));
          const dx = Math.floor((${size} - dw) / 2);
          const dy = Math.floor((${size} - dh) / 2);
          ctx.drawImage(img, dx, dy, dw, dh);
          return c.toDataURL('image/png').split(',')[1];
        })()`);
        out.push({ size, png: Buffer.from(b64, 'base64') });
        onProgress?.(Math.round(((i + 1) / sizes.length) * 100), 'building-ico');
      }
      return out;
    });
    if (isCancelled?.()) return;
    fs.writeFileSync(outputPath, packIco(entries));
    return;
  }

  // Rasterize via Chromium canvas (handles SVG, AVIF, WebP, ICO, transparent PNG -> white JPG cleanly)
  const needsFfmpegEncode = format === 'bmp' || format === 'avif';
  const canvasMime = format === 'jpg'
    ? 'image/jpeg'
    : format === 'webp'
      ? 'image/webp'
      : 'image/png';
  const canvasQuality = format === 'jpg'
    ? ({ high: 0.95, balanced: 0.85, small: 0.70 }[quality] ?? 0.85)
    : format === 'webp'
      ? ({ high: 0.92, balanced: 0.82, small: 0.68 }[quality] ?? 0.82)
      : 1;
  const fillWhite = format === 'jpg' || format === 'bmp';

  onProgress?.(null, needsFfmpegEncode ? 'rasterizing' : 'encoding');
  const limit = Number(maxSize) || 0;
  const b64 = await withCanvasWindow((win) => win.webContents.executeJavaScript(`(async () => {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Could not decode image.'));
      img.src = ${JSON.stringify(dataUrl)};
    });
    const origW = Math.max(1, img.naturalWidth || img.width || 512);
    const origH = Math.max(1, img.naturalHeight || img.height || 512);
    const limit = ${limit};
    const scale = limit > 0 && Math.max(origW, origH) > limit ? limit / Math.max(origW, origH) : 1;
    const w = Math.max(1, Math.round(origW * scale));
    const h = Math.max(1, Math.round(origH * scale));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (${JSON.stringify(fillWhite)}) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.drawImage(img, 0, 0, w, h);
    return c.toDataURL(${JSON.stringify(canvasMime)}, ${canvasQuality}).split(',')[1];
  })()`));

  const buf = Buffer.from(b64, 'base64');
  if (isCancelled?.()) return;

  if (!needsFfmpegEncode) {
    fs.writeFileSync(outputPath, buf);
    return;
  }

  // Encode BMP or AVIF via bundled FFmpeg from the clean rasterized PNG
  onProgress?.(null, format === 'avif' ? 'encoding-avif' : 'encoding');
  const tmpPng = `${outputPath}.src.png`;
  fs.writeFileSync(tmpPng, buf);
  try {
    if (isCancelled?.()) return;
    if (format === 'bmp') {
      await runFfmpeg(
        ffmpegPath,
        ['-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file,pipe', '-i', tmpPng, '-frames:v', '1', outputPath],
        { onSpawn },
      );
    } else if (format === 'avif') {
      const crf = { high: '24', balanced: '32', small: '42' }[quality] || '32';
      await runFfmpeg(ffmpegPath, [
        '-hide_banner', '-loglevel', 'error', '-y',
        '-protocol_whitelist', 'file,pipe',
        '-i', tmpPng,
        '-frames:v', '1',
        '-vf', 'scale=max(2\\,trunc(iw/2)*2):max(2\\,trunc(ih/2)*2)',
        '-c:v', 'libaom-av1',
        '-still-picture', '1',
        '-crf', crf,
        '-b:v', '0',
        '-cpu-used', '6',
        '-pix_fmt', 'yuv420p',
        outputPath,
      ], { onSpawn });
    }
  } finally {
    try { fs.rmSync(tmpPng, { force: true }); } catch {}
  }
}

module.exports = {
  IMAGE_EXTS,
  probeImage,
  convertImage,
};
