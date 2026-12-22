const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { sanitizeFilename } = require('../ytdlp');
const {
  INPUT_VIDEO_EXTS,
  INPUT_AUDIO_EXTS,
  createConvertProgressTracker,
  errorFromFfmpegStderr,
} = require('../converter');
const { withCanvasWindow } = require('./render-win');

const COMPRESS_IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'avif', 'bmp', 'gif', 'tif', 'tiff'];
const COMPRESS_VIDEO_EXTS = [...INPUT_VIDEO_EXTS];
const COMPRESS_AUDIO_EXTS = [...INPUT_AUDIO_EXTS];
const COMPRESS_EXTS = [
  ...COMPRESS_VIDEO_EXTS,
  ...COMPRESS_IMAGE_EXTS,
  ...COMPRESS_AUDIO_EXTS,
];

const COMPRESS_LEVELS = ['light', 'balanced', 'strong', 'target'];
const COMPRESS_FORMAT_MODES = ['same', 'smallest'];
const COMPRESS_MAX_DIMS = [0, 1080, 720, 480];
const COMPRESS_CODECS = ['h264', 'h265'];
const COMPRESS_MAX_FPS = [0, 30];
const MIN_TARGET_SIZE_MB = 0.2;
const MAX_TARGET_SIZE_MB = 4096;

function assertValidTargetSizeMb(targetSizeMb) {
  const mb = Number(targetSizeMb);
  if (!Number.isFinite(mb) || mb < MIN_TARGET_SIZE_MB || mb > MAX_TARGET_SIZE_MB) {
    throw new Error(`Target size must be between ${MIN_TARGET_SIZE_MB} MB and ${MAX_TARGET_SIZE_MB} MB.`);
  }
  return mb;
}

function imageHasMetadata(filePath, ext) {
  try {
    const fd = fs.openSync(filePath, 'r');
    try {
      const stat = fs.fstatSync(fd);
      const readLen = Math.min(stat.size, 256 * 1024);
      if (readLen < 12) return false;
      const buf = Buffer.alloc(readLen);
      fs.readSync(fd, buf, 0, readLen, 0);

      if (ext === 'jpg' || ext === 'jpeg') {
        if (buf[0] !== 0xff || buf[1] !== 0xd8) return false;
        let offset = 2;
        while (offset + 4 <= buf.length) {
          if (buf[offset] !== 0xff) break;
          while (offset < buf.length && buf[offset] === 0xff) offset++;
          if (offset >= buf.length) break;
          const marker = buf[offset++];
          if (marker === 0xd9 || marker === 0xda) break; // EOI / SOS
          if (marker >= 0xd0 && marker <= 0xd7) continue;
          if (offset + 2 > buf.length) break;
          const segLen = buf.readUInt16BE(offset);
          if (segLen < 2) break;
          // APP1 (EXIF/XMP), APP13 (IPTC/Photoshop), COM (comment)
          if (marker === 0xe1 || marker === 0xed || marker === 0xfe) return true;
          offset += segLen;
        }
        return false;
      }

      if (ext === 'png') {
        if (buf.subarray(0, 8).compare(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) !== 0) {
          return false;
        }
        let offset = 8;
        while (offset + 8 <= buf.length) {
          const len = buf.readUInt32BE(offset);
          const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
          if (type === 'eXIf' || type === 'tEXt' || type === 'iTXt' || type === 'zTXt') return true;
          if (type === 'IEND') break;
          offset += 12 + len;
        }
        return false;
      }

      if (ext === 'webp') {
        if (buf.subarray(0, 4).toString('ascii') !== 'RIFF' || buf.subarray(8, 12).toString('ascii') !== 'WEBP') {
          return false;
        }
        let offset = 12;
        while (offset + 8 <= buf.length) {
          const fourcc = buf.subarray(offset, offset + 4).toString('ascii');
          const chunkSize = buf.readUInt32LE(offset + 4);
          if (fourcc === 'EXIF' || fourcc === 'XMP ') return true;
          offset += 8 + chunkSize + (chunkSize % 2);
        }
        return false;
      }
    } finally {
      fs.closeSync(fd);
    }
  } catch {}
  return false;
}

