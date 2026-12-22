const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { PDFDocument, degrees } = require('pdf-lib');
const { sanitizeFilename } = require('../ytdlp');
const { withCanvasWindow } = require('./render-win');

const PDF_IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'avif', 'bmp', 'gif', 'tif', 'tiff'];
const PAGE_SIZES = {
  fit: null,
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};
const MARGINS = {
  none: 0,
  small: 24,
  normal: 48,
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

async function loadPdfDocument(filePath) {
  const bytes = fs.readFileSync(filePath);
  try {
    return await PDFDocument.load(bytes, { ignoreEncryption: false });
  } catch (err) {
    if (/encrypt|password/i.test(String(err?.message || ''))) {
      throw new Error(`"${path.basename(filePath)}" is password-protected and cannot be edited.`);
    }
    throw new Error(`Could not read "${path.basename(filePath)}" as a valid PDF.`);
  }
}

async function probePdfFile(filePath) {
  const resolved = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    throw new Error('Could not find that PDF file.');
  }
  if (!stat.isFile()) throw new Error('Please choose a PDF file.');
  const ext = path.extname(resolved).replace(/^\./, '').toLowerCase();
  if (ext !== 'pdf') throw new Error('Please choose a .pdf file.');

  const doc = await loadPdfDocument(resolved);
  const pageCount = doc.getPageCount();
  let pageSizeLabel = '';
  const pages = [];
  for (let i = 0; i < pageCount; i++) {
    const pg = doc.getPage(i);
    const { width, height } = pg.getSize();
    const rot = ((pg.getRotation().angle || 0) % 360 + 360) % 360;
    const effW = (rot === 90 || rot === 270) ? height : width;
    const effH = (rot === 90 || rot === 270) ? width : height;
    if (i === 0) pageSizeLabel = `${Math.round(effW)}×${Math.round(effH)} pt`;
    pages.push({
      index: i,
      pageNum: i + 1,
      width: Math.round(effW),
      height: Math.round(effH),
      landscape: effW > effH,
      rotation: rot,
    });
  }

  return {
    family: 'pdf',
    path: resolved,
    name: path.basename(resolved),
    baseName: path.basename(resolved, path.extname(resolved)),
    ext: 'PDF',
    size: stat.size,
    pageCount,
    pageSizeLabel,
    pages,
  };
}

/**
 * Parses 1-based page range syntax like "1-3, 5, 8-10" into sorted/ordered unique 0-based indices.
 * Keeps user order when preserveOrder=true (useful for Extract), or sorts ascending otherwise.
 */
function parsePageRanges(expr, pageCount, { preserveOrder = true } = {}) {
  const raw = String(expr || '').trim();
  if (!raw) throw new Error('Enter page numbers or ranges (for example: 1-3, 5).');
  if (!Number.isInteger(pageCount) || pageCount <= 0) {
    throw new Error('PDF has no pages.');
  }

  const tokens = raw.split(/[,;]+/).map((t) => t.trim()).filter(Boolean);
  if (!tokens.length) throw new Error('Enter valid page numbers (for example: 1-3, 5).');

  const indices = [];
  const seen = new Set();
  const addPage = (oneBased) => {
    if (oneBased < 1 || oneBased > pageCount) {
      throw new Error(`Page ${oneBased} is out of range (this PDF has ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}).`);
    }
    const zeroBased = oneBased - 1;
    if (!seen.has(zeroBased)) {
      seen.add(zeroBased);
      indices.push(zeroBased);
    }
  };

  for (const token of tokens) {
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (rangeMatch) {
      const a = Number.parseInt(rangeMatch[1], 10);
      const b = Number.parseInt(rangeMatch[2], 10);
      if (a <= b) {
        for (let p = a; p <= b; p++) addPage(p);
      } else {
        for (let p = a; p >= b; p--) addPage(p);
      }
      continue;
    }
    const singleMatch = /^(\d+)$/.exec(token);
    if (singleMatch) {
      addPage(Number.parseInt(singleMatch[1], 10));
      continue;
    }
    throw new Error(`Invalid page range "${token}". Use formats like 1-3, 5, 8-10.`);
  }

  if (!indices.length) throw new Error('No pages matched that range.');
  if (!preserveOrder) indices.sort((a, b) => a - b);
  return indices;
}

async function mergePdfs({ filePaths, outputPath, onProgress }) {
  if (!Array.isArray(filePaths) || filePaths.length < 2) {
    throw new Error('Add at least 2 PDF files to merge.');
  }
  const merged = await PDFDocument.create();
  let totalPages = 0;

  for (let i = 0; i < filePaths.length; i++) {
    const srcDoc = await loadPdfDocument(filePaths[i]);
    const pageIndices = srcDoc.getPageIndices();
    const copied = await merged.copyPages(srcDoc, pageIndices);
    for (const page of copied) {
      merged.addPage(page);
      totalPages += 1;
    }
    onProgress?.(Math.min(95, Math.round(((i + 1) / filePaths.length) * 95)), 'merging-pdf');
  }

  onProgress?.(98, 'writing');
  const outBytes = await merged.save();
  fs.writeFileSync(outputPath, Buffer.from(outBytes));
  return { pageCount: totalPages };
}

