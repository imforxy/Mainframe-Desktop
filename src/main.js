const { app, BrowserWindow, dialog, ipcMain, session, shell, clipboard, nativeTheme } = require('electron');
const { spawn, spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { validateUrl, assertPublicHost } = require('./url');
const ytdlp = require('./ytdlp');
const social = require('./social');
const socialBrowser = require('./social-browser');
const converter = require('./converter');
const imageConverter = require('./converters/image');
const documentConverter = require('./converters/document');
const dataConverter = require('./converters/data');
const compressor = require('./converters/compress');
const trimmer = require('./converters/trimmer');
const pdfTools = require('./converters/pdf-tools');
const { withCanvasWindow } = require('./converters/render-win');

const binDir = app.isPackaged
  ? path.join(process.resourcesPath, 'bin')
  : path.join(__dirname, '..', 'resources', 'bin');
const YTDLP = path.join(binDir, 'yt-dlp.exe');
const FFMPEG = path.join(binDir, 'ffmpeg.exe');
const SYSTEM_ROOT = process.env.SystemRoot || 'C:\\Windows';
const POWERSHELL_EXE = path.join(SYSTEM_ROOT, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
const TASKKILL_EXE = path.join(SYSTEM_ROOT, 'System32', 'taskkill.exe');
const APP_INDEX_PATH = path.join(__dirname, 'renderer', 'index.html');
const APP_INDEX_URL = pathToFileURL(APP_INDEX_PATH).href;
const MAX_JOBS = 4;
const MAX_BATCH_SCAN_FILES = 500;
const SUPPORTED_EXT_SET = new Set(converter.INPUT_EXTS);
const COMPRESS_EXT_SET = new Set(compressor.COMPRESS_EXTS);
const MAX_STREAM_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB cap (matches yt-dlp --max-filesize 2G)
const JOB_TIMEOUT_MS = 15 * 60 * 1000;
const CONVERT_TIMEOUT_MS = 30 * 60 * 1000;
const RESOLVE_TIMEOUT_MS = 60 * 1000;
const PROBE_TIMEOUT_MS = 15 * 1000;
const ALLOWED_EXTERNAL_URLS = new Set(['https://github.com/imforxy']);
const BLOCKED_OPEN_EXTS = new Set([
  '.exe', '.bat', '.cmd', '.com', '.msi', '.ps1', '.vbs',
  '.js', '.jse', '.wsf', '.hta', '.scr', '.pif', '.lnk',
  '.cpl', '.reg', '.msp', '.msc', '.vbe', '.wsh', '.jar',
]);

const jobs = new Map(); // id -> { child, children, abortController, dir, sender, kind, title, quality, stderr, lastPercent, cancelled, timedOut, finished, timer }
const convertJobs = new Map(); // id -> { child, dir, sender, outFile, baseName, format, stderr, lastPercent, hadDeterminate, cancelled, timedOut, finished, timer }
const compressJobs = new Map(); // id -> { child, dir, sender, cancelled, timedOut, timer, lastPercent }
const trimJobs = new Map(); // id -> { child, dir, sender, cancelled, timedOut, timer, lastPercent }
const pdfJobs = new Map(); // id -> { child, dir, sender, cancelled, timedOut, timer, lastPercent }
const activeResolveChildren = new Set();
const activeProbeChildren = new Set();
const saved = new Map(); // id -> absolute path of the saved file
const savedAll = new Map(); // id -> array of absolute paths for multi-file downloads
const savedCompressOriginals = new Map(); // id -> trusted original image path for compress:compare-image
const resolvedCache = new Map(); // resolveId -> cached resolution payload (including _internal)
const MAX_RESOLVED_CACHE = 40;
let mainWindow = null;

function isAppIndexUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl) return false;
  try {
    const u = new URL(rawUrl);
    const expected = new URL(APP_INDEX_URL);
    if (u.protocol !== 'file:' || expected.protocol !== 'file:') return false;
    const a = decodeURIComponent(u.pathname);
    const b = decodeURIComponent(expected.pathname);
    return process.platform === 'win32'
      ? a.toLowerCase() === b.toLowerCase()
      : a === b;
  } catch {
    return false;
  }
}

function handleIpc(channel, handler) {
  ipcMain.handle(channel, (e, ...args) => {
    if (!e.senderFrame || !isAppIndexUrl(e.senderFrame.url)) {
      throw new Error('Unauthorized IPC sender.');
    }
    return handler(e, ...args);
  });
}

function activeJobCount() {
  return jobs.size + convertJobs.size + compressJobs.size + trimJobs.size + pdfJobs.size;
}

function cleanupOrphanTempDirs() {
  try {
    const tmpRoot = os.tmpdir();
    const entries = fs.readdirSync(tmpRoot, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory() || !entry.name.startsWith('mainframe-')) continue;
      try {
        fs.rmSync(path.join(tmpRoot, entry.name), { recursive: true, force: true });
      } catch {}
    }
  } catch {}
}

function cacheResolved(entry) {
  if (!entry || !entry.resolveId) return;
  resolvedCache.delete(entry.resolveId);
  resolvedCache.set(entry.resolveId, entry);
  while (resolvedCache.size > MAX_RESOLVED_CACHE) {
    const oldest = resolvedCache.keys().next().value;
    resolvedCache.delete(oldest);
  }
}

function stripInternal(entry) {
  if (!entry) return entry;
  const { _internal, ...pub } = entry;
  return pub;
}

if (process.platform === 'win32') {
  app.setAppUserModelId('com.mainframe.app');
}

function settingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function getDownloadDir() {
  try {
    const data = JSON.parse(fs.readFileSync(settingsPath(), 'utf8'));
    if (data && typeof data.downloadDir === 'string' && data.downloadDir.trim()) {
      const resolved = path.resolve(data.downloadDir);
      if (fs.statSync(resolved).isDirectory()) {
        return resolved;
      }
    }
  } catch {}
  return app.getPath('downloads');
}

function setDownloadDir(dir) {
  try {
    fs.mkdirSync(app.getPath('userData'), { recursive: true });
    fs.writeFileSync(settingsPath(), JSON.stringify({ downloadDir: dir }, null, 2), 'utf8');
  } catch {}
}

function killTree(child) {
  if (!child || !child.pid) return;
  if (process.platform === 'win32') {
    spawnSync(TASKKILL_EXE, ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
  } else {
    try { child.kill('SIGKILL'); } catch {}
  }
}

function send(sender, channel, payload) {
  if (!sender.isDestroyed()) sender.send(channel, payload);
}

function spawnError(e, tool = 'yt-dlp') {
  return e.code === 'ENOENT' ? `${tool} is missing. Run npm run fetch-binaries.` : e.message;
}

function probeMediaWithFfmpeg(resolved, sizeBytes) {
  return new Promise((resolve, reject) => {
    const child = spawn(FFMPEG, ['-hide_banner', '-protocol_whitelist', 'file,pipe', '-i', resolved], { windowsHide: true });
    activeProbeChildren.add(child);
    child.stderr.setEncoding('utf8');
    let err = '';
    let settled = false;
    const done = (fn) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      activeProbeChildren.delete(child);
      fn();
    };
    const timer = setTimeout(() => {
      killTree(child);
      done(() => reject(new Error('Reading that file took too long.')));
    }, PROBE_TIMEOUT_MS);

    child.stderr.on('data', (chunk) => { err += chunk; });
    child.on('error', (e) => done(() => reject(new Error(spawnError(e, 'ffmpeg')))));
    child.on('close', () => {
      done(() => {
        const info = converter.parseProbeStderr(err, resolved, sizeBytes);
        if (!info.hasVideo && !info.hasAudio) {
          return reject(new Error('That file format is not supported.'));
        }
        resolve(info);
      });
    });
  });
}

async function probeLocalFile(filePath, existingCanvasWin = null) {
  if (typeof filePath !== 'string' || !filePath.trim()) {
    throw new Error('Choose a file first.');
  }
  const resolved = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    throw new Error('Could not find that file.');
  }
  if (!stat.isFile()) throw new Error('Please select a file, not a folder.');

  const family = converter.detectFileFamily(resolved);
  if (family === 'image') return imageConverter.probeImage(resolved, stat.size, FFMPEG, existingCanvasWin);
  if (family === 'document') return documentConverter.probeDocument(resolved, stat.size);
  if (family === 'data') return dataConverter.probeData(resolved, stat.size);
  return probeMediaWithFfmpeg(resolved, stat.size);
}

function collectSupportedPaths(inputPaths) {
  const files = [];
  const skipped = [];
  const seen = new Set();
  let capped = false;

  const walkDir = (dirPath) => {
    let entries;
    try {
      entries = fs.readdirSync(dirPath, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (files.length >= MAX_BATCH_SCAN_FILES) {
        capped = true;
        return;
      }
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        walkDir(full);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).replace(/^\./, '').toLowerCase();
        if (!SUPPORTED_EXT_SET.has(ext)) continue;
        if (!seen.has(full)) {
          seen.add(full);
          files.push(full);
        }
      }
    }
  };

  for (const raw of Array.isArray(inputPaths) ? inputPaths : []) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const resolved = path.resolve(raw);
    let stat;
    try {
      stat = fs.statSync(resolved);
    } catch {
      skipped.push({ path: resolved, name: path.basename(resolved), reason: 'Could not find that file.' });
      continue;
    }
    if (stat.isDirectory()) {
      walkDir(resolved);
    } else if (stat.isFile()) {
      if (files.length >= MAX_BATCH_SCAN_FILES) {
        capped = true;
        break;
      }
      if (!seen.has(resolved)) {
        seen.add(resolved);
        files.push(resolved);
      }
    }
  }

  return { files, skipped, capped };
}