const IMAGE_DIM_LIMITS = {
  0: 0,
  1080: 1920,
  720: 1280,
  480: 800,
};

const MIME_MAP = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  bmp: 'image/bmp',
  gif: 'image/gif',
};

function detectCompressFamily(filePath) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  if (COMPRESS_IMAGE_EXTS.includes(ext)) return 'image';
  if (COMPRESS_VIDEO_EXTS.includes(ext) || COMPRESS_AUDIO_EXTS.includes(ext)) return 'media';
  return null;
}

function isValidLevel(level) {
  return COMPRESS_LEVELS.includes(level);
}

function isValidFormatMode(mode) {
  return COMPRESS_FORMAT_MODES.includes(mode);
}

function isValidMaxDim(maxDim) {
  return COMPRESS_MAX_DIMS.includes(Number(maxDim) || 0);
}

function isValidCodec(codec) {
  return COMPRESS_CODECS.includes(codec);
}

function isValidMaxFps(maxFps) {
  return COMPRESS_MAX_FPS.includes(Number(maxFps) || 0);
}

function resolveOutputExt(probe, { level, formatMode, codec = 'h264' }) {
  const srcExt = String(probe.ext || '').toLowerCase();

  if (probe.family === 'image') {
    if (formatMode === 'smallest') return 'webp';
    if (srcExt === 'jpeg' || srcExt === 'bmp' || srcExt === 'tif' || srcExt === 'tiff') return 'jpg';
    if (['png', 'jpg', 'webp', 'avif', 'gif'].includes(srcExt)) return srcExt;
    return 'jpg';
  }

  if (probe.hasVideo) {
    if (formatMode === 'smallest' || level === 'target' || codec === 'h265') return 'mp4';
    if (['mp4', 'mkv', 'mov', 'webm'].includes(srcExt)) return srcExt;
    return 'mp4';
  }

  // Audio
  if (formatMode === 'smallest') return 'mp3';
  if (['mp3', 'm4a', 'ogg', 'opus'].includes(srcExt)) return srcExt;
  return 'mp3';
}

function compressOutputFilename(baseName, ext) {
  return `${sanitizeFilename(baseName)}_compressed.${ext}`;
}

function buildVideoFilter({ maxDim = 0, maxFps = 0, sourceFps = 0 }) {
  const filters = [];
  const targetDim = Number(maxDim) || 0;
  if (targetDim > 0) {
    // Cap shorter edge so 1080p landscape stays 1920x1080 and 1080p portrait stays 1080x1920
    filters.push(`scale='if(gte(iw,ih),-2,min(${targetDim},iw))':'if(gte(iw,ih),min(${targetDim},ih),-2)'`);
  }
  filters.push('scale=trunc(iw/2)*2:trunc(ih/2)*2');
  const fpsCap = Number(maxFps) || 0;
  if (fpsCap > 0 && (!sourceFps || sourceFps > fpsCap + 1)) {
    filters.push(`fps=${fpsCap}`);
  }
  return filters.join(',');
}

function spawnFfmpegWithProgress(ffmpegPath, args, {
  duration = 0,
  phase = 'compressing',
  percentStart = 0,
  percentSpan = 99,
  onProgress,
  onSpawn,
} = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, args, { windowsHide: true });
    if (onSpawn) onSpawn(child);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    const tracker = createConvertProgressTracker(duration, '');
    let pending = '';
    let stderr = '';
    let spawnErr = null;

    child.stdout.on('data', (chunk) => {
      const lines = (pending + chunk).split(/\r?\n/);
      pending = lines.pop();
      for (const line of lines) {
        const p = tracker(line);
        if (!p) continue;
        if (onProgress) {
          const mapped = typeof p.percent === 'number'
            ? Math.min(99, percentStart + (p.percent / 100) * percentSpan)
            : null;
          onProgress(mapped, phase, p.speed);
        }
      }
    });
    child.stderr.on('data', (chunk) => {
      stderr = (stderr + chunk).slice(-4000);
    });
    child.on('error', (err) => { spawnErr = err; });
    child.on('close', (code) => {
      if (spawnErr) {
        return reject(new Error(spawnErr.code === 'ENOENT' ? 'ffmpeg is missing. Run npm run fetch-binaries.' : spawnErr.message));
      }
      if (code !== 0) {
        return reject(new Error(errorFromFfmpegStderr(stderr) || 'Compression failed.'));
      }
      resolve();
    });
  });
}