async function splitPdf({ filePath, mode = 'extract', ranges = '', pagesPerFile = 1, outDir, baseName, onProgress }) {
  const srcDoc = await loadPdfDocument(filePath);
  const totalPages = srcDoc.getPageCount();
  if (totalPages <= 0) {
    throw new Error('PDF has no pages to split.');
  }
  const safeBase = sanitizeFilename(baseName || path.basename(filePath, path.extname(filePath)));

  if (mode === 'extract') {
    const indices = parsePageRanges(ranges, totalPages, { preserveOrder: true });
    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(srcDoc, indices);
    copied.forEach((p, idx) => {
      outDoc.addPage(p);
      onProgress?.(Math.min(95, Math.round(((idx + 1) / copied.length) * 95)), 'splitting-pdf');
    });
    const outPath = path.join(outDir, `${safeBase}_pages.pdf`);
    onProgress?.(98, 'writing');
    fs.writeFileSync(outPath, Buffer.from(await outDoc.save()));
    return { files: [outPath], totalOutputs: 1, pageCount: indices.length };
  }

  // Split every N pages into multiple PDF files
  const step = Math.max(1, Math.min(totalPages, Math.floor(Number(pagesPerFile) || 1)));
  const totalParts = Math.ceil(totalPages / step);
  const files = [];

  for (let part = 0; part < totalParts; part++) {
    const startIdx = part * step;
    const endIdx = Math.min(totalPages, startIdx + step);
    const indices = [];
    for (let i = startIdx; i < endIdx; i++) indices.push(i);

    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(srcDoc, indices);
    for (const page of copied) outDoc.addPage(page);

    const partNum = String(part + 1).padStart(String(totalParts).length, '0');
    const outPath = path.join(outDir, `${safeBase}_part${partNum}.pdf`);
    fs.writeFileSync(outPath, Buffer.from(await outDoc.save()));
    files.push(outPath);
    onProgress?.(Math.min(98, Math.round(((part + 1) / totalParts) * 98)), 'splitting-pdf');
  }

  return { files, totalOutputs: files.length, pageCount: totalPages };
}

async function organizePdf({
  filePath,
  outputPath,
  rotateDeg = 0,
  rotateRanges = '',
  removeRanges = '',
  pageRotations = null,
  onProgress,
}) {
  const rot = ((Number(rotateDeg) || 0) % 360 + 360) % 360;
  if (![0, 90, 180, 270].includes(rot)) {
    throw new Error('Rotation must be 0°, 90°, 180°, or 270°.');
  }

  const perPageMap = new Map();
  if (pageRotations && typeof pageRotations === 'object') {
    for (const [k, v] of Object.entries(pageRotations)) {
      const idx = Number.parseInt(k, 10);
      const deg = ((Number(v) || 0) % 360 + 360) % 360;
      if (Number.isInteger(idx) && idx >= 0 && deg !== 0 && [90, 180, 270].includes(deg)) {
        perPageMap.set(idx, deg);
      }
    }
  }

  const hasRemove = Boolean(String(removeRanges || '').trim());
  if (rot === 0 && perPageMap.size === 0 && !hasRemove) {
    throw new Error('Rotate at least one page or select pages to remove.');
  }

  const srcDoc = await loadPdfDocument(filePath);
  const totalPages = srcDoc.getPageCount();
  if (totalPages <= 0) {
    throw new Error('PDF has no pages.');
  }

  const removeSet = hasRemove
    ? new Set(parsePageRanges(removeRanges, totalPages, { preserveOrder: false }))
    : new Set();
  if (removeSet.size >= totalPages) {
    throw new Error('You cannot remove every page in the PDF.');
  }

  const rotateSet = rot !== 0
    ? (String(rotateRanges || '').trim()
      ? new Set(parsePageRanges(rotateRanges, totalPages, { preserveOrder: false }))
      : null)
    : new Set();

  const keptIndices = [];
  for (let i = 0; i < totalPages; i++) {
    if (!removeSet.has(i)) keptIndices.push(i);
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, keptIndices);
  copied.forEach((page, pos) => {
    const origIdx = keptIndices[pos];
    let delta = 0;
    if (perPageMap.has(origIdx)) {
      delta = perPageMap.get(origIdx);
    } else if (rot !== 0 && (rotateSet === null || rotateSet.has(origIdx))) {
      delta = rot;
    }
    if (delta !== 0) {
      const current = page.getRotation().angle || 0;
      page.setRotation(degrees((((current + delta) % 360) + 360) % 360));
    }
    outDoc.addPage(page);
    onProgress?.(Math.min(95, Math.round(((pos + 1) / copied.length) * 95)), 'editing-pdf');
  });

  onProgress?.(98, 'writing');
  fs.writeFileSync(outputPath, Buffer.from(await outDoc.save()));
  return { pageCount: keptIndices.length, removedCount: removeSet.size };
}

