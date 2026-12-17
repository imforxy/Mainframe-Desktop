const { app, BrowserWindow, dialog, ipcMain, shell, clipboard, nativeTheme } = require('electron');
const { spawn, spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { validateUrl, assertPublicHost } = require('./url');
const ytdlp = require('./ytdlp');
const social = require('./social');
const socialBrowser = require('./social-browser');
const converter = require('./converter');
const imageConverter = require('./converters/image');
const documentConverter = require('./converters/document');
const dataConverter = require('./converters/data');

const binDir = app.isPackaged
  ? path.join(process.resourcesPath, 'bin')
  : path.join(__dirname, '..', 'resources', 'bin');
const YTDLP = path.join(binDir, 'yt-dlp.exe');
const FFMPEG = path.join(binDir, 'ffmpeg.exe');
const MAX_JOBS = 3;
const MAX_STREAM_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB cap (matches yt-dlp --max-filesize 2G)
const JOB_TIMEOUT_MS = 15 * 60 * 1000;
const CONVERT_TIMEOUT_MS = 30 * 60 * 1000;
const RESOLVE_TIMEOUT_MS = 60 * 1000;
const PROBE_TIMEOUT_MS = 15 * 1000;
const ALLOWED_EXTERNAL_URLS = new Set(['https://github.com/imforxy']);

const jobs = new Map(); // id -> { child, abortController, dir, sender, kind, title, quality, stderr, cancelled, timedOut, timer }
const convertJobs = new Map(); // id -> { child, dir, sender, outFile, baseName, format, stderr, cancelled, timedOut, timer }
const saved = new Map(); // id -> absolute path of the saved file
const savedAll = new Map(); // id -> array of absolute paths for multi-file downloads
const resolvedCache = new Map(); // resolveId -> cached resolution payload (including _internal)
const MAX_RESOLVED_CACHE = 40;
let mainWindow = null;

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
    if (data && typeof data.downloadDir === 'string' && fs.existsSync(data.downloadDir)) {
      return data.downloadDir;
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
  if (!child.pid) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
  } else {
    child.kill('SIGKILL');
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
    const child = spawn(FFMPEG, ['-hide_banner', '-i', resolved], { windowsHide: true });
    child.stderr.setEncoding('utf8');
    let err = '';
    let settled = false;
    const done = (fn) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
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

async function probeLocalFile(filePath) {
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
  if (family === 'image') return imageConverter.probeImage(resolved, stat.size, FFMPEG);
  if (family === 'document') return documentConverter.probeDocument(resolved, stat.size);
  if (family === 'data') return dataConverter.probeData(resolved, stat.size);
  return probeMediaWithFfmpeg(resolved, stat.size);
}

async function probeManyFiles(filePaths) {
  const uniquePaths = [];
  const seen = new Set();
  for (const p of Array.isArray(filePaths) ? filePaths : []) {
    if (typeof p !== 'string' || !p.trim()) continue;
    const resolved = path.resolve(p);
    if (!seen.has(resolved)) {
      seen.add(resolved);
      uniquePaths.push(resolved);
    }
  }
  const items = [];
  const skipped = [];
  const chunkSize = 3;
  for (let i = 0; i < uniquePaths.length; i += chunkSize) {
    const chunk = uniquePaths.slice(i, i + chunkSize);
    const results = await Promise.allSettled(chunk.map((p) => probeLocalFile(p)));
    results.forEach((res, idx) => {
      if (res.status === 'fulfilled') items.push(res.value);
      else skipped.push({ path: chunk[idx], name: path.basename(chunk[idx]), reason: res.reason?.message || 'Unsupported file' });
    });
  }
  return { items, skipped };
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

function syncConvertTaskbar(sender) {
  const senderJobs = [...convertJobs.values()].filter((j) => j.sender === sender && !j.cancelled);
  if (!senderJobs.length) {
    clearTaskbarProgress(sender);
    return;
  }
  const allDeterminate = senderJobs.every((j) => typeof j.lastPercent === 'number');
  if (allDeterminate) {
    const avg = senderJobs.reduce((sum, j) => sum + j.lastPercent, 0) / senderJobs.length;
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
  syncConvertTaskbar(job.sender);
}

async function finishConvertJob(id, code, errorMsg = '') {
  const job = convertJobs.get(id);
  if (!job) return;
  convertJobs.delete(id);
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
    if (typeof savingPct === 'number') job.lastPercent = savingPct;
    send(job.sender, 'convert:progress', { id, percent: savingPct, speed: null, phase: 'saving' });
    setTaskbarProgress(job.sender, savingPct);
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
    syncConvertTaskbar(job.sender);
    try {
      fs.rmSync(job.dir, { recursive: true, force: true });
    } catch {}
  }
}

async function startConvertJob(sender, { filePath, category, format, quality, maxSize }) {
  if (jobs.size + convertJobs.size >= MAX_JOBS) throw new Error('Three jobs are already running.');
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
    syncConvertTaskbar(sender);
  };

  // Non-FFmpeg families (image, document, data) run asynchronously in main/sandboxed Chromium
  if (resolvedCategory === 'image' || resolvedCategory === 'document' || resolvedCategory === 'data') {
    const run = async () => {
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
          });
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
        await finishConvertJob(id, 1, err?.message || 'Conversion failed.');
      }
    };
    setImmediate(run);
    return id;
  }

  // Video & Audio via bundled FFmpeg (start on next tick so renderer stores job id before first event)
  const args = converter.buildFfmpegArgs(probe.path, outFile, format, resolvedQuality, probe);
  setImmediate(() => {
    if (job.cancelled) return;
    syncConvertTaskbar(sender);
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
    const child = spawn(YTDLP, ['--dump-single-json', '--no-playlist', '--no-warnings', '--socket-timeout', '20', '--', url], { windowsHide: true });
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    let out = '';
    let err = '';
    const timer = setTimeout(() => {
      killTree(child);
      reject(new Error('Reading the link took too long.'));
    }, RESOLVE_TIMEOUT_MS);
    child.stdout.on('data', (chunk) => { out += chunk; });
    child.stderr.on('data', (chunk) => { err += chunk; });
    child.on('error', (e) => reject(new Error(spawnError(e))));
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) return reject(new Error(ytdlp.errorFromStderr(err) || 'Could not read that link.'));
      try {
        resolve(JSON.parse(out));
      } catch {
        reject(new Error('Could not read that link.'));
      }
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
}