async function compressVideo({
  ffmpegPath,
  probe,
  outputPath,
  outExt,
  level,
  maxDim,
  codec = 'h264',
  maxFps = 0,
  removeAudio = false,
  stripMetadata = true,
  targetSizeMb,
  workDir,
  isCancelled,
  onProgress,
  onSpawn,
}) {
  const vf = buildVideoFilter({ maxDim, maxFps, sourceFps: probe.fps || 0 });
  const keepAudio = Boolean(probe.hasAudio) && !removeAudio;
  const metaArgs = stripMetadata ? ['-map_metadata', '-1'] : [];

  if (level === 'target') {
    const mb = assertValidTargetSizeMb(targetSizeMb);
    const duration = probe.duration || 0;
    if (duration <= 0) {
      throw new Error('Could not determine video duration for target size compression.');
    }

    // Reserve 6% overhead for MP4 muxing & headers so final file lands reliably under target
    const targetBits = mb * 1024 * 1024 * 8 * 0.94;
    const totalBps = targetBits / duration;
    let audioKbps = 0;
    if (keepAudio) {
      if (totalBps < 180_000) audioKbps = 32;
      else if (totalBps < 450_000) audioKbps = 64;
      else if (totalBps < 1_000_000) audioKbps = 96;
      else audioKbps = 128;
    }
    // Never inflate video bitrate above the original file's average bitrate
    const origAvgBps = probe.size > 0 ? (probe.size * 8) / duration : Infinity;
    const cappedTotalBps = Math.min(totalBps, origAvgBps * 0.98);
    const videoKbps = Math.max(80, Math.floor((cappedTotalBps - audioKbps * 1000) / 1000));

    const nullDest = process.platform === 'win32' ? 'NUL' : '/dev/null';
    const useHevc = codec === 'h265';

    onProgress?.(0, 'compressing-pass1', null);
    if (useHevc) {
      const statsPath = path.join(workDir, 'x265_2pass.log').replace(/\\/g, '/').replace(/:/g, '\\:');
      const pass1Args = [
        '-hide_banner', '-loglevel', 'error', '-y',
        '-protocol_whitelist', 'file,pipe',
        '-i', probe.path,
        '-map', '0:v:0',
        '-vf', vf,
        '-c:v', 'libx265',
        '-b:v', `${videoKbps}k`,
        '-preset', 'fast',
        '-pix_fmt', 'yuv420p',
        '-x265-params', `pass=1:stats=${statsPath}:log-level=error`,
        '-an',
        '-f', 'mp4',
        '-progress', 'pipe:1', '-nostats',
        nullDest,
      ];
      await spawnFfmpegWithProgress(ffmpegPath, pass1Args, {
        duration, phase: 'compressing-pass1', percentStart: 0, percentSpan: 49, onProgress, onSpawn,
      });
      if (isCancelled && isCancelled()) return;

      onProgress?.(50, 'compressing-pass2', null);
      const pass2Args = [
        '-hide_banner', '-loglevel', 'error', '-y',
        '-protocol_whitelist', 'file,pipe',
        '-i', probe.path,
        '-map', '0:v:0',
        ...(keepAudio ? ['-map', '0:a:0?'] : ['-an']),
        ...metaArgs,
        '-vf', vf,
        '-c:v', 'libx265',
        '-tag:v', 'hvc1',
        '-b:v', `${videoKbps}k`,
        '-preset', 'fast',
        '-pix_fmt', 'yuv420p',
        '-x265-params', `pass=2:stats=${statsPath}:log-level=error`,
        ...(keepAudio ? ['-c:a', 'aac', '-b:a', `${audioKbps}k`] : []),
        '-movflags', '+faststart',
        '-progress', 'pipe:1', '-nostats',
        outputPath,
      ];
      await spawnFfmpegWithProgress(ffmpegPath, pass2Args, {
        duration, phase: 'compressing-pass2', percentStart: 50, percentSpan: 49, onProgress, onSpawn,
      });
      return;
    }

    const passLog = path.join(workDir, 'ffmpeg2pass');
    const pass1Args = [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-protocol_whitelist', 'file,pipe',
      '-i', probe.path,
      '-map', '0:v:0',
      '-vf', vf,
      '-c:v', 'libx264',
      '-b:v', `${videoKbps}k`,
      '-maxrate', `${Math.round(videoKbps * 1.4)}k`,
      '-bufsize', `${Math.round(videoKbps * 2)}k`,
      '-preset', 'medium',
      '-pix_fmt', 'yuv420p',
      '-pass', '1',
      '-passlogfile', passLog,
      '-an',
      '-f', 'mp4',
      '-progress', 'pipe:1', '-nostats',
      nullDest,
    ];
    await spawnFfmpegWithProgress(ffmpegPath, pass1Args, {
      duration, phase: 'compressing-pass1', percentStart: 0, percentSpan: 49, onProgress, onSpawn,
    });
    if (isCancelled && isCancelled()) return;

    onProgress?.(50, 'compressing-pass2', null);
    const pass2Args = [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-protocol_whitelist', 'file,pipe',
      '-i', probe.path,
      '-map', '0:v:0',
      ...(keepAudio ? ['-map', '0:a:0?'] : ['-an']),
      ...metaArgs,
      '-vf', vf,
      '-c:v', 'libx264',
      '-b:v', `${videoKbps}k`,
      '-maxrate', `${Math.round(videoKbps * 1.4)}k`,
      '-bufsize', `${Math.round(videoKbps * 2)}k`,
      '-preset', 'medium',
      '-pix_fmt', 'yuv420p',
      '-pass', '2',
      '-passlogfile', passLog,
      ...(keepAudio ? ['-c:a', 'aac', '-b:a', `${audioKbps}k`] : []),
      '-movflags', '+faststart',
      '-progress', 'pipe:1', '-nostats',
      outputPath,
    ];
    await spawnFfmpegWithProgress(ffmpegPath, pass2Args, {
      duration, phase: 'compressing-pass2', percentStart: 50, percentSpan: 49, onProgress, onSpawn,
    });
    return;
  }

  // Preset video compression (light / balanced / strong)
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file,pipe', '-i', probe.path];
  if (outExt === 'webm' && codec !== 'h265') {
    const crf = { light: '28', balanced: '34', strong: '40' }[level] || '34';
    const aBitrate = { light: '96k', balanced: '64k', strong: '48k' }[level] || '64k';
    args.push(
      '-map', '0:v:0',
      ...(keepAudio ? ['-map', '0:a:0?'] : ['-an']),
      ...metaArgs,
      '-vf', vf,
      '-c:v', 'libvpx-vp9',
      '-crf', crf,
      '-b:v', '0',
      '-row-mt', '1',
      '-deadline', 'good',
      '-cpu-used', '2',
      '-pix_fmt', 'yuv420p',
      ...(keepAudio ? ['-c:a', 'libopus', '-b:a', aBitrate] : []),
    );
  } else if (codec === 'h265') {
    const crf = { light: '25', balanced: '29', strong: '33' }[level] || '29';
    const aBitrate = { light: '128k', balanced: '96k', strong: '64k' }[level] || '96k';
    args.push(
      '-map', '0:v:0',
      ...(keepAudio ? ['-map', '0:a:0?'] : ['-an']),
      ...metaArgs,
      '-vf', vf,
      '-c:v', 'libx265',
      '-tag:v', 'hvc1',
      '-preset', 'fast',
      '-crf', crf,
      '-pix_fmt', 'yuv420p',
      '-x265-params', 'log-level=error',
      ...(keepAudio ? ['-c:a', 'aac', '-b:a', aBitrate] : []),
      '-movflags', '+faststart',
    );
  } else {
    const crf = { light: '22', balanced: '26', strong: '30' }[level] || '26';
    const aBitrate = { light: '128k', balanced: '96k', strong: '64k' }[level] || '96k';
    args.push(
      '-map', '0:v:0',
      ...(keepAudio ? ['-map', '0:a:0?'] : ['-an']),
      ...metaArgs,
      '-vf', vf,
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', crf,
      '-pix_fmt', 'yuv420p',
      ...(keepAudio ? ['-c:a', 'aac', '-b:a', aBitrate] : []),
      ...(outExt === 'mp4' || outExt === 'mov' ? ['-movflags', '+faststart'] : []),
    );
  }

  args.push('-progress', 'pipe:1', '-nostats', outputPath);
  onProgress?.(null, 'compressing', null);
  await spawnFfmpegWithProgress(ffmpegPath, args, {
    duration: probe.duration || 0,
    phase: 'compressing',
    percentStart: 0,
    percentSpan: 99,
    onProgress,
    onSpawn,
  });
}