async function probeManyFiles(filePaths, sender = null) {
  const { files, skipped, capped } = collectSupportedPaths(filePaths);
  const total = files.length;
  if (!total) return { items: [], skipped, capped };

  const itemsByIndex = new Array(total);
  let doneCount = 0;
  const emitProbeProgress = () => {
    if (sender) send(sender, 'convert:probe-progress', { done: doneCount, total });
  };
  emitProbeProgress();

  const imageEntries = [];
  const otherEntries = [];
  files.forEach((filePath, index) => {
    if (converter.detectFileFamily(filePath) === 'image') {
      imageEntries.push({ filePath, index });
    } else {
      otherEntries.push({ filePath, index });
    }
  });

  const probeOthers = async () => {
    const chunkSize = 3;
    for (let i = 0; i < otherEntries.length; i += chunkSize) {
      const chunk = otherEntries.slice(i, i + chunkSize);
      const results = await Promise.allSettled(chunk.map((entry) => probeLocalFile(entry.filePath)));
      results.forEach((res, idx) => {
        const entry = chunk[idx];
        if (res.status === 'fulfilled') itemsByIndex[entry.index] = res.value;
        else skipped.push({ path: entry.filePath, name: path.basename(entry.filePath), reason: res.reason?.message || 'Unsupported file' });
        doneCount += 1;
        emitProbeProgress();
      });
    }
  };

  const probeImages = async () => {
    if (!imageEntries.length) return;
    await withCanvasWindow(async (win) => {
      for (const entry of imageEntries) {
        try {
          itemsByIndex[entry.index] = await probeLocalFile(entry.filePath, win);
        } catch (err) {
          skipped.push({ path: entry.filePath, name: path.basename(entry.filePath), reason: err?.message || 'Unsupported image' });
        }
        doneCount += 1;
        emitProbeProgress();
      }
    });
  };

  await Promise.all([probeOthers(), probeImages()]);
  const items = itemsByIndex.filter(Boolean);
  return { items, skipped, capped };
}

function setTaskbarProgress(sender, percent) {
  const win = BrowserWindow.fromWebContents(sender);
  if (!win || win.isDestroyed()) return;
  if (typeof percent === 'number' && Number.isFinite(percent)) {
    win.setProgressBar(Math.max(0, Math.min(1, percent / 100)), { mode: 'normal' });
  } else {
    win.setProgressBar(2, { mode: 'indeterminate' });
  }
}

function syncTaskbarProgress(sender) {
  if (!sender || sender.isDestroyed()) return;
  const active = [];
  for (const map of [jobs, convertJobs, compressJobs, trimJobs, pdfJobs]) {
    for (const j of map.values()) {
      if (j.sender === sender && !j.cancelled) active.push(j);
    }
  }
  if (!active.length) {
    clearTaskbarProgress(sender);
    return;
  }
  const allDeterminate = active.every((j) => typeof j.lastPercent === 'number' && Number.isFinite(j.lastPercent));
  if (allDeterminate) {
    const avg = active.reduce((sum, j) => sum + j.lastPercent, 0) / active.length;
    setTaskbarProgress(sender, avg);
  } else {
    setTaskbarProgress(sender, null);
  }
}

function clearTaskbarProgress(sender) {
  const win = BrowserWindow.fromWebContents(sender);
  if (!win || win.isDestroyed()) return;
  win.setProgressBar(-1);
}

function cancelConvertJob(id) {
  const job = convertJobs.get(id);
  if (!job) return;
  job.cancelled = true;
  if (job.child) killTree(job.child);
  syncTaskbarProgress(job.sender);
}

async function finishConvertJob(id, code, errorMsg = '') {
  const job = convertJobs.get(id);
  if (!job || job.finished) return;
  job.finished = true;
  clearTimeout(job.timer);
  try {
    if (job.cancelled) return;
    if (job.timedOut) return send(job.sender, 'convert:failed', { id, message: 'Conversion timed out after 30 minutes.' });
    if (code !== 0 || !fs.existsSync(job.outFile)) {
      return send(job.sender, 'convert:failed', {
        id,
        message: errorMsg || converter.errorFromFfmpegStderr(job.stderr) || 'Conversion failed.',
      });
    }
    const savingPct = job.hadDeterminate ? 99 : null;
    job.lastPercent = typeof savingPct === 'number' ? savingPct : null;
    send(job.sender, 'convert:progress', { id, percent: savingPct, speed: null, phase: 'saving' });
    syncTaskbarProgress(job.sender);
    const name = converter.outputFilename(job.baseName, job.category, job.format);
    const targetDir = getDownloadDir();
    fs.mkdirSync(targetDir, { recursive: true });
    const dest = uniquePath(targetDir, name);
    await moveFile(job.outFile, dest);
    const outSize = fs.statSync(dest).size;
    saved.set(id, dest);
    send(job.sender, 'convert:done', { id, name: path.basename(dest), size: outSize });
  } catch {
    send(job.sender, 'convert:failed', { id, message: 'Could not save the converted file.' });
  } finally {
    convertJobs.delete(id);
    syncTaskbarProgress(job.sender);
    try {
      fs.rmSync(job.dir, { recursive: true, force: true });
    } catch {}
  }
}

async function startConvertJob(sender, { filePath, category, format, quality, maxSize }) {
  if (activeJobCount() >= MAX_JOBS) throw new Error('Maximum concurrent jobs are already running.');
  if (typeof filePath !== 'string' || !filePath.trim()) {
    throw new Error('Choose a file first.');
  }
  const resolved = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    throw new Error('Could not find that file.');
  }
  if (!stat.isFile()) throw new Error('Please select a file, not a folder.');

  const family = converter.detectFileFamily(resolved);
  let probe;
  if (family === 'media') {
    probe = await probeMediaWithFfmpeg(resolved, stat.size);
  } else {
    probe = {
      family,
      path: resolved,
      baseName: path.basename(resolved, path.extname(resolved)),
      kind: family,
      hasVideo: false,
      hasAudio: false,
      duration: 0,
    };
  }

  const resolvedCategory = category || probe.kind;
  const spec = converter.getFormatSpec(resolvedCategory, format);
  if (!spec) throw new Error('Unsupported output format.');
  const resolvedQuality = quality ? String(quality) : spec.defaultQuality;
  if (!converter.isValidQuality(resolvedCategory, format, resolvedQuality)) {
    throw new Error('Unsupported quality preset.');
  }
  const resolvedMaxSize = Number(maxSize) || 0;
  if (resolvedCategory === 'image' && !converter.isValidImageMaxSize(resolvedMaxSize)) {
    throw new Error('Unsupported resize preset.');
  }

  if (resolvedCategory === 'video' && !probe.hasVideo) {
    throw new Error('This file has no video stream. Pick an audio format.');
  }
  if (resolvedCategory === 'audio' && !probe.hasAudio) {
    throw new Error('This file has no audio stream.');
  }
  if (resolvedCategory === 'image' && probe.family !== 'image') {
    throw new Error('Please choose an image file for image conversion.');
  }
  if (resolvedCategory === 'document' && probe.family !== 'document') {
    throw new Error('Please choose a document file for document conversion.');
  }
  if (resolvedCategory === 'data' && probe.family !== 'data') {
    throw new Error('Please choose a spreadsheet or data file.');
  }

  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-convert', id);
  fs.mkdirSync(dir, { recursive: true });
  const outFile = path.join(dir, `output.${spec.ext}`);

  const job = {
    child: null,
    dir,
    sender,
    outFile,
    baseName: probe.baseName,
    category: resolvedCategory,
    format,
    stderr: '',
    lastPercent: null,
    hadDeterminate: false,
    cancelled: false,
    timedOut: false,
    timer: null,
  };
  job.timer = setTimeout(() => {
    job.timedOut = true;
    if (job.child) killTree(job.child);
  }, CONVERT_TIMEOUT_MS);
  convertJobs.set(id, job);

  const emitProgress = (percent, phase, speed = null) => {
    if (job.cancelled) return;
    if (typeof percent === 'number' && Number.isFinite(percent)) {
      job.hadDeterminate = true;
      job.lastPercent = percent;
    } else {
      job.lastPercent = null;
    }
    send(sender, 'convert:progress', { id, percent, speed, phase });
    syncTaskbarProgress(sender);
  };

  // Non-FFmpeg families (image, document, data) run asynchronously in main/sandboxed Chromium
  if (resolvedCategory === 'image' || resolvedCategory === 'document' || resolvedCategory === 'data') {
    const run = async () => {
      if (job.cancelled) {
        await finishConvertJob(id, 1);
        return;
      }
      try {
        if (resolvedCategory === 'image') {
          await imageConverter.convertImage({
            inputPath: probe.path,
            outputPath: outFile,
            format,
            quality: resolvedQuality,
            maxSize: resolvedMaxSize,
            ffmpegPath: FFMPEG,
            onProgress: emitProgress,
            onSpawn: (child) => { job.child = child; },
            isCancelled: () => job.cancelled,
          });
          job.child = null;
        } else if (resolvedCategory === 'document') {
          await documentConverter.convertDocument({
            inputPath: probe.path,
            outputPath: outFile,
            format,
            quality: resolvedQuality,
            onProgress: emitProgress,
          });
        } else {
          await dataConverter.convertData({
            inputPath: probe.path,
            outputPath: outFile,
            format,
            quality: resolvedQuality,
            onProgress: emitProgress,
          });
        }
        await finishConvertJob(id, 0);
      } catch (err) {
        job.child = null;
        await finishConvertJob(id, 1, err?.message || 'Conversion failed.');
      }
    };
    setImmediate(run);
    return id;
  }

  // Video & Audio via bundled FFmpeg (start on next tick so renderer stores job id before first event)
  const args = converter.buildFfmpegArgs(probe.path, outFile, format, resolvedQuality, probe);
  setImmediate(() => {
    if (job.cancelled) {
      finishConvertJob(id, 1);
      return;
    }
    syncTaskbarProgress(sender);
    const child = spawn(FFMPEG, args, { windowsHide: true });
    job.child = child;
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');

    const trackProgress = converter.createConvertProgressTracker(probe.duration, format);
    let pending = '';
    child.stdout.on('data', (chunk) => {
      const lines = (pending + chunk).split(/\r?\n/);
      pending = lines.pop();
      for (const line of lines) {
        const progress = trackProgress(line);
        if (!progress) continue;
        emitProgress(progress.percent, progress.phase, progress.speed);
      }
    });
    child.stderr.on('data', (chunk) => {
      job.stderr = (job.stderr + chunk).slice(-4000);
    });
    child.on('error', (e) => {
      job.stderr += spawnError(e, 'ffmpeg');
    });
    child.on('close', (code) => {
      finishConvertJob(id, code);
    });
  });
  return id;
}