async function moveFile(src, dest) {
  try {
    await fs.promises.rename(src, dest);
  } catch (err) {
    if (err.code !== 'EXDEV') throw err;
    await fs.promises.copyFile(src, dest);
  }
}

async function streamUrlToFile(mediaUrl, destPath, { headers = {}, signal, onProgress } = {}) {
  let current = mediaUrl;
  let response = null;
  for (let hop = 0; hop <= 6; hop++) {
    const u = validateUrl(current);
    await assertPublicHost(u.hostname);
    const res = await fetch(u.href, {
      redirect: 'manual',
      signal,
      headers: {
        'User-Agent': socialBrowser.CHROME_UA,
        'Accept-Language': 'en-US,en;q=0.9',
        ...headers,
      },
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) {
        response = res;
        break;
      }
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
    const args = ['-hide_banner', '-y', '-i', inputPath, '-vn', '-c:a', 'libmp3lame', '-b:a', `${bitrate}k`, outputPath];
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
  if (jobs.size >= MAX_JOBS) throw new Error('Three downloads are already running.');
  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-jobs', id);
  fs.mkdirSync(dir, { recursive: true });

  const abortController = new AbortController();
  const job = {
    child: null,
    abortController,
    dir,
    sender,
    kind,
    title,
    quality,
    stderr: '',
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
      const videoUrls = cached._internal?.videoUrls || {};
      const headers = cached._internal?.headers || {};
      const mediaUrl = (kind === 'video' ? videoUrls[quality] : null)
        || videoUrls[cached.defaultQuality]
        || Object.values(videoUrls)[0];
      if (!mediaUrl) throw new Error('Could not find a downloadable video stream.');

      const tmpVideo = path.join(dir, 'source.mp4');
      await streamUrlToFile(mediaUrl, tmpVideo, {
        headers,
        signal: abortController.signal,
        onProgress: ({ loaded, total, speed }) => {
          if (job.cancelled) return;
          const pct = total > 0 ? (loaded / total) * (kind === 'audio' ? 82 : 95) : 35;
          const phase = kind === 'audio' ? 'downloading-audio' : 'downloading-video';
          send(sender, 'job:progress', { id, percent: Math.min(95, pct), speed, phase });
          BrowserWindow.fromWebContents(sender)?.setProgressBar(Math.min(0.95, pct / 100));
        },
      });

      if (job.cancelled) return;

      let finalTemp = tmpVideo;
      let ext = '.mp4';
      if (kind === 'audio') {
        send(sender, 'job:progress', { id, percent: 88, speed: null, phase: 'converting' });
        BrowserWindow.fromWebContents(sender)?.setProgressBar(0.88);
        const mp3Path = path.join(dir, 'output.mp3');
        await transcodeToMp3(tmpVideo, mp3Path, quality, job);
        finalTemp = mp3Path;
        ext = '.mp3';
      }

      if (job.cancelled) return;
      send(sender, 'job:progress', { id, percent: 99, speed: null, phase: 'saving' });
      BrowserWindow.fromWebContents(sender)?.setProgressBar(0.99);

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
      BrowserWindow.fromWebContents(sender)?.setProgressBar(-1);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    }
  };

  setImmediate(run);
  return id;
}

function startDirectMediaJob(sender, { cached, title, imageFormat = 'original', selectedIndices = null }) {
  if (jobs.size >= MAX_JOBS) throw new Error('Three downloads are already running.');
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
    abortController,
    dir,
    sender,
    kind: chosen.length > 1 ? 'gallery' : (chosen[0].type === 'video' ? 'video' : 'image'),
    title,
    quality: imageFormat,
    stderr: '',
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
        send(sender, 'job:progress', { id, percent, speed, phase, completed: completedCount, total: totalItems });
        BrowserWindow.fromWebContents(sender)?.setProgressBar(percent / 100);
      };

      const savedPaths = new Array(totalItems);
      const concurrency = Math.min(3, totalItems);
      let cursor = 0;

      const worker = async () => {
        while (cursor < totalItems) {
          if (job.cancelled) return;
          const idx = cursor++;
          const item = chosen[idx];
          const rawExt = item.ext || (item.type === 'video' ? 'mp4' : 'jpg');
          const rawPath = path.join(dir, `item_${idx}.${rawExt}`);

          const dl = await streamUrlToFile(item.url, rawPath, {
            headers,
            signal: abortController.signal,
            onProgress: ({ loaded, total, speed }) => {
              itemFractions[idx] = total > 0 ? Math.min(0.95, loaded / total) : 0.45;
              emitOverall(speed, item.type === 'video' ? 'downloading-video' : 'downloading-image');
            },
          });

          if (job.cancelled) return;

          let finalTemp = rawPath;
          let finalExt = dl.contentType
            ? social.extFromContentType(dl.contentType, rawExt)
            : rawExt;
          if (!/^[a-z0-9]{2,5}$/i.test(finalExt)) {
            finalExt = item.type === 'video' ? 'mp4' : 'jpg';
          }

          // Optional local image format conversion using bundled imageConverter
          if (item.type === 'image' && imageFormat !== 'original' && imageFormat !== finalExt) {
            emitOverall(null, 'converting-image');
            const convertedPath = path.join(dir, `item_${idx}_conv.${imageFormat}`);
            await imageConverter.convertImage({
              inputPath: rawPath,
              outputPath: convertedPath,
              format: imageFormat,
              quality: 'high',
              maxSize: 0,
              ffmpegPath: FFMPEG,
            });
            finalTemp = convertedPath;
            finalExt = imageFormat;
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
      BrowserWindow.fromWebContents(sender)?.setProgressBar(-1);
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
    }
  };

  setImmediate(run);
  return id;
}

async function finishJob(id, code) {
  const job = jobs.get(id);
  jobs.delete(id);
  clearTimeout(job.timer);
  try {
    if (job.cancelled) return;
    if (job.timedOut) return send(job.sender, 'job:failed', { id, message: 'Timed out after 15 minutes.' });
    const ext = job.kind === 'video' ? '.mp4' : '.mp3';
    const file = fs.readdirSync(job.dir).find((f) => f.endsWith(ext));
    if (code !== 0 || !file) {
      return send(job.sender, 'job:failed', { id, message: ytdlp.errorFromStderr(job.stderr) || 'Download failed.' });
    }
    send(job.sender, 'job:progress', { id, percent: 99, speed: null, phase: 'saving' });
    BrowserWindow.fromWebContents(job.sender)?.setProgressBar(0.99);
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
    BrowserWindow.fromWebContents(job.sender)?.setProgressBar(-1);
    // Windows can hold files open briefly after a kill; a leftover temp folder is harmless.
    try {
      fs.rmSync(job.dir, { recursive: true, force: true });
    } catch {}
  }
}

function startJob(sender, { url, kind, quality, title }) {
  if (jobs.size >= MAX_JOBS) throw new Error('Three downloads are already running.');
  const id = crypto.randomUUID();
  const dir = path.join(os.tmpdir(), 'mainframe-jobs', id);
  fs.mkdirSync(dir, { recursive: true });

  const number = parseInt(quality, 10);
  const format = kind === 'video' ? ytdlp.videoArgs(number) : ytdlp.audioArgs(number);
  const args = [...format, ...ytdlp.commonArgs(FFMPEG), '-o', path.join(dir, '%(id)s.%(ext)s'), '--', url];

  const child = spawn(YTDLP, args, { windowsHide: true });
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  const job = { child, dir, sender, kind, title, quality, stderr: '', cancelled: false, timedOut: false, timer: null };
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
      send(sender, 'job:progress', { id, ...progress });
      BrowserWindow.fromWebContents(sender)?.setProgressBar(progress.percent / 100);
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
    width: 1040,
    height: 740,
    minWidth: 720,
    minHeight: 560,
    title: 'Mainframe',
    icon: path.join(__dirname, 'renderer', 'assets', 'icon.png'),
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0c0d11' : '#f2f3f7',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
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
    if (ALLOWED_EXTERNAL_URLS.has(url)) {
      e.preventDefault();
      shell.openExternal(url);
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

ipcMain.handle('clipboard:read', () => clipboard.readText());

ipcMain.handle('settings:get-dir', () => getDownloadDir());

ipcMain.handle('settings:choose-dir', async (e) => {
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

ipcMain.handle('settings:open-dir', () => shell.openPath(getDownloadDir()));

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
    } else if (socialResult) {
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
      if (igPhotos) {
        cacheResolved(igPhotos);
        return stripInternal(igPhotos);
      }
    }
    throw ytErr;
  }
}

ipcMain.handle('resolve', async (_e, raw) => resolveAnyUrl(raw));

ipcMain.handle('job:start', async (e, opts = {}) => {
  const { url, resolveId, kind, quality, title, imageFormat, selectedIndices } = opts;
  const href = validateUrl(url).href;
  await assertPublicHost(new URL(href).hostname);

  let cached = resolveId ? resolvedCache.get(resolveId) : null;
  if (!cached && (kind === 'image' || kind === 'gallery')) {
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

ipcMain.handle('job:cancel', (_e, id) => cancelJob(id));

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
      'powershell.exe',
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

ipcMain.handle('job:open-file', (_e, id) => {
  const file = saved.get(id);
  if (file) shell.openPath(file);
});

ipcMain.handle('job:open-folder', (_e, id) => {
  const file = saved.get(id);
  if (file) shell.showItemInFolder(file);
});

ipcMain.handle('job:copy-file', (_e, id) => {
  const files = savedAll.get(id) || (saved.has(id) ? [saved.get(id)] : []);
  return copyFilesToClipboard(files);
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

ipcMain.handle('convert:choose-file', async (e) => {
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

ipcMain.handle('convert:choose-files', async (e) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose files to convert',
    defaultPath: getDownloadDir(),
    properties: ['openFile', 'multiSelections'],
    filters: CONVERTER_FILE_FILTERS,
  });
  if (result.canceled || !result.filePaths.length) return null;
  return probeManyFiles(result.filePaths);
});

ipcMain.handle('convert:probe', async (_e, filePath) => probeLocalFile(filePath));
ipcMain.handle('convert:probe-many', async (_e, filePaths) => probeManyFiles(filePaths));

ipcMain.handle('convert:start', async (e, opts = {}) => {
  const { filePath, category, format, quality, maxSize } = opts;
  return startConvertJob(e.sender, {
    filePath: String(filePath ?? ''),
    category: category ? String(category).toLowerCase() : '',
    format: String(format ?? '').toLowerCase(),
    quality: quality != null ? String(quality) : '',
    maxSize: maxSize != null ? Number(maxSize) || 0 : 0,
  });
});

ipcMain.handle('convert:cancel', (_e, id) => cancelConvertJob(id));

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(createWindow);
}

app.on('window-all-closed', () => app.quit());

app.on('before-quit', () => {
  for (const id of [...jobs.keys()]) cancelJob(id);
  for (const id of [...convertJobs.keys()]) cancelConvertJob(id);
});