async function compressAudio({
  ffmpegPath,
  probe,
  outputPath,
  outExt,
  level,
  stripMetadata = true,
  targetSizeMb,
  onProgress,
  onSpawn,
}) {
  let kbps = { light: 192, balanced: 128, strong: 64 }[level] || 128;
  if (level === 'target') {
    const mb = assertValidTargetSizeMb(targetSizeMb);
    if (probe.duration > 0) {
      const targetBits = mb * 1024 * 1024 * 8 * 0.94;
      kbps = Math.max(32, Math.min(320, Math.floor(targetBits / probe.duration / 1000)));
    }
  }

  const metaArgs = stripMetadata ? ['-map_metadata', '-1'] : [];
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file,pipe', '-i', probe.path, '-vn', '-map', '0:a:0', ...metaArgs];
  if (outExt === 'm4a') {
    args.push('-c:a', 'aac', '-b:a', `${kbps}k`, '-movflags', '+faststart');
  } else if (outExt === 'ogg') {
    args.push('-c:a', 'libvorbis', '-b:a', `${kbps}k`);
  } else if (outExt === 'opus') {
    args.push('-c:a', 'libopus', '-b:a', `${Math.max(24, Math.min(192, kbps))}k`);
  } else {
    args.push('-c:a', 'libmp3lame', '-b:a', `${kbps}k`);
  }
  if (level === 'strong' && kbps <= 64) {
    args.push('-ac', '1');
  }
  args.push('-progress', 'pipe:1', '-nostats', outputPath);

  onProgress?.(null, 'compressing', null);
  await spawnFfmpegWithProgress(ffmpegPath, args, {
    duration: probe.duration || 0,
    phase: 'compressing',
    percentStart: 0,
    percentSpan: 99,
    onProgress,
    onSpawn,
  });
}