function resolveInfo(url) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      YTDLP,
      ['--ignore-config', '--dump-single-json', '--no-playlist', '--no-warnings', '--socket-timeout', '20', '--', url],
      { windowsHide: true },
    );
    activeResolveChildren.add(child);
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    let out = '';
    let err = '';
    let settled = false;
    const done = (fn) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      activeResolveChildren.delete(child);
      fn();
    };
    const timer = setTimeout(() => {
      killTree(child);
      done(() => reject(new Error('Reading the link took too long.')));
    }, RESOLVE_TIMEOUT_MS);
    child.stdout.on('data', (chunk) => { out += chunk; });
    child.stderr.on('data', (chunk) => { err += chunk; });
    child.on('error', (e) => done(() => reject(new Error(spawnError(e)))));
    child.on('close', (code) => {
      done(() => {
        if (code !== 0) return reject(new Error(ytdlp.errorFromStderr(err) || 'Could not read that link.'));
        try {
          resolve(JSON.parse(out));
        } catch {
          reject(new Error('Could not read that link.'));
        }
      });
    });
  });
}

function uniquePath(dir, name) {
  const ext = path.extname(name);
  const base = path.basename(name, ext);
  let candidate = path.join(dir, name);
  for (let n = 1; fs.existsSync(candidate); n++) {
    candidate = path.join(dir, `${base} (${n})${ext}`);
  }
  return candidate;
}

function cancelJob(id) {
  const job = jobs.get(id);
  if (!job) return;
  job.cancelled = true;
  if (job.abortController) {
    try { job.abortController.abort(); } catch {}
  }
  if (job.child) killTree(job.child);
  if (job.children) {
    for (const c of job.children) killTree(c);
    job.children.clear();
  }
  syncTaskbarProgress(job.sender);
}

async function moveFile(src, dest) {
  try {
    await fs.promises.rename(src, dest);
  } catch (err) {
    if (err.code !== 'EXDEV') throw err;
    await fs.promises.copyFile(src, dest);
  }
}

function readMagicBytes(filePath, length = 32) {
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(length);
    const bytesRead = fs.readSync(fd, buf, 0, length, 0);
    return buf.subarray(0, bytesRead);
  } catch {
    return Buffer.alloc(0);
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
  }
}

function hasDangerousMagicBytes(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 2) return false;
  // Windows PE/MZ executable, ELF binary, Mach-O, shebang script
  if (buf[0] === 0x4d && buf[1] === 0x5a) return true; // MZ
  if (buf.length >= 4 && buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) return true; // ELF
  if (buf[0] === 0x23 && buf[1] === 0x21) return true; // #!
  const head = buf.toString('utf8').trimStart().toLowerCase();
  if (head.startsWith('<!doctype') || head.startsWith('<html') || head.startsWith('<script') || head.startsWith('<svg')) {
    return true;
  }
  return false;
}

function verifyDownloadedMedia(filePath, contentType, kind) {
  const magicBuf = readMagicBytes(filePath, 32);
  if (hasDangerousMagicBytes(magicBuf)) {
    throw new Error('Downloaded file is not valid media.');
  }
  const baseMime = String(contentType || '').split(';')[0].trim().toLowerCase();
  const ctExt = social.strictExtFromContentType(baseMime, kind);
  const magicExt = social.detectMediaExtFromMagicBytes(magicBuf, kind);

  // Reject explicitly non-media MIME types (except generic binary streams with verified magic bytes)
  if (baseMime && !ctExt && baseMime !== 'application/octet-stream' && baseMime !== 'binary/octet-stream') {
    throw new Error(`Unexpected media content type (${baseMime}).`);
  }
  if (!magicExt && !ctExt) {
    throw new Error(kind === 'video' ? 'Downloaded file is not a valid video.' : 'Downloaded file is not a valid image.');
  }
  return social.sanitizeMediaExt(magicExt || ctExt, kind);
}

async function streamUrlToFile(mediaUrl, destPath, { headers = {}, signal, onProgress } = {}) {
  let current = mediaUrl;
  const initialOrigin = validateUrl(mediaUrl).origin;
  let response = null;
  for (let hop = 0; hop <= 6; hop++) {
    const u = validateUrl(current);
    await assertPublicHost(u.hostname);
    const isSameOrigin = u.origin === initialOrigin;
    const reqHeaders = isSameOrigin
      ? {
          'User-Agent': socialBrowser.CHROME_UA,
          'Accept-Language': 'en-US,en;q=0.9',
          ...headers,
        }
      : {
          'User-Agent': socialBrowser.CHROME_UA,
          'Accept-Language': 'en-US,en;q=0.9',
          ...(headers.Accept ? { Accept: headers.Accept } : {}),
        };
    const res = await fetch(u.href, {
      redirect: 'manual',
      signal,
      headers: reqHeaders,
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) {
        response = res;
        break;
      }
      try { await res.body?.cancel(); } catch {}
      current = new URL(loc, u.href).href;
      continue;
    }
    response = res;
    break;
  }

  if (!response || !response.ok || !response.body) {
    throw new Error(`Could not download media (HTTP ${response?.status || 'error'}).`);
  }

  const total = Number.parseInt(response.headers.get('content-length') || '0', 10) || 0;
  if (total > MAX_STREAM_BYTES) {
    throw new Error('File exceeds the 2 GB download limit.');
  }
  const contentType = response.headers.get('content-type') || '';
  const reader = response.body.getReader();
  const out = fs.createWriteStream(destPath);
  let loaded = 0;
  let lastTick = Date.now();
  let bytesAtLastTick = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = Buffer.from(value);
      loaded += chunk.length;
      if (loaded > MAX_STREAM_BYTES) {
        try { await reader.cancel(); } catch {}
        throw new Error('File exceeds the 2 GB download limit.');
      }
      if (!out.write(chunk)) {
        await new Promise((resolve) => out.once('drain', resolve));
      }
      const now = Date.now();
      const elapsed = now - lastTick;
      if (onProgress && (elapsed >= 120 || (total && loaded >= total))) {
        const speed = elapsed > 0 ? ((loaded - bytesAtLastTick) / elapsed) * 1000 : null;
        lastTick = now;
        bytesAtLastTick = loaded;
        onProgress({ loaded, total, speed });
      }
    }
    await new Promise((resolve, reject) => {
      out.on('error', reject);
      out.end(resolve);
    });
    return { loaded, contentType };
  } catch (err) {
    out.destroy();
    try { fs.rmSync(destPath, { force: true }); } catch {}
    throw err;
  }
}

function transcodeToMp3(inputPath, outputPath, bitrate, job) {
  return new Promise((resolve, reject) => {
    const args = ['-hide_banner', '-y', '-protocol_whitelist', 'file,pipe', '-i', inputPath, '-vn', '-c:a', 'libmp3lame', '-b:a', `${bitrate}k`, outputPath];
    const child = spawn(FFMPEG, args, { windowsHide: true });
    job.child = child;
    let err = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk) => { err = (err + chunk).slice(-3000); });
    child.on('error', (e) => reject(new Error(spawnError(e, 'ffmpeg'))));
    child.on('close', (code) => {
      job.child = null;
      if (job.cancelled) return reject(new Error('Cancelled'));
      if (code !== 0 || !fs.existsSync(outputPath)) {
        return reject(new Error(converter.errorFromFfmpegStderr(err) || 'Could not convert audio to MP3.'));
      }
      resolve();
    });
  });
}

function startDirectVideoJob(sender, { cached, kind, quality, title }) {
  if (activeJobCount() >= MAX_JOBS) throw new Error('Maximum concurrent jobs are already running.');
  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-jobs', id);
  fs.mkdirSync(dir, { recursive: true });

  const abortController = new AbortController();
  const job = {
    child: null,
    children: null,
    abortController,
    dir,
    sender,
    kind,
    title,
    quality,
    stderr: '',
    lastPercent: null,
    cancelled: false,
    timedOut: false,
    timer: null,
  };
  job.timer = setTimeout(() => {
    job.timedOut = true;
    cancelJob(id);
  }, JOB_TIMEOUT_MS);
  jobs.set(id, job);

  const run = async () => {
    try {
      if (job.cancelled) return;
      const videoUrls = cached._internal?.videoUrls || {};
      const headers = cached._internal?.headers || {};
      const mediaUrl = (kind === 'video' ? videoUrls[quality] : null)
        || videoUrls[cached.defaultQuality]
        || Object.values(videoUrls)[0];
      if (!mediaUrl) throw new Error('Could not find a downloadable video stream.');
      validateUrl(mediaUrl);

      const tmpVideo = path.join(dir, 'source.mp4');
      const dl = await streamUrlToFile(mediaUrl, tmpVideo, {
        headers,
        signal: abortController.signal,
        onProgress: ({ loaded, total, speed }) => {
          if (job.cancelled) return;
          const pct = total > 0 ? (loaded / total) * (kind === 'audio' ? 82 : 95) : 35;
          const clamped = Math.min(95, pct);
          const phase = kind === 'audio' ? 'downloading-audio' : 'downloading-video';
          job.lastPercent = clamped;
          send(sender, 'job:progress', { id, percent: clamped, speed, phase });
          syncTaskbarProgress(sender);
        },
      });

      if (job.cancelled) return;
      const verifiedExt = verifyDownloadedMedia(tmpVideo, dl.contentType, 'video');

      let finalTemp = tmpVideo;
      let ext = `.${verifiedExt}`;
      if (kind === 'audio') {
        job.lastPercent = 88;
        send(sender, 'job:progress', { id, percent: 88, speed: null, phase: 'converting' });
        syncTaskbarProgress(sender);
        const mp3Path = path.join(dir, 'output.mp3');
        await transcodeToMp3(tmpVideo, mp3Path, quality, job);
        finalTemp = mp3Path;
        ext = '.mp3';
      }

      if (job.cancelled) return;
      job.lastPercent = 99;
      send(sender, 'job:progress', { id, percent: 99, speed: null, phase: 'saving' });
      syncTaskbarProgress(sender);

      const safeTitle = ytdlp.sanitizeFilename(title || cached.title);
      const name = `${safeTitle}_${quality}${ext}`;
      const targetDir = getDownloadDir();
      fs.mkdirSync(targetDir, { recursive: true });
      const dest = uniquePath(targetDir, name);
      await moveFile(finalTemp, dest);
      saved.set(id, dest);
      send(sender, 'job:done', { id, name: path.basename(dest), count: 1 });
    } catch (err) {
      if (job.cancelled) return;
      const msg = job.timedOut ? 'Timed out after 15 minutes.' : (err?.message || 'Download failed.');
      send(sender, 'job:failed', { id, message: msg });
    } finally {
      jobs.delete(id);
      clearTimeout(job.timer);
      syncTaskbarProgress(sender);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    }
  };

  setImmediate(run);
  return id;
}

