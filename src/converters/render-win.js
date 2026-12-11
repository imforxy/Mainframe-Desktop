const { BrowserWindow, session } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const SANDBOX_PARTITION = 'mainframe-converter-sandbox';
let sessionConfigured = false;

function getConverterSession() {
  const ses = session.fromPartition(SANDBOX_PARTITION);
  if (!sessionConfigured) {
    sessionConfigured = true;
    ses.webRequest.onBeforeRequest((details, callback) => {
      const url = details.url || '';
      const allowed = url.startsWith('file://')
        || url.startsWith('data:')
        || url.startsWith('blob:')
        || url.startsWith('about:');
      callback({ cancel: !allowed });
    });
  }
  return ses;
}

function createSandboxedWindow({ allowJs = false, width = 960, height = 720 } = {}) {
  return new BrowserWindow({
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
      plugins: false,
      backgroundThrottling: false,
    },
  });
}

async function htmlToPdfBuffer(html, { pageSize = 'A4', landscape = false, margins = 'default' } = {}) {
  const tmpHtml = path.join(os.tmpdir(), `mainframe-pdf-${crypto.randomUUID()}.html`);
  fs.writeFileSync(tmpHtml, html, 'utf8');
  const win = createSandboxedWindow({ allowJs: false, width: 1024, height: 1280 });
  try {
    await win.loadFile(tmpHtml);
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
  } finally {
    if (!win.isDestroyed()) win.destroy();
    try { fs.rmSync(tmpHtml, { force: true }); } catch {}
  }
}

async function withCanvasWindow(fn) {
  const win = createSandboxedWindow({ allowJs: true, width: 512, height: 512 });
  try {
    await win.loadURL('about:blank');
    return await fn(win);
  } finally {
    if (!win.isDestroyed()) win.destroy();
  }
}

module.exports = {
  htmlToPdfBuffer,
  withCanvasWindow,
};