async function toImageDataUrl(filePath, ext, ffmpegPath) {
  if (ext === 'tif' || ext === 'tiff') {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mainframe-ctiff-'));
    const tmpPng = path.join(tmpDir, 'decoded.png');
    try {
      await spawnFfmpegWithProgress(ffmpegPath, [
        '-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file,pipe', '-i', filePath, '-frames:v', '1', tmpPng,
      ]);
      return `data:image/png;base64,${fs.readFileSync(tmpPng).toString('base64')}`;
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    }
  }
  const mime = MIME_MAP[ext] || 'application/octet-stream';
  return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

async function buildComparePreviewDataUrl(filePath, ffmpegPath) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  const dataUrl = await toImageDataUrl(filePath, ext, ffmpegPath);
  const b64 = await withCanvasWindow((win) => win.webContents.executeJavaScript(`(async () => {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Could not decode preview image.'));
      img.src = ${JSON.stringify(dataUrl)};
    });
    const origW = Math.max(1, img.naturalWidth || img.width || 512);
    const origH = Math.max(1, img.naturalHeight || img.height || 512);
    const maxEdge = 1200;
    const scale = Math.max(origW, origH) > maxEdge ? maxEdge / Math.max(origW, origH) : 1;
    const w = Math.max(1, Math.round(origW * scale));
    const h = Math.max(1, Math.round(origH * scale));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return { dataUrl: c.toDataURL('image/png'), width: origW, height: origH };
  })()`));
  return b64;
}