function startDirectMediaJob(sender, { cached, title, imageFormat = 'original', selectedIndices = null }) {
  if (activeJobCount() >= MAX_JOBS) throw new Error('Maximum concurrent jobs are already running.');
  const allItems = cached._internal?.items || [];
  let chosen = allItems;
  if (Array.isArray(selectedIndices) && selectedIndices.length) {
    const pickSet = new Set(selectedIndices.map((n) => Number(n)));
    chosen = allItems.filter((item) => pickSet.has(item.index));
  }
  if (!chosen.length) throw new Error('Select at least one item to download.');

  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-jobs', id);
  fs.mkdirSync(dir, { recursive: true });

  const abortController = new AbortController();
  const job = {
    child: null,
    children: new Set(),
    abortController,
    dir,
    sender,
    kind: chosen.length > 1 ? 'gallery' : (chosen[0].type === 'video' ? 'video' : 'image'),
    title,
    quality: imageFormat,
    stderr: '',
    lastPercent: null,
    cancelled: false,
    timedOut: false,
    timer: null,
  };
  job.timer = setTimeout(() => {
    job.timedOut = true;
    cancelJob(id);
  }, JOB_TIMEOUT_MS);
  jobs.set(id, job);

  const run = async () => {
    try {
      if (job.cancelled) return;
      const headers = cached._internal?.headers || {};
      const targetDir = getDownloadDir();
      fs.mkdirSync(targetDir, { recursive: true });
      const safeTitle = ytdlp.sanitizeFilename(title || cached.title);
      const totalItems = chosen.length;
      const itemFractions = new Array(totalItems).fill(0);
      let completedCount = 0;

      const emitOverall = (speed = null, phase = 'downloading') => {
        if (job.cancelled) return;
        const avg = itemFractions.reduce((s, v) => s + v, 0) / totalItems;
        const percent = Math.max(1, Math.min(96, avg * 95));
        job.lastPercent = percent;
        send(sender, 'job:progress', { id, percent, speed, phase, completed: completedCount, total: totalItems });
        syncTaskbarProgress(sender);
      };

      const savedPaths = new Array(totalItems);
      const concurrency = Math.min(3, totalItems);
      let cursor = 0;

      const worker = async () => {
        while (cursor < totalItems) {
          if (job.cancelled) return;
          const idx = cursor++;
          const item = chosen[idx];
          const itemKind = item.type === 'video' ? 'video' : 'image';
          const rawExt = social.sanitizeMediaExt(item.ext, itemKind);
          const rawPath = path.join(dir, `item_${idx}.${rawExt}`);

          const dl = await streamUrlToFile(item.url, rawPath, {
            headers,
            signal: abortController.signal,
            onProgress: ({ loaded, total, speed }) => {
              itemFractions[idx] = total > 0 ? Math.min(0.95, loaded / total) : 0.45;
              emitOverall(speed, itemKind === 'video' ? 'downloading-video' : 'downloading-image');
            },
          });

          if (job.cancelled) return;

          let finalTemp = rawPath;
          let finalExt = verifyDownloadedMedia(rawPath, dl.contentType, itemKind);

          // Optional local image format conversion using bundled imageConverter
          if (itemKind === 'image' && imageFormat !== 'original' && imageFormat !== finalExt) {
            const safeOutFmt = social.sanitizeMediaExt(imageFormat, 'image');
            emitOverall(null, 'converting-image');
            const convertedPath = path.join(dir, `item_${idx}_conv.${safeOutFmt}`);
            let spawnedChild = null;
            try {
              await imageConverter.convertImage({
                inputPath: rawPath,
                outputPath: convertedPath,
                format: safeOutFmt,
                quality: 'high',
                maxSize: 0,
                ffmpegPath: FFMPEG,
                onSpawn: (child) => {
                  spawnedChild = child;
                  job.children.add(child);
                },
                isCancelled: () => job.cancelled,
              });
            } finally {
              if (spawnedChild) job.children.delete(spawnedChild);
            }
            finalTemp = convertedPath;
            finalExt = safeOutFmt;
          }

          if (job.cancelled) return;
          const fileName = totalItems === 1
            ? `${safeTitle}.${finalExt}`
            : `${safeTitle}_${idx + 1}.${finalExt}`;
          const dest = uniquePath(targetDir, fileName);
          await moveFile(finalTemp, dest);
          savedPaths[idx] = dest;
          itemFractions[idx] = 1;
          completedCount += 1;
          emitOverall(null, completedCount === totalItems ? 'saving' : 'downloading-image');
        }
      };

      await Promise.all(Array.from({ length: concurrency }, () => worker()));
      if (job.cancelled) return;

      const validPaths = savedPaths.filter(Boolean);
      if (!validPaths.length) throw new Error('No files were downloaded.');

      saved.set(id, validPaths[0]);
      if (validPaths.length > 1) savedAll.set(id, validPaths);
      const displayName = validPaths.length === 1
        ? path.basename(validPaths[0])
        : `${validPaths.length} files (${path.basename(validPaths[0])} + ${validPaths.length - 1} more)`;
      send(sender, 'job:done', { id, name: displayName, count: validPaths.length });
    } catch (err) {
      if (job.cancelled) return;
      const msg = job.timedOut ? 'Timed out after 15 minutes.' : (err?.message || 'Download failed.');
      send(sender, 'job:failed', { id, message: msg });
    } finally {
      jobs.delete(id);
      clearTimeout(job.timer);
      syncTaskbarProgress(sender);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    }
  };

  setImmediate(run);
  return id;
}

async function finishJob(id, code) {
  const job = jobs.get(id);
  if (!job || job.finished) return;
  job.finished = true;
  clearTimeout(job.timer);
  try {
    if (job.cancelled) return;
    if (job.timedOut) return send(job.sender, 'job:failed', { id, message: 'Timed out after 15 minutes.' });
    const ext = job.kind === 'video' ? '.mp4' : '.mp3';
    const file = fs.readdirSync(job.dir).find((f) => f.endsWith(ext));
    if (code !== 0 || !file) {
      return send(job.sender, 'job:failed', { id, message: ytdlp.errorFromStderr(job.stderr) || 'Download failed.' });
    }
    job.lastPercent = 99;
    send(job.sender, 'job:progress', { id, percent: 99, speed: null, phase: 'saving' });
    syncTaskbarProgress(job.sender);
    const name = `${ytdlp.sanitizeFilename(job.title)}_${job.quality}${ext}`;
    const targetDir = getDownloadDir();
    fs.mkdirSync(targetDir, { recursive: true });
    const dest = uniquePath(targetDir, name);
    await moveFile(path.join(job.dir, file), dest);
    saved.set(id, dest);
    send(job.sender, 'job:done', { id, name: path.basename(dest) });
  } catch {
    send(job.sender, 'job:failed', { id, message: 'Could not save the file.' });
  } finally {
    jobs.delete(id);
    syncTaskbarProgress(job.sender);
    // Windows can hold files open briefly after a kill; a leftover temp folder is harmless.
    try {
      fs.rmSync(job.dir, { recursive: true, force: true });
    } catch {}
  }
}

function startJob(sender, { url, kind, quality, title }) {
  if (activeJobCount() >= MAX_JOBS) throw new Error('Maximum concurrent jobs are already running.');
  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-jobs', id);
  fs.mkdirSync(dir, { recursive: true });

  const number = parseInt(quality, 10);
  const format = kind === 'video' ? ytdlp.videoArgs(number) : ytdlp.audioArgs(number);
  const args = [...format, ...ytdlp.commonArgs(FFMPEG), '-o', path.join(dir, '%(id)s.%(ext)s'), '--', url];

  const child = spawn(YTDLP, args, { windowsHide: true });
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  const job = {
    child,
    children: null,
    dir,
    sender,
    kind,
    title,
    quality,
    stderr: '',
    lastPercent: null,
    cancelled: false,
    timedOut: false,
    finished: false,
    timer: null,
  };
  job.timer = setTimeout(() => {
    job.timedOut = true;
    killTree(child);
  }, JOB_TIMEOUT_MS);
  jobs.set(id, job);

  const trackProgress = ytdlp.createProgressTracker(kind);
  let pending = '';
  child.stdout.on('data', (chunk) => {
    const lines = (pending + chunk).split(/\r?\n/);
    pending = lines.pop();
    for (const line of lines) {
      const progress = trackProgress(line);
      if (!progress) continue;
      job.lastPercent = typeof progress.percent === 'number' && Number.isFinite(progress.percent)
        ? progress.percent
        : null;
      send(sender, 'job:progress', { id, ...progress });
      syncTaskbarProgress(sender);
    }
  });
  child.stderr.on('data', (chunk) => {
    job.stderr = (job.stderr + chunk).slice(-4000);
  });
  child.on('error', (e) => {
    job.stderr += spawnError(e);
  });
  child.on('close', (code) => {
    finishJob(id, code);
  });
  return id;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 840,
    minWidth: 780,
    minHeight: 620,
    title: 'Mainframe',
    icon: path.join(__dirname, 'renderer', 'assets', 'icon.png'),
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0c0d11' : '#f2f3f7',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      devTools: !app.isPackaged,
    },
  });
  mainWindow = win;
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (ALLOWED_EXTERNAL_URLS.has(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (isAppIndexUrl(url)) return;
    e.preventDefault();
    if (ALLOWED_EXTERNAL_URLS.has(url)) shell.openExternal(url);
  });
  win.webContents.on('will-redirect', (e, url) => {
    if (isAppIndexUrl(url)) return;
    e.preventDefault();
    if (ALLOWED_EXTERNAL_URLS.has(url)) shell.openExternal(url);
  });
  win.loadFile(APP_INDEX_PATH);
}