function runFfmpegOnce(ffmpegPath, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, args, { windowsHide: true });
    let stderr = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (c) => { stderr += c; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(stderr.trim().split(/\r?\n/).at(-1) || 'Could not decode image.'));
    });
  });
}

async function rasterizeWithCanvas(filePath, canvasWin) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  const mime = MIME_MAP[ext] || 'application/octet-stream';
  const dataUrl = `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
  const b64 = await canvasWin.webContents.executeJavaScript(`(async () => {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Could not decode image.'));
      img.src = ${JSON.stringify(dataUrl)};
    });
    const c = document.createElement('canvas');
    c.width = Math.max(1, img.naturalWidth || img.width || 512);
    c.height = Math.max(1, img.naturalHeight || img.height || 512);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png').split(',')[1];
  })()`);
  return { kind: 'png', bytes: Buffer.from(b64, 'base64') };
}

async function normalizeImageForPdf(filePath, ffmpegPath, canvasWin) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  if (ext === 'jpg' || ext === 'jpeg') {
    return { kind: 'jpg', bytes: fs.readFileSync(filePath) };
  }
  if (ext === 'png') {
    return { kind: 'png', bytes: fs.readFileSync(filePath) };
  }

  if (ext === 'tif' || ext === 'tiff') {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mainframe-pdfimg-'));
    const tmpPng = path.join(tmpDir, 'frame.png');
    try {
      await runFfmpegOnce(ffmpegPath, [
        '-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file,pipe', '-i', filePath, '-frames:v', '1', tmpPng,
      ]);
      return { kind: 'png', bytes: fs.readFileSync(tmpPng) };
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    }
  }

  return rasterizeWithCanvas(filePath, canvasWin);
}

async function imagesToPdf({
  filePaths,
  outputPath,
  pageSize = 'a4',
  margin = 'small',
  ffmpegPath,
  onProgress,
}) {
  if (!Array.isArray(filePaths) || !filePaths.length) {
    throw new Error('Add at least one image.');
  }
  const pageSpec = Object.prototype.hasOwnProperty.call(PAGE_SIZES, pageSize) ? PAGE_SIZES[pageSize] : PAGE_SIZES.a4;
  const pad = Object.prototype.hasOwnProperty.call(MARGINS, margin) ? MARGINS[margin] : MARGINS.small;

  const doc = await PDFDocument.create();

  const embedOne = async (filePath, canvasWin) => {
    const normalized = await normalizeImageForPdf(filePath, ffmpegPath, canvasWin);
    try {
      return normalized.kind === 'jpg'
        ? await doc.embedJpg(normalized.bytes)
        : await doc.embedPng(normalized.bytes);
    } catch {
      // Fallback for CMYK/misnamed JPEGs or unusual PNG color types
      const fallback = canvasWin
        ? await rasterizeWithCanvas(filePath, canvasWin)
        : await withCanvasWindow((win) => rasterizeWithCanvas(filePath, win));
      return doc.embedPng(fallback.bytes);
    }
  };

  const needsCanvas = filePaths.some((p) => {
    const ext = path.extname(p).replace(/^\./, '').toLowerCase();
    return !['jpg', 'jpeg', 'png', 'tif', 'tiff'].includes(ext);
  });

  const processAll = async (canvasWin = null) => {
    for (let i = 0; i < filePaths.length; i++) {
      const embedded = await embedOne(filePaths[i], canvasWin);
      const { width: iw, height: ih } = embedded.scale(1);

      if (!pageSpec) {
        const pw = iw + pad * 2;
        const ph = ih + pad * 2;
        const page = doc.addPage([pw, ph]);
        page.drawImage(embedded, { x: pad, y: pad, width: iw, height: ih });
      } else {
        const landscape = iw > ih;
        const pw = landscape ? pageSpec.height : pageSpec.width;
        const ph = landscape ? pageSpec.width : pageSpec.height;
        const page = doc.addPage([pw, ph]);
        const availW = Math.max(10, pw - pad * 2);
        const availH = Math.max(10, ph - pad * 2);
        const scale = Math.min(availW / iw, availH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        page.drawImage(embedded, {
          x: (pw - dw) / 2,
          y: (ph - dh) / 2,
          width: dw,
          height: dh,
        });
      }
      onProgress?.(Math.min(95, Math.round(((i + 1) / filePaths.length) * 95)), 'building-pdf');
    }
  };

  if (needsCanvas) {
    await withCanvasWindow((win) => processAll(win));
  } else {
    await processAll(null);
  }

  onProgress?.(98, 'writing');
  fs.writeFileSync(outputPath, Buffer.from(await doc.save()));
  return { pageCount: filePaths.length };
}

module.exports = {
  PDF_IMAGE_EXTS,
  probePdfFile,
  parsePageRanges,
  mergePdfs,
  splitPdf,
  organizePdf,
  imagesToPdf,
};