async function runPngPalettePass(ffmpegPath, inputPath, outputPath, { maxColors, maxEdge, stripMetadata, onSpawn }) {
  const scalePart = maxEdge > 0
    ? `scale='if(gte(iw,ih),min(${maxEdge},iw),-1)':'if(gte(iw,ih),-1,min(${maxEdge},ih))':flags=lanczos,`
    : '';
  const vf = `${scalePart}split[s0][s1];[s0]palettegen=max_colors=${maxColors}:reserve_transparent=1[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;
  const metaArgs = stripMetadata ? ['-map_metadata', '-1'] : [];
  await spawnFfmpegWithProgress(ffmpegPath, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-protocol_whitelist', 'file,pipe',
    '-i', inputPath,
    '-frames:v', '1',
    ...metaArgs,
    '-vf', vf,
    '-compression_level', '9',
    outputPath,
  ], { onSpawn });
}

async function compressImage({
  ffmpegPath,
  probe,
  outputPath,
  outExt,
  level,
  maxDim,
  stripMetadata = true,
  targetSizeMb,
  isCancelled,
  onProgress,
  onSpawn,
}) {
  const srcExt = String(probe.ext || '').toLowerCase();
  const maxEdge = IMAGE_DIM_LIMITS[Number(maxDim) || 0] || 0;
  const metaArgs = stripMetadata ? ['-map_metadata', '-1'] : [];
  if (level === 'target') assertValidTargetSizeMb(targetSizeMb);

  if (outExt === 'gif') {
    onProgress?.(null, 'compressing', null);
    const preset = {
      light: { fps: 15, colors: 160, w: maxEdge || 720 },
      balanced: { fps: 12, colors: 96, w: maxEdge || 540 },
      strong: { fps: 10, colors: 64, w: maxEdge || 400 },
      target: { fps: 12, colors: 96, w: maxEdge || 480 },
    }[level] || { fps: 12, colors: 96, w: maxEdge || 540 };
    const vf = `fps=${preset.fps},scale='min(${preset.w},iw)':-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=${preset.colors}:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;
    await spawnFfmpegWithProgress(ffmpegPath, [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-protocol_whitelist', 'file,pipe',
      '-i', probe.path,
      ...metaArgs,
      '-vf', vf,
      '-loop', '0',
      outputPath,
    ], { onSpawn });
    return;
  }

  if (outExt === 'png') {
    onProgress?.(null, 'compressing', null);
    if (level === 'target') {
      const mb = assertValidTargetSizeMb(targetSizeMb);
      const targetBytes = Math.max(15 * 1024, Math.round(mb * 1024 * 1024));
      const attempts = [
        { maxColors: 128, edge: maxEdge },
        { maxColors: 64, edge: maxEdge },
        { maxColors: 32, edge: maxEdge || 1280 },
      ];
      for (const att of attempts) {
        if (isCancelled && isCancelled()) return;
        await runPngPalettePass(ffmpegPath, probe.path, outputPath, {
          maxColors: att.maxColors,
          maxEdge: att.edge,
          stripMetadata,
          onSpawn,
        });
        if (isCancelled && isCancelled()) return;
        if (fs.existsSync(outputPath) && fs.statSync(outputPath).size <= targetBytes) break;
      }
      return;
    }
    const maxColors = { light: 256, balanced: 128, strong: 64 }[level] || 128;
    await runPngPalettePass(ffmpegPath, probe.path, outputPath, { maxColors, maxEdge, stripMetadata, onSpawn });
    return;
  }

  if (outExt === 'avif') {
    onProgress?.(null, 'compressing', null);
    const crf = { light: '26', balanced: '34', strong: '42', target: '36' }[level] || '34';
    const scalePart = maxEdge > 0
      ? `scale='if(gte(iw,ih),min(${maxEdge},iw),-2)':'if(gte(iw,ih),-2,min(${maxEdge},ih))',scale=max(2\\,trunc(iw/2)*2):max(2\\,trunc(ih/2)*2)`
      : 'scale=max(2\\,trunc(iw/2)*2):max(2\\,trunc(ih/2)*2)';
    await spawnFfmpegWithProgress(ffmpegPath, [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-protocol_whitelist', 'file,pipe',
      '-i', probe.path,
      '-frames:v', '1',
      ...metaArgs,
      '-vf', scalePart,
      '-c:v', 'libaom-av1',
      '-still-picture', '1',
      '-crf', crf,
      '-b:v', '0',
      '-cpu-used', '6',
      '-pix_fmt', 'yuv420p',
      outputPath,
    ], { onSpawn });
    return;
  }

  // JPG / WEBP via sandboxed Chromium <canvas> (strips EXIF automatically)
  onProgress?.(null, 'compressing', null);
  const dataUrl = await toImageDataUrl(probe.path, srcExt, ffmpegPath);
  const canvasMime = outExt === 'webp' ? 'image/webp' : 'image/jpeg';
  const fillWhite = outExt === 'jpg';

  const encodeCanvas = (win, q) => win.webContents.executeJavaScript(`(() => {
    const c = window.__mfCompressCanvas;
    return c.toDataURL(${JSON.stringify(canvasMime)}, ${q}).split(',')[1];
  })()`);

  const outBuf = await withCanvasWindow(async (win) => {
    await win.webContents.executeJavaScript(`(async () => {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Could not decode image.'));
        img.src = ${JSON.stringify(dataUrl)};
      });
      const origW = Math.max(1, img.naturalWidth || img.width || 512);
      const origH = Math.max(1, img.naturalHeight || img.height || 512);
      const limit = ${maxEdge};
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
      window.__mfCompressCanvas = c;
    })()`);

    if (level === 'target') {
      const mb = assertValidTargetSizeMb(targetSizeMb);
      const targetBytes = Math.max(15 * 1024, Math.round(mb * 1024 * 1024));
      let lo = 0.16;
      let hi = 0.92;
      let best = null;
      for (let i = 0; i < 6; i++) {
        if (isCancelled && isCancelled()) return null;
        const mid = Math.round(((lo + hi) / 2) * 100) / 100;
        const buf = Buffer.from(await encodeCanvas(win, mid), 'base64');
        if (buf.length <= targetBytes) {
          best = buf;
          lo = mid;
        } else {
          hi = mid;
          if (!best || buf.length < best.length) best = buf;
        }
      }
      return best;
    }

    const q = { light: 0.85, balanced: 0.72, strong: 0.52 }[level] ?? 0.72;
    return Buffer.from(await encodeCanvas(win, q), 'base64');
  });

  if (isCancelled && isCancelled()) return;
  if (outBuf) fs.writeFileSync(outputPath, outBuf);
}