handleIpc('clipboard:read', () => clipboard.readText());

handleIpc('settings:get-dir', () => getDownloadDir());

handleIpc('settings:choose-dir', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose download folder',
    defaultPath: getDownloadDir(),
    properties: ['openDirectory', 'createDirectory'],
  });
  if (result.canceled || !result.filePaths.length) return getDownloadDir();
  const chosen = result.filePaths[0];
  setDownloadDir(chosen);
  return chosen;
});

handleIpc('settings:open-dir', () => {
  const dir = getDownloadDir();
  if (!fs.statSync(dir).isDirectory()) throw new Error('Download folder is not a valid directory.');
  return shell.openPath(dir);
});

function validateSocialResultUrls(result) {
  if (!result || !result._internal) return result;
  if (result._internal.videoUrls && typeof result._internal.videoUrls === 'object') {
    for (const [k, u] of Object.entries(result._internal.videoUrls)) {
      try {
        validateUrl(u);
      } catch {
        delete result._internal.videoUrls[k];
      }
    }
    if (!Object.keys(result._internal.videoUrls).length) return null;
  }
  if (Array.isArray(result._internal.items)) {
    const valid = result._internal.items.filter((item) => {
      try {
        validateUrl(item?.url);
        return true;
      } catch {
        return false;
      }
    });
    if (!valid.length) return null;
    result._internal.items = valid;
  }
  return result;
}

async function resolveAnyUrl(raw) {
  const url = validateUrl(raw);
  await assertPublicHost(url.hostname);
  const platform = social.detectPlatform(url);
  let ytdlpTargetUrl = url.href;

  // Fast native extractors for X, Threads, Pinterest, and direct image URLs
  if (platform === 'x' || platform === 'pinterest' || platform === 'threads' || platform === 'direct-image') {
    const socialResult = await social.resolveSocialMedia(url, {
      browserExtractor: socialBrowser.extractPageMediaWithBrowser,
    });
    if (socialResult && socialResult.fallbackYtDlpUrl) {
      const fbUrl = validateUrl(socialResult.fallbackYtDlpUrl);
      await assertPublicHost(fbUrl.hostname);
      ytdlpTargetUrl = fbUrl.href;
    } else if (socialResult && validateSocialResultUrls(socialResult)) {
      cacheResolved(socialResult);
      return stripInternal(socialResult);
    } else if (platform === 'threads') {
      throw new Error('Could not find a public photo or video in that Threads post.');
    } else if (platform === 'pinterest') {
      throw new Error('Could not find a public picture or video in that Pinterest link.');
    } else if (platform === 'direct-image') {
      throw new Error('Could not read that image link.');
    }
    // Otherwise (e.g., X Spaces/Broadcasts or Pinterest HLS/embedded video), fall through to yt-dlp
  }

  try {
    const info = await resolveInfo(ytdlpTargetUrl);
    const summarized = {
      resolveId: crypto.randomUUID(),
      url: ytdlpTargetUrl,
      engine: 'ytdlp',
      ...ytdlp.summarize(info),
    };
    cacheResolved(summarized);
    return summarized;
  } catch (ytErr) {
    // If Instagram has no video (e.g., a photo or carousel post), try photo extraction
    if (platform === 'instagram') {
      const igPhotos = await social.resolveInstagramPhotos(url, {
        browserExtractor: socialBrowser.extractPageMediaWithBrowser,
      });
      if (igPhotos && validateSocialResultUrls(igPhotos)) {
        cacheResolved(igPhotos);
        return stripInternal(igPhotos);
      }
    }
    throw ytErr;
  }
}

handleIpc('resolve', async (_e, raw) => resolveAnyUrl(raw));

handleIpc('job:start', async (e, opts = {}) => {
  const { url, resolveId, kind, quality, title, imageFormat, selectedIndices } = opts;
  const href = validateUrl(url).href;
  await assertPublicHost(new URL(href).hostname);

  let cached = resolveId ? resolvedCache.get(resolveId) : null;
  if (!cached && (resolveId || kind === 'image' || kind === 'gallery')) {
    const reResolved = await resolveAnyUrl(href);
    cached = resolvedCache.get(reResolved.resolveId);
  }

  if (kind === 'image' || kind === 'gallery') {
    if (!cached || cached.engine !== 'direct-media') {
      throw new Error('Could not prepare picture download. Please click Find again.');
    }
    const fmt = String(imageFormat || 'original').toLowerCase();
    if (!social.IMAGE_FORMATS.includes(fmt)) throw new Error('Unsupported image format.');
    return startDirectMediaJob(e.sender, {
      cached,
      title: String(title ?? cached.title ?? ''),
      imageFormat: fmt,
      selectedIndices,
    });
  }

  if (cached && cached.engine === 'direct-video') {
    const allowedVideo = (cached.qualities || []).map((q) => q.value);
    const allowed = kind === 'video' ? allowedVideo : ytdlp.AUDIO_BITRATES.map(String);
    if (!allowed.includes(String(quality))) throw new Error('Unsupported quality.');
    return startDirectVideoJob(e.sender, {
      cached,
      kind,
      quality: String(quality),
      title: String(title ?? cached.title ?? ''),
    });
  }

  const allowed = kind === 'video'
    ? ytdlp.VIDEO_TIERS.map((h) => `${h}p`)
    : ytdlp.AUDIO_BITRATES.map(String);
  if (!allowed.includes(String(quality))) throw new Error('Unsupported quality.');
  return startJob(e.sender, { url: href, kind, quality: String(quality), title: String(title ?? '') });
});

handleIpc('job:cancel', (_e, id) => cancelJob(id));

function copyFilesToClipboard(filePaths) {
  const existing = filePaths.filter((p) => typeof p === 'string' && p && fs.existsSync(p));
  if (!existing.length) {
    return Promise.resolve({ ok: false, error: 'File no longer exists.' });
  }
  if (process.platform !== 'win32') {
    clipboard.writeText(existing[0]);
    return Promise.resolve({ ok: true, count: 1 });
  }
  return new Promise((resolve) => {
    const ps = [
      '$ErrorActionPreference = "Stop"',
      '$ProgressPreference = "SilentlyContinue"',
      '[Console]::InputEncoding = [System.Text.Encoding]::UTF8',
      'Add-Type -AssemblyName System.Windows.Forms',
      '$paths = [Console]::In.ReadToEnd() | ConvertFrom-Json',
      '$col = New-Object System.Collections.Specialized.StringCollection',
      'foreach ($p in @($paths)) { if ($p) { [void]$col.Add([string]$p) } }',
      'if ($col.Count -gt 0) { [System.Windows.Forms.Clipboard]::SetFileDropList($col) }',
    ].join('\n');
    const encoded = Buffer.from(ps, 'utf16le').toString('base64');
    const child = spawn(
      POWERSHELL_EXE,
      ['-NoProfile', '-NonInteractive', '-STA', '-EncodedCommand', encoded],
      { windowsHide: true },
    );
    let settled = false;
    const done = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const timer = setTimeout(() => {
      killTree(child);
      done({ ok: false, error: 'Copying file to clipboard timed out.' });
    }, 10000);
    child.on('error', () => done({ ok: false, error: 'Could not copy file to clipboard.' }));
    child.on('close', (code) => {
      if (code === 0) done({ ok: true, count: existing.length });
      else done({ ok: false, error: 'Could not copy file to clipboard.' });
    });
    child.stdin.on('error', () => {});
    child.stdin.end(JSON.stringify(existing), 'utf8');
  });
}

handleIpc('job:open-file', (_e, id) => {
  const file = saved.get(id);
  if (!file) return;
  const ext = path.extname(file).toLowerCase();
  if (BLOCKED_OPEN_EXTS.has(ext)) {
    throw new Error(`Opening ${ext} files directly is blocked for security.`);
  }
  try {
    const real = fs.realpathSync(file);
    const realExt = path.extname(real).toLowerCase();
    if (BLOCKED_OPEN_EXTS.has(realExt)) {
      throw new Error(`Opening ${realExt} files directly is blocked for security.`);
    }
  } catch (err) {
    if (err?.message?.includes('blocked for security')) throw err;
  }
  return shell.openPath(file);
});

handleIpc('job:open-folder', (_e, id) => {
  const file = saved.get(id);
  if (file) shell.showItemInFolder(file);
});

handleIpc('job:copy-file', (_e, id) => {
  const files = savedAll.get(id) || (saved.has(id) ? [saved.get(id)] : []);
  return copyFilesToClipboard(files);
});

handleIpc('job:copy-many', (_e, ids) => {
  const unique = [];
  const seen = new Set();
  for (const id of Array.isArray(ids) ? ids : []) {
    const paths = savedAll.get(id) || (saved.has(id) ? [saved.get(id)] : []);
    for (const p of paths) {
      if (p && !seen.has(p)) {
        seen.add(p);
        unique.push(p);
      }
    }
  }
  return copyFilesToClipboard(unique);
});

