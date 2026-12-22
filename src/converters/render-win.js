const { BrowserWindow, session } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');

const SANDBOX_PARTITION = 'mainframe-converter-sandbox';
const STRICT_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:;";
const DEFAULT_PDF_TIMEOUT_MS = 120_000;
const DEFAULT_CANVAS_TIMEOUT_MS = 300_000;

let sessionConfigured = false;
const allowedFileUrls = new Set();

function canonicalizeLocalFileUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'file:') return null;
    // Reject UNC/SMB hosts (e.g. file://attacker/share/...) and query/hash variations
    if (u.hostname !== '' || u.search !== '' || u.hash !== '') return null;
    if (u.pathname.startsWith('//')) return null;
    const normalizedPath = process.platform === 'win32' ? u.pathname.toLowerCase() : u.pathname;
    return `file://${normalizedPath}`;
  } catch {
    return null;
  }
}

function injectStrictCsp(html) {
  const source = String(html || '');
  const metaTag = `<meta http-equiv="Content-Security-Policy" content="${STRICT_CSP}">`;
  if (/<head\b[^>]*>/i.test(source)) {
    return source.replace(/<head\b[^>]*>/i, (m) => `${m}\n  ${metaTag}`);
  }
  if (/<html\b[^>]*>/i.test(source)) {
    return source.replace(/<html\b[^>]*>/i, (m) => `${m}\n<head>${metaTag}</head>`);
  }
  return `${metaTag}\n${source}`;
}

function getConverterSession() {
  const ses = session.fromPartition(SANDBOX_PARTITION);
  if (!sessionConfigured) {
    sessionConfigured = true;
    ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    if (typeof ses.setPermissionCheckHandler === 'function') {
      ses.setPermissionCheckHandler(() => false);
    }
    ses.webRequest.onBeforeRequest((details, callback) => {
      const url = details.url || '';
      let allowed = false;
      if (url === 'about:blank' || url.startsWith('data:image/')) {
        allowed = true;
      } else if (url.startsWith('file://')) {
        const canon = canonicalizeLocalFileUrl(url);
        allowed = Boolean(canon && allowedFileUrls.has(canon));
      }
      callback({ cancel: !allowed });
    });
  }
  return ses;
}

function createSandboxedWindow({ allowJs = false, width = 960, height = 720 } = {}) {
  const win = new BrowserWindow({
    width,
    height,
    show: false,
    backgroundColor: '#ffffff',
    webPreferences: {
      session: getConverterSession(),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      javascript: allowJs,
      webSecurity: true,
      allowRunningInsecureContent: false,
      plugins: false,
      backgroundThrottling: false,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => { e.preventDefault(); });
  win.webContents.on('will-redirect', (e) => { e.preventDefault(); });
  return win;
}

async function runWithTimeout(win, timeoutMs, message, task) {
  const limit = Number(timeoutMs) > 0 ? Number(timeoutMs) : DEFAULT_PDF_TIMEOUT_MS;
  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      if (!win.isDestroyed()) win.destroy();
      reject(new Error(message));
    }, limit);
  });
  try {
    return await Promise.race([Promise.resolve().then(task), timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function htmlToPdfBuffer(html, {
  pageSize = 'A4',
  landscape = false,
  margins = 'default',
  timeoutMs = DEFAULT_PDF_TIMEOUT_MS,
} = {}) {
  const tmpHtml = path.join(os.tmpdir(), `mainframe-pdf-${crypto.randomUUID()}.html`);
  const fileUrl = pathToFileURL(tmpHtml).href;
  const canonUrl = canonicalizeLocalFileUrl(fileUrl);
  fs.writeFileSync(tmpHtml, injectStrictCsp(html), 'utf8');
  if (canonUrl) allowedFileUrls.add(canonUrl);

  const win = createSandboxedWindow({ allowJs: false, width: 1024, height: 1280 });
  try {
    return await runWithTimeout(win, timeoutMs, 'PDF rendering timed out.', async () => {
      await win.loadURL(fileUrl);
      await new Promise((r) => setTimeout(r, 150));
      const marginOpts = margins === 'none'
        ? { top: 0, bottom: 0, left: 0, right: 0 }
        : { top: 0.65, bottom: 0.65, left: 0.65, right: 0.65 };
      return await win.webContents.printToPDF({
        printBackground: true,
        preferCSSPageSize: false,
        pageSize,
        landscape,
        margins: marginOpts,
      });
    });
  } finally {
    if (canonUrl) allowedFileUrls.delete(canonUrl);
    if (!win.isDestroyed()) win.destroy();
    try { fs.rmSync(tmpHtml, { force: true }); } catch {}
  }
}

async function withCanvasWindow(fn, { timeoutMs = DEFAULT_CANVAS_TIMEOUT_MS } = {}) {
  const win = createSandboxedWindow({ allowJs: true, width: 512, height: 512 });
  try {
    return await runWithTimeout(win, timeoutMs, 'Image rendering timed out.', async () => {
      await win.loadURL('about:blank');
      return await fn(win);
    });
  } finally {
    if (!win.isDestroyed()) win.destroy();
  }
}

module.exports = {
  htmlToPdfBuffer,
  withCanvasWindow,
};