async function compressFile({
  ffmpegPath,
  probe,
  outputPath,
  outExt,
  level,
  maxDim,
  formatMode,
  codec = 'h264',
  maxFps = 0,
  removeAudio = false,
  stripMetadata = true,
  targetSizeMb,
  workDir,
  isCancelled,
  onProgress,
  onSpawn,
}) {
  const srcExt = String(probe.ext || '').toLowerCase();
  const sameExt = srcExt === outExt
    || (srcExt === 'jpeg' && outExt === 'jpg');

  if (level === 'target') {
    assertValidTargetSizeMb(targetSizeMb);
  }

  // If file is already under the requested target size and no transform was requested, keep original bytes
  if (
    level === 'target'
    && sameExt
    && Number(maxDim) === 0
    && Number(maxFps) === 0
    && !removeAudio
    && codec !== 'h265'
  ) {
    const targetBytes = (Number(targetSizeMb) || 0) * 1024 * 1024;
    if (targetBytes > 0 && probe.size <= targetBytes) {
      fs.copyFileSync(probe.path, outputPath);
      return { alreadyOptimized: true, alreadyUnderTarget: true };
    }
  }

  if (probe.family === 'image') {
    await compressImage({
      ffmpegPath,
      probe,
      outputPath,
      outExt,
      level,
      maxDim,
      stripMetadata,
      targetSizeMb,
      isCancelled,
      onProgress,
      onSpawn,
    });
  } else if (probe.hasVideo) {
    await compressVideo({
      ffmpegPath,
      probe,
      outputPath,
      outExt,
      level,
      maxDim,
      codec,
      maxFps,
      removeAudio,
      stripMetadata,
      targetSizeMb,
      workDir,
      isCancelled,
      onProgress,
      onSpawn,
    });
  } else {
    await compressAudio({
      ffmpegPath,
      probe,
      outputPath,
      outExt,
      level,
      stripMetadata,
      targetSizeMb,
      onProgress,
      onSpawn,
    });
  }

  if (isCancelled && isCancelled()) return { alreadyOptimized: false };

  // Never produce a larger file when keeping the same format & original dimensions/streams,
  // unless codec changed (h265) or reverting would restore stripped metadata.
  if (
    sameExt
    && Number(maxDim) === 0
    && Number(maxFps) === 0
    && !removeAudio
    && codec !== 'h265'
    && level !== 'target'
    && fs.existsSync(outputPath)
  ) {
    const outSize = fs.statSync(outputPath).size;
    if (outSize >= probe.size) {
      if (!stripMetadata) {
        fs.copyFileSync(probe.path, outputPath);
        return { alreadyOptimized: true };
      }
      if (probe.family === 'image') {
        if (!imageHasMetadata(probe.path, srcExt)) {
          fs.copyFileSync(probe.path, outputPath);
          return { alreadyOptimized: true };
        }
        // Keep the metadata-stripped output instead of restoring EXIF/XMP/tEXt
        return { alreadyOptimized: false };
      }
      // For video/audio with stripMetadata enabled, attempt a lossless remux that keeps metadata stripped
      const strippedCopy = `${outputPath}.stripped.${outExt}`;
      try {
        await spawnFfmpegWithProgress(ffmpegPath, [
          '-hide_banner', '-loglevel', 'error', '-y',
          '-protocol_whitelist', 'file,pipe',
          '-i', probe.path,
          '-map', '0',
          '-map_metadata', '-1',
          '-c', 'copy',
          ...(outExt === 'mp4' || outExt === 'mov' || outExt === 'm4a' ? ['-movflags', '+faststart'] : []),
          strippedCopy,
        ], { onSpawn });
        if (fs.existsSync(strippedCopy) && fs.statSync(strippedCopy).size < outSize) {
          fs.renameSync(strippedCopy, outputPath);
          return { alreadyOptimized: true };
        }
      } catch {
        // Keep metadata-stripped output rather than reverting to unstripped original
      } finally {
        try { fs.rmSync(strippedCopy, { force: true }); } catch {}
      }
    }
  }
  return { alreadyOptimized: false };
}

module.exports = {
  COMPRESS_IMAGE_EXTS,
  COMPRESS_VIDEO_EXTS,
  COMPRESS_AUDIO_EXTS,
  COMPRESS_EXTS,
  COMPRESS_LEVELS,
  COMPRESS_FORMAT_MODES,
  COMPRESS_MAX_DIMS,
  COMPRESS_CODECS,
  COMPRESS_MAX_FPS,
  detectCompressFamily,
  isValidLevel,
  isValidFormatMode,
  isValidMaxDim,
  isValidCodec,
  isValidMaxFps,
  resolveOutputExt,
  compressOutputFilename,
  buildComparePreviewDataUrl,
  compressFile,
};