const CONVERTER_FILE_FILTERS = [
  { name: 'All supported files', extensions: converter.INPUT_EXTS },
  { name: 'Video files', extensions: converter.INPUT_VIDEO_EXTS },
  { name: 'Audio files', extensions: converter.INPUT_AUDIO_EXTS },
  { name: 'Images', extensions: converter.INPUT_IMAGE_EXTS },
  { name: 'Documents', extensions: converter.INPUT_DOCUMENT_EXTS },
  { name: 'Spreadsheets & Data', extensions: converter.INPUT_DATA_EXTS },
  { name: 'All files', extensions: ['*'] },
];

handleIpc('convert:choose-file', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose a file to convert',
    defaultPath: getDownloadDir(),
    properties: ['openFile'],
    filters: CONVERTER_FILE_FILTERS,
  });
  if (result.canceled || !result.filePaths.length) return null;
  return probeLocalFile(result.filePaths[0]);
});

handleIpc('convert:choose-files', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose files to convert',
    defaultPath: getDownloadDir(),
    properties: ['openFile', 'multiSelections'],
    filters: CONVERTER_FILE_FILTERS,
  });
  if (result.canceled || !result.filePaths.length) return null;
  return probeManyFiles(result.filePaths, e.sender);
});

handleIpc('convert:choose-folder', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose folder to convert',
    defaultPath: getDownloadDir(),
    properties: ['openDirectory', 'multiSelections'],
  });
  if (result.canceled || !result.filePaths.length) return null;
  return probeManyFiles(result.filePaths, e.sender);
});

handleIpc('convert:probe', async (_e, filePath) => probeLocalFile(filePath));
handleIpc('convert:probe-many', async (e, filePaths) => probeManyFiles(filePaths, e.sender));

handleIpc('convert:start', async (e, opts = {}) => {
  const { filePath, category, format, quality, maxSize } = opts;
  return startConvertJob(e.sender, {
    filePath: String(filePath ?? ''),
    category: category ? String(category).toLowerCase() : '',
    format: String(format ?? '').toLowerCase(),
    quality: quality != null ? String(quality) : '',
    maxSize: maxSize != null ? Number(maxSize) || 0 : 0,
  });
});

handleIpc('convert:cancel', (_e, id) => cancelConvertJob(id));

async function probeCompressFile(filePath, existingCanvasWin = null) {
  if (typeof filePath !== 'string' || !filePath.trim()) {
    throw new Error('Choose a file first.');
  }
  const resolved = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    throw new Error('Could not find that file.');
  }
  if (!stat.isFile()) throw new Error('Please select a file, not a folder.');
  const family = compressor.detectCompressFamily(resolved);
  if (!family) throw new Error('Unsupported file type for compression.');
  if (family === 'image') return imageConverter.probeImage(resolved, stat.size, FFMPEG, existingCanvasWin);
  return probeMediaWithFfmpeg(resolved, stat.size);
}

function collectCompressPaths(inputPaths) {
  const files = [];
  const skipped = [];
  const seen = new Set();
  let capped = false;

  const walkDir = (dirPath) => {
    let entries;
    try {
      entries = fs.readdirSync(dirPath, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (files.length >= MAX_BATCH_SCAN_FILES) {
        capped = true;
        return;
      }
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        walkDir(full);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).replace(/^\./, '').toLowerCase();
        if (!COMPRESS_EXT_SET.has(ext)) continue;
        if (!seen.has(full)) {
          seen.add(full);
          files.push(full);
        }
      }
    }
  };

  for (const raw of Array.isArray(inputPaths) ? inputPaths : []) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const resolved = path.resolve(raw);
    let stat;
    try {
      stat = fs.statSync(resolved);
    } catch {
      skipped.push({ path: resolved, name: path.basename(resolved), reason: 'Could not find that file.' });
      continue;
    }
    if (stat.isDirectory()) {
      walkDir(resolved);
    } else if (stat.isFile()) {
      const ext = path.extname(resolved).replace(/^\./, '').toLowerCase();
      if (!COMPRESS_EXT_SET.has(ext)) {
        skipped.push({ path: resolved, name: path.basename(resolved), reason: 'Unsupported file type.' });
        continue;
      }
      if (files.length >= MAX_BATCH_SCAN_FILES) {
        capped = true;
        break;
      }
      if (!seen.has(resolved)) {
        seen.add(resolved);
        files.push(resolved);
      }
    }
  }
  return { files, skipped, capped };
}

async function probeManyCompressFiles(filePaths) {
  const { files, skipped, capped } = collectCompressPaths(filePaths);
  if (!files.length) return { items: [], skipped, capped };

  const itemsByIndex = new Array(files.length);
  const imageEntries = [];
  const mediaEntries = [];
  files.forEach((filePath, index) => {
    if (compressor.detectCompressFamily(filePath) === 'image') imageEntries.push({ filePath, index });
    else mediaEntries.push({ filePath, index });
  });

  const probeMedia = async () => {
    for (let i = 0; i < mediaEntries.length; i += 3) {
      const chunk = mediaEntries.slice(i, i + 3);
      const results = await Promise.allSettled(chunk.map((e) => probeCompressFile(e.filePath)));
      results.forEach((res, idx) => {
        const entry = chunk[idx];
        if (res.status === 'fulfilled') itemsByIndex[entry.index] = res.value;
        else skipped.push({ path: entry.filePath, name: path.basename(entry.filePath), reason: res.reason?.message || 'Unsupported media' });
      });
    }
  };

  const probeImages = async () => {
    if (!imageEntries.length) return;
    await withCanvasWindow(async (win) => {
      for (const entry of imageEntries) {
        try {
          itemsByIndex[entry.index] = await probeCompressFile(entry.filePath, win);
        } catch (err) {
          skipped.push({ path: entry.filePath, name: path.basename(entry.filePath), reason: err?.message || 'Unsupported image' });
        }
      }
    });
  };

  await Promise.all([probeMedia(), probeImages()]);
  return { items: itemsByIndex.filter(Boolean), skipped, capped };
}

function cancelCompressJob(id) {
  const job = compressJobs.get(id);
  if (!job) return;
  job.cancelled = true;
  if (job.child) killTree(job.child);
  syncTaskbarProgress(job.sender);
}

async function startCompressJob(sender, {
  filePath,
  level,
  maxDim,
  formatMode,
  codec,
  maxFps,
  removeAudio,
  stripMetadata,
  targetSizeMb,
}) {
  if (activeJobCount() >= MAX_JOBS) {
    throw new Error('Maximum concurrent jobs are already running.');
  }
  const resolvedLevel = compressor.isValidLevel(level) ? level : 'balanced';
  const resolvedFormatMode = compressor.isValidFormatMode(formatMode) ? formatMode : 'same';
  const resolvedMaxDim = compressor.isValidMaxDim(maxDim) ? Number(maxDim) || 0 : 0;
  const resolvedCodec = compressor.isValidCodec(codec) ? codec : 'h264';
  const resolvedMaxFps = compressor.isValidMaxFps(maxFps) ? Number(maxFps) || 0 : 0;
  const resolvedRemoveAudio = Boolean(removeAudio);
  const resolvedStripMetadata = stripMetadata !== false;
  const resolvedTargetMb = Number(targetSizeMb) || 0;

  if (resolvedLevel === 'target' && (!Number.isFinite(resolvedTargetMb) || resolvedTargetMb < 0.2 || resolvedTargetMb > 4096)) {
    throw new Error('Enter a target size between 0.2 MB and 4096 MB.');
  }

  const probe = await probeCompressFile(filePath);
  const outExt = compressor.resolveOutputExt(probe, {
    level: resolvedLevel,
    formatMode: resolvedFormatMode,
    codec: resolvedCodec,
  });
  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-compress', id);
  fs.mkdirSync(dir, { recursive: true });
  const outFile = path.join(dir, `output.${outExt}`);

  const job = {
    child: null,
    dir,
    sender,
    cancelled: false,
    timedOut: false,
    lastPercent: null,
    timer: null,
  };
  job.timer = setTimeout(() => {
    job.timedOut = true;
    cancelCompressJob(id);
  }, CONVERT_TIMEOUT_MS);
  compressJobs.set(id, job);

  const emitProgress = (percent, phase, speed = null) => {
    if (job.cancelled) return;
    job.lastPercent = typeof percent === 'number' && Number.isFinite(percent) ? percent : null;
    send(sender, 'compress:progress', { id, percent: job.lastPercent, speed, phase });
    syncTaskbarProgress(sender);
  };

  const run = async () => {
    try {
      if (job.cancelled) return;
      const result = await compressor.compressFile({
        ffmpegPath: FFMPEG,
        probe,
        outputPath: outFile,
        outExt,
        level: resolvedLevel,
        maxDim: resolvedMaxDim,
        formatMode: resolvedFormatMode,
        codec: resolvedCodec,
        maxFps: resolvedMaxFps,
        removeAudio: resolvedRemoveAudio,
        stripMetadata: resolvedStripMetadata,
        targetSizeMb: resolvedTargetMb,
        workDir: dir,
        isCancelled: () => job.cancelled,
        onSpawn: (child) => { job.child = child; },
        onProgress: emitProgress,
      });
      job.child = null;
      if (job.cancelled) return;
      if (!fs.existsSync(outFile)) throw new Error('Compression produced no output file.');

      emitProgress(99, 'saving', null);
      const outName = compressor.compressOutputFilename(probe.baseName, outExt);
      const targetDir = getDownloadDir();
      fs.mkdirSync(targetDir, { recursive: true });
      const dest = uniquePath(targetDir, outName);
      await moveFile(outFile, dest);
      const outSize = fs.statSync(dest).size;
      saved.set(id, dest);
      savedCompressOriginals.set(id, probe.path);
      send(sender, 'compress:done', {
        id,
        name: path.basename(dest),
        size: outSize,
        originalSize: probe.size,
        outExt: outExt.toUpperCase(),
        alreadyOptimized: Boolean(result?.alreadyOptimized),
        alreadyUnderTarget: Boolean(result?.alreadyUnderTarget),
      });
    } catch (err) {
      if (job.cancelled) return;
      const msg = job.timedOut
        ? 'Compression timed out after 30 minutes.'
        : (err?.message || 'Compression failed.');
      send(sender, 'compress:failed', { id, message: msg });
    } finally {
      compressJobs.delete(id);
      clearTimeout(job.timer);
      syncTaskbarProgress(sender);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    }
  };

  setImmediate(run);
  return id;
}

