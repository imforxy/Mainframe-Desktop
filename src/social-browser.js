const { BrowserWindow, session } = require('electron');
const net = require('node:net');
const { isPrivateAddress } = require('./url');

const EXTRACTOR_PARTITION = 'mainframe-social-extractor';
const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
let sessionConfigured = false;

function isAllowedNetworkUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const host = u.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return false;
    if (net.isIP(host) && isPrivateAddress(host)) return false;
    return true;
  } catch {
    return false;
  }
}

function getExtractorSession() {
  const ses = session.fromPartition(EXTRACTOR_PARTITION);
  if (!sessionConfigured) {
    sessionConfigured = true;
    ses.webRequest.onBeforeRequest((details, callback) => {
      const url = details.url || '';
      if (!isAllowedNetworkUrl(url)) {
        return callback({ cancel: true });
      }
      const type = details.resourceType;
      // Only block fonts/stylesheets — keep media/XHR intact so video tags & GraphQL hydrate properly
      if (type === 'font' || type === 'stylesheet') {
        return callback({ cancel: true });
      }
      callback({ cancel: false });
    });
  }
  return ses;
}

/**
 * Loads a public post page in an isolated, hidden Electron BrowserWindow,
 * captures embedded JSON / DOM media for JS-hydrated platforms
 * (such as Threads or Instagram), and destroys the window immediately.
 */
async function extractPageMediaWithBrowser(targetUrl, { platform = '', shortcode = '', timeoutMs = 12_000 } = {}) {
  const win = new BrowserWindow({
    width: 1100,
    height: 900,
    show: false,
    webPreferences: {
      session: getExtractorSession(),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      javascript: true,
      webSecurity: true,
      plugins: false,
      backgroundThrottling: false,
    },
  });

  const wc = win.webContents;
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  let finished = false;

  const evalScript = `
    (() => {
      const result = {
        title: document.title || '',
        ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
        ogDesc: document.querySelector('meta[property="og:description"]')?.content || '',
        ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
        ogVideo: document.querySelector('meta[property="og:video"]')?.content || '',
        jsonScripts: [],
        videos: [],
        images: [],
      };
      for (const s of document.querySelectorAll('script[type="application/json"]')) {
        const txt = s.textContent || '';
        if (txt.includes('image_versions2') || txt.includes('video_versions') || txt.includes('carousel_media') || txt.includes('xdt_shortcode_media')) {
          result.jsonScripts.push(txt);
        }
      }
      for (const v of document.querySelectorAll('video')) {
        const src = v.currentSrc || v.src || v.querySelector('source')?.src || '';
        if (src && /^https?:\\/\\//i.test(src)) {
          result.videos.push({
            url: src,
            poster: v.poster || '',
            width: v.videoWidth || 0,
            height: v.videoHeight || 0,
          });
        }
      }
      for (const img of document.querySelectorAll('img')) {
        const src = img.currentSrc || img.src || '';
        if (!src || !/^https?:\\/\\//i.test(src)) continue;
        const w = img.naturalWidth || img.width || 0;
        const h = img.naturalHeight || img.height || 0;
        const alt = img.alt || '';
        result.images.push({ url: src, width: w, height: h, alt });
      }
      return result;
    })();
  `;

  try {
    await new Promise((resolve) => {
      const timer = setTimeout(() => {
        if (!finished) {
          finished = true;
          resolve();
        }
      }, timeoutMs);

      wc.on('did-finish-load', () => {
        setTimeout(() => {
          if (!finished) {
            finished = true;
            clearTimeout(timer);
            resolve();
          }
        }, 1800);
      });

      wc.on('did-fail-load', () => {
        if (!finished) {
          finished = true;
          clearTimeout(timer);
          resolve();
        }
      });

      wc.loadURL(targetUrl, { userAgent: CHROME_UA }).catch(() => {
        if (!finished) {
          finished = true;
          clearTimeout(timer);
          resolve();
        }
      });
    });

    if (win.isDestroyed()) return null;
    const domData = await wc.executeJavaScript(evalScript, true);
    return { ...domData, platform, shortcode };
  } catch {
    return null;
  } finally {
    if (!win.isDestroyed()) win.destroy();
  }
}

module.exports = {
  extractPageMediaWithBrowser,
  CHROME_UA,
};
