const { app, BrowserWindow, dialog, ipcMain, shell, clipboard, nativeTheme } = require('electron');
const { spawn, spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { validateUrl, assertPublicHost } = require('./url');
const ytdlp = require('./ytdlp');

const binDir = app.isPackaged
  ? path.join(process.resourcesPath, 'bin')
  : path.join(__dirname, '..', 'resources', 'bin');
const YTDLP = path.join(binDir, 'yt-dlp.exe');
const FFMPEG = path.join(binDir, 'ffmpeg.exe');
const MAX_JOBS = 3;
const JOB_TIMEOUT_MS = 15 * 60 * 1000;
const RESOLVE_TIMEOUT_MS = 60 * 1000;
const ALLOWED_EXTERNAL_URLS = new Set(['https://github.com/imforxy']);

const jobs = new Map(); // id -> { child, dir, sender, kind, title, quality, stderr, cancelled, timedOut, timer }
const saved = new Map(); // id -> absolute path of the saved file
let mainWindow = null;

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

function spawnError(e) {
  return e.code === 'ENOENT' ? 'yt-dlp is missing. Run npm run fetch-binaries.' : e.message;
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
  killTree(job.child);
}

async function moveFile(src, dest) {
  try {
    await fs.promises.rename(src, dest);
  } catch (err) {
    if (err.code !== 'EXDEV') throw err;
    await fs.promises.copyFile(src, dest);
  }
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

ipcMain.handle('resolve', async (_e, raw) => {
  const url = validateUrl(raw);
  await assertPublicHost(url.hostname);
  const info = await resolveInfo(url.href);
  return { url: url.href, ...ytdlp.summarize(info) };
});

ipcMain.handle('job:start', async (e, opts = {}) => {
  const { url, kind, quality, title } = opts;
  const href = validateUrl(url).href;
  await assertPublicHost(new URL(href).hostname);
  const allowed = kind === 'video'
    ? ytdlp.VIDEO_TIERS.map((h) => `${h}p`)
    : ytdlp.AUDIO_BITRATES.map(String);
  if (!allowed.includes(String(quality))) throw new Error('Unsupported quality.');
  return startJob(e.sender, { url: href, kind, quality: String(quality), title: String(title ?? '') });
});

ipcMain.handle('job:cancel', (_e, id) => cancelJob(id));

ipcMain.handle('job:open-file', (_e, id) => {
  const file = saved.get(id);
  if (file) shell.openPath(file);
});

ipcMain.handle('job:open-folder', (_e, id) => {
  const file = saved.get(id);
  if (file) shell.showItemInFolder(file);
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

  app.whenReady().then(createWindow);
}

app.on('window-all-closed', () => app.quit());

app.on('before-quit', () => {
  for (const id of [...jobs.keys()]) cancelJob(id);
});