const COMPRESS_FILE_FILTERS = [
  { name: 'Videos, Images & Audio', extensions: compressor.COMPRESS_EXTS },
  { name: 'Video files', extensions: compressor.COMPRESS_VIDEO_EXTS },
  { name: 'Images', extensions: compressor.COMPRESS_IMAGE_EXTS },
  { name: 'Audio files', extensions: compressor.COMPRESS_AUDIO_EXTS },
  { name: 'All files', extensions: ['*'] },
];

handleIpc('compress:choose-files', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose files to compress',
    defaultPath: getDownloadDir(),
    properties: ['openFile', 'multiSelections'],
    filters: COMPRESS_FILE_FILTERS,
  });
  if (result.canceled || !result.filePaths.length) return null;
  return probeManyCompressFiles(result.filePaths);
});

handleIpc('compress:choose-folder', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose folder to compress',
    defaultPath: getDownloadDir(),
    properties: ['openDirectory', 'multiSelections'],
  });
  if (result.canceled || !result.filePaths.length) return null;
  return probeManyCompressFiles(result.filePaths);
});

handleIpc('compress:probe-many', async (_e, filePaths) => probeManyCompressFiles(filePaths));

handleIpc('compress:start', async (e, opts = {}) => startCompressJob(e.sender, {
  filePath: String(opts.filePath ?? ''),
  level: String(opts.level ?? 'balanced').toLowerCase(),
  maxDim: Number(opts.maxDim) || 0,
  formatMode: String(opts.formatMode ?? 'same').toLowerCase(),
  codec: String(opts.codec ?? 'h264').toLowerCase(),
  maxFps: Number(opts.maxFps) || 0,
  removeAudio: Boolean(opts.removeAudio),
  stripMetadata: opts.stripMetadata !== false,
  targetSizeMb: Number(opts.targetSizeMb) || 0,
}));

handleIpc('compress:cancel', (_e, id) => cancelCompressJob(String(id || '')));

handleIpc('compress:compare-image', async (_e, { id } = {}) => {
  const key = String(id || '');
  const savedPath = saved.get(key);
  if (!savedPath || !fs.existsSync(savedPath)) throw new Error('Compressed image no longer exists.');
  const orig = savedCompressOriginals.get(key);
  if (!orig || !fs.existsSync(orig)) throw new Error('Original image no longer exists.');
  if (compressor.detectCompressFamily(orig) !== 'image' || compressor.detectCompressFamily(savedPath) !== 'image') {
    throw new Error('Visual compare is only available for images.');
  }
  const [before, after] = await Promise.all([
    compressor.buildComparePreviewDataUrl(orig, FFMPEG),
    compressor.buildComparePreviewDataUrl(savedPath, FFMPEG),
  ]);
  return {
    before: { ...before, size: fs.statSync(orig).size, name: path.basename(orig) },
    after: { ...after, size: fs.statSync(savedPath).size, name: path.basename(savedPath) },
  };
});

/* Media Trimmer (Video & Audio Trim + dB Volume / Loudness) */
async function probeTrimFile(filePath) {
  if (typeof filePath !== 'string' || !filePath.trim()) {
    throw new Error('Choose a video or audio file first.');
  }
  const resolved = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    throw new Error('Could not find that file.');
  }
  if (!stat.isFile()) throw new Error('Please select a file, not a folder.');
  if (!trimmer.isSupportedTrimFile(resolved)) {
    throw new Error('Please choose a supported video or audio file.');
  }
  const info = await probeMediaWithFfmpeg(resolved, stat.size);
  if (!info.duration || info.duration <= 0) {
    throw new Error('Could not read the duration of that media file.');
  }
  return {
    ...info,
    previewFileUrl: pathToFileURL(resolved).href,
  };
}

function cancelTrimJob(id) {
  const job = trimJobs.get(id);
  if (!job) return;
  job.cancelled = true;
  if (job.child) killTree(job.child);
  syncTaskbarProgress(job.sender);
}

async function startTrimJob(sender, opts = {}) {
  if (activeJobCount() >= MAX_JOBS) {
    throw new Error('Maximum concurrent jobs are already running.');
  }
  const probe = await probeTrimFile(opts.filePath);
  const mode = trimmer.isValidTrimMode(opts.mode) ? opts.mode : 'fast';
  const outputFormat = trimmer.isValidOutputFormat(opts.outputFormat) ? opts.outputFormat : 'same';
  const outExt = trimmer.resolveTrimOutputExt(probe, outputFormat);
  const startSec = Math.max(0, Number(opts.startSec) || 0);
  const endSec = Math.min(probe.duration, Number(opts.endSec) || probe.duration);
  if (endSec - startSec < 0.1) {
    throw new Error('End time must be at least 0.1 seconds after start time.');
  }

  const volumeDb = trimmer.clampVolumeDb(opts.volumeDb);
  const mute = Boolean(opts.mute);
  const normalize = Boolean(opts.normalize);
  const fadeInSec = trimmer.clampFadeSec(opts.fadeInSec);
  const fadeOutSec = trimmer.clampFadeSec(opts.fadeOutSec);

  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-trim', id);
  fs.mkdirSync(dir, { recursive: true });
  const outFile = path.join(dir, `output.${outExt}`);

  const job = { child: null, dir, sender, cancelled: false, timedOut: false, lastPercent: null, timer: null };
  job.timer = setTimeout(() => {
    job.timedOut = true;
    cancelTrimJob(id);
  }, CONVERT_TIMEOUT_MS);
  trimJobs.set(id, job);

  const emitProgress = (percent, phase, speed = null) => {
    if (job.cancelled) return;
    job.lastPercent = typeof percent === 'number' && Number.isFinite(percent) ? percent : null;
    send(sender, 'trim:progress', { id, percent: job.lastPercent, speed, phase });
    syncTaskbarProgress(sender);
  };

  const run = async () => {
    try {
      if (job.cancelled) return;
      const res = await trimmer.trimMedia({
        ffmpegPath: FFMPEG,
        probe,
        outputPath: outFile,
        outExt,
        startSec,
        endSec,
        mode,
        volumeDb,
        mute,
        normalize,
        fadeInSec,
        fadeOutSec,
        onSpawn: (child) => { job.child = child; },
        onProgress: emitProgress,
      });
      job.child = null;
      if (job.cancelled) return;

      emitProgress(99, 'saving', null);
      const outName = trimmer.trimOutputFilename(probe.baseName, outExt);
      const targetDir = getDownloadDir();
      fs.mkdirSync(targetDir, { recursive: true });
      const dest = uniquePath(targetDir, outName);
      await moveFile(outFile, dest);
      const outSize = fs.statSync(dest).size;
      saved.set(id, dest);
      send(sender, 'trim:done', {
        id,
        name: path.basename(dest),
        size: outSize,
        outExt: outExt.toUpperCase(),
        duration: res.clipDuration,
      });
    } catch (err) {
      if (job.cancelled) return;
      const msg = job.timedOut ? 'Trimming timed out after 30 minutes.' : (err?.message || 'Trimming failed.');
      send(sender, 'trim:failed', { id, message: msg });
    } finally {
      trimJobs.delete(id);
      clearTimeout(job.timer);
      syncTaskbarProgress(sender);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    }
  };

  setImmediate(run);
  return id;
}

const TRIM_FILE_FILTERS = [
  { name: 'Video & Audio files', extensions: trimmer.TRIMMER_EXTS },
  { name: 'Video files', extensions: converter.INPUT_VIDEO_EXTS },
  { name: 'Audio files', extensions: converter.INPUT_AUDIO_EXTS },
  { name: 'All files', extensions: ['*'] },
];

handleIpc('trim:choose-file', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose a video or audio file to trim',
    defaultPath: getDownloadDir(),
    properties: ['openFile'],
    filters: TRIM_FILE_FILTERS,
  });
  if (result.canceled || !result.filePaths.length) return null;
  return probeTrimFile(result.filePaths[0]);
});

handleIpc('trim:probe', async (_e, filePath) => probeTrimFile(filePath));
handleIpc('trim:waveform', async (_e, { filePath, duration = 0 } = {}) => {
  if (typeof filePath !== 'string' || !filePath.trim()) return null;
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) return null;
  let spawned = null;
  try {
    return await trimmer.extractWaveformAndLoudness(FFMPEG, resolved, Number(duration) || 0, 160, {
      onSpawn: (child) => {
        spawned = child;
        activeProbeChildren.add(child);
      },
    });
  } finally {
    if (spawned) activeProbeChildren.delete(spawned);
  }
});
handleIpc('trim:start', async (e, opts = {}) => startTrimJob(e.sender, opts));
handleIpc('trim:cancel', (_e, id) => cancelTrimJob(String(id || '')));

/* PDF Toolkit (Merge, Split, Rotate/Remove, Images -> PDF) */
function uniqueDirPath(parentDir, baseName) {
  let candidate = path.join(parentDir, baseName);
  for (let n = 1; fs.existsSync(candidate); n++) {
    candidate = path.join(parentDir, `${baseName} (${n})`);
  }
  return candidate;
}

async function probePdfToolkitFiles(filePaths, mode = 'merge') {
  const items = [];
  const skipped = [];
  const validPaths = (Array.isArray(filePaths) ? filePaths : [])
    .filter((p) => typeof p === 'string' && p.trim())
    .map((p) => path.resolve(p));

  if (mode === 'images-to-pdf') {
    const allowed = new Set(pdfTools.PDF_IMAGE_EXTS);
    const imgPaths = [];
    for (const p of validPaths) {
      let stat;
      try { stat = fs.statSync(p); } catch { continue; }
      if (!stat.isFile()) continue;
      const ext = path.extname(p).replace(/^\./, '').toLowerCase();
      if (!allowed.has(ext)) {
        skipped.push({ name: path.basename(p), reason: 'Only image files are supported here.' });
        continue;
      }
      imgPaths.push({ path: p, size: stat.size });
    }
    if (imgPaths.length) {
      await withCanvasWindow(async (win) => {
        for (const entry of imgPaths) {
          try {
            items.push(await imageConverter.probeImage(entry.path, entry.size, FFMPEG, win));
          } catch (err) {
            skipped.push({ name: path.basename(entry.path), reason: err?.message || 'Unsupported image.' });
          }
        }
      });
    }
    return { items, skipped };
  }

  for (const p of validPaths) {
    try {
      items.push(await pdfTools.probePdfFile(p));
    } catch (err) {
      skipped.push({ name: path.basename(p), reason: err?.message || 'Not a valid PDF file.' });
    }
  }
  return { items, skipped };
}

handleIpc('pdf:choose-files', async (e, { mode = 'merge' } = {}) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const isImages = mode === 'images-to-pdf';
  const multi = mode === 'merge' || isImages;
  const result = await dialog.showOpenDialog(win, {
    title: isImages ? 'Choose images for PDF' : (multi ? 'Choose PDF files' : 'Choose a PDF file'),
    defaultPath: getDownloadDir(),
    properties: multi ? ['openFile', 'multiSelections'] : ['openFile'],
    filters: isImages
      ? [{ name: 'Images', extensions: pdfTools.PDF_IMAGE_EXTS }, { name: 'All files', extensions: ['*'] }]
      : [{ name: 'PDF documents', extensions: ['pdf'] }, { name: 'All files', extensions: ['*'] }],
  });
  if (result.canceled || !result.filePaths.length) return null;
  return probePdfToolkitFiles(result.filePaths, mode);
});

handleIpc('pdf:probe-files', async (_e, { filePaths = [], mode = 'merge' } = {}) => (
  probePdfToolkitFiles(filePaths, mode)
));

function cancelPdfJob(id) {
  const job = pdfJobs.get(id);
  if (!job) return;
  job.cancelled = true;
  if (job.child) killTree(job.child);
  syncTaskbarProgress(job.sender);
}

handleIpc('pdf:run', async (e, opts = {}) => {
  if (activeJobCount() >= MAX_JOBS) {
    throw new Error('Maximum concurrent jobs are already running.');
  }
  const sender = e.sender;
  const op = String(opts.op || 'merge');
  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-pdf', id);
  fs.mkdirSync(dir, { recursive: true });

  const job = { child: null, dir, sender, cancelled: false, timedOut: false, lastPercent: null, timer: null };
  job.timer = setTimeout(() => {
    job.timedOut = true;
    cancelPdfJob(id);
  }, CONVERT_TIMEOUT_MS);
  pdfJobs.set(id, job);

  const emitProgress = (percent, phase) => {
    if (job.cancelled) return;
    job.lastPercent = typeof percent === 'number' && Number.isFinite(percent) ? percent : null;
    send(sender, 'pdf:progress', { id, percent: job.lastPercent, phase });
    syncTaskbarProgress(sender);
  };

  const run = async () => {
    try {
      if (job.cancelled) return;
      const targetDir = getDownloadDir();
      fs.mkdirSync(targetDir, { recursive: true });

      if (op === 'merge') {
        const list = (Array.isArray(opts.filePaths) ? opts.filePaths : []).map((p) => path.resolve(String(p)));
        const firstBase = list[0] ? path.basename(list[0], path.extname(list[0])) : 'merged';
        const customBase = String(opts.outputName || '').trim().replace(/\.pdf$/i, '');
        const outBase = customBase ? ytdlp.sanitizeFilename(customBase) : `${ytdlp.sanitizeFilename(firstBase)}_merged`;
        const tmpOut = path.join(dir, 'merged.pdf');
        const res = await pdfTools.mergePdfs({ filePaths: list, outputPath: tmpOut, onProgress: emitProgress });
        if (job.cancelled) return;
        emitProgress(99, 'saving');
        const dest = uniquePath(targetDir, `${outBase}.pdf`);
        await moveFile(tmpOut, dest);
        saved.set(id, dest);
        send(sender, 'pdf:done', { id, name: path.basename(dest), size: fs.statSync(dest).size, count: 1, pageCount: res.pageCount });
        return;
      }

      if (op === 'split') {
        const srcPath = path.resolve(String(opts.filePath || ''));
        const baseName = path.basename(srcPath, path.extname(srcPath));
        const res = await pdfTools.splitPdf({
          filePath: srcPath,
          mode: opts.splitMode === 'every-n' ? 'every-n' : 'extract',
          ranges: String(opts.ranges || ''),
          pagesPerFile: Number(opts.pagesPerFile) || 1,
          outDir: dir,
          baseName,
          onProgress: emitProgress,
        });
        if (job.cancelled) return;
        emitProgress(99, 'saving');
        if (res.files.length === 1) {
          const dest = uniquePath(targetDir, path.basename(res.files[0]));
          await moveFile(res.files[0], dest);
          saved.set(id, dest);
          send(sender, 'pdf:done', { id, name: path.basename(dest), size: fs.statSync(dest).size, count: 1, pageCount: res.pageCount });
        } else {
          const outFolder = uniqueDirPath(targetDir, `${ytdlp.sanitizeFilename(baseName)}_split`);
          fs.mkdirSync(outFolder, { recursive: true });
          const destFiles = [];
          let totalBytes = 0;
          for (const f of res.files) {
            const dest = path.join(outFolder, path.basename(f));
            await moveFile(f, dest);
            totalBytes += fs.statSync(dest).size;
            destFiles.push(dest);
          }
          saved.set(id, destFiles[0]);
          savedAll.set(id, destFiles);
          send(sender, 'pdf:done', {
            id,
            name: `${destFiles.length} PDFs in ${path.basename(outFolder)}/`,
            size: totalBytes,
            count: destFiles.length,
            pageCount: res.pageCount,
          });
        }
        return;
      }

      if (op === 'organize') {
        const srcPath = path.resolve(String(opts.filePath || ''));
        const baseName = path.basename(srcPath, path.extname(srcPath));
        const customBase = String(opts.outputName || '').trim().replace(/\.pdf$/i, '');
        const outBase = customBase ? ytdlp.sanitizeFilename(customBase) : `${ytdlp.sanitizeFilename(baseName)}_edited`;
        const tmpOut = path.join(dir, 'edited.pdf');
        const res = await pdfTools.organizePdf({
          filePath: srcPath,
          outputPath: tmpOut,
          rotateDeg: Number(opts.rotateDeg) || 0,
          rotateRanges: String(opts.rotateRanges || ''),
          removeRanges: String(opts.removeRanges || ''),
          pageRotations: opts.pageRotations && typeof opts.pageRotations === 'object' ? opts.pageRotations : null,
          onProgress: emitProgress,
        });
        if (job.cancelled) return;
        emitProgress(99, 'saving');
        const dest = uniquePath(targetDir, `${outBase}.pdf`);
        await moveFile(tmpOut, dest);
        saved.set(id, dest);
        send(sender, 'pdf:done', { id, name: path.basename(dest), size: fs.statSync(dest).size, count: 1, pageCount: res.pageCount });
        return;
      }

      if (op === 'images-to-pdf') {
        const list = (Array.isArray(opts.filePaths) ? opts.filePaths : []).map((p) => path.resolve(String(p)));
        const firstBase = list[0] ? path.basename(list[0], path.extname(list[0])) : 'images';
        const customBase = String(opts.outputName || '').trim().replace(/\.pdf$/i, '');
        const outBase = customBase ? ytdlp.sanitizeFilename(customBase) : `${ytdlp.sanitizeFilename(firstBase)}_images`;
        const tmpOut = path.join(dir, 'images.pdf');
        const res = await pdfTools.imagesToPdf({
          filePaths: list,
          outputPath: tmpOut,
          pageSize: String(opts.pageSize || 'a4'),
          margin: String(opts.margin || 'small'),
          ffmpegPath: FFMPEG,
          onProgress: emitProgress,
        });
        if (job.cancelled) return;
        emitProgress(99, 'saving');
        const dest = uniquePath(targetDir, `${outBase}.pdf`);
        await moveFile(tmpOut, dest);
        saved.set(id, dest);
        send(sender, 'pdf:done', { id, name: path.basename(dest), size: fs.statSync(dest).size, count: 1, pageCount: res.pageCount });
        return;
      }

      throw new Error('Unsupported PDF operation.');
    } catch (err) {
      if (job.cancelled && !job.timedOut) return;
      const msg = job.timedOut
        ? 'PDF processing timed out after 30 minutes.'
        : (err?.message || 'PDF processing failed.');
      send(sender, 'pdf:failed', { id, message: msg });
    } finally {
      pdfJobs.delete(id);
      clearTimeout(job.timer);
      syncTaskbarProgress(sender);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    }
  };

  setImmediate(run);
  return id;
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    cleanupOrphanTempDirs();
    session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
      callback(false);
    });
    createWindow();
  });
}

app.on('window-all-closed', () => app.quit());

app.on('before-quit', () => {
  for (const id of [...jobs.keys()]) cancelJob(id);
  for (const id of [...convertJobs.keys()]) cancelConvertJob(id);
  for (const id of [...compressJobs.keys()]) cancelCompressJob(id);
  for (const id of [...trimJobs.keys()]) cancelTrimJob(id);
  for (const id of [...pdfJobs.keys()]) cancelPdfJob(id);
  for (const child of [...activeResolveChildren]) killTree(child);
  activeResolveChildren.clear();
  for (const child of [...activeProbeChildren]) killTree(child);
  activeProbeChildren.clear();
  cleanupOrphanTempDirs();
});
