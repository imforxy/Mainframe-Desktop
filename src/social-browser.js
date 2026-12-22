const { BrowserWindow, session } = require('electron');
const net = require('node:net');
const { assertPublicHost, isPrivateAddress } = require('./url');

const EXTRACTOR_PARTITION = 'mainframe-social-extractor';
const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const ALLOWED_PORTS = new Set(['', '80', '443']);
const ALLOWED_META_DOMAINS = [
  'threads.net',
  'threads.com',
  'instagram.com',
  'cdninstagram.com',
  'fbcdn.net',
];
let sessionConfigured = false;

function isAllowedMetaHost(hostname) {
  const host = String(hostname || '').replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');
  if (!host || net.isIP(host) || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) {
    return false;
  }
  return ALLOWED_META_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function isAllowedNetworkUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || ''));
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    if (u.username || u.password) return false;
    if (!ALLOWED_PORTS.has(u.port)) return false;
    const host = u.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    if (!isAllowedMetaHost(host)) return false;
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
    ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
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

async function clearExtractorSession(ses) {
  try {
    await ses.clearStorageData();
  } catch {}
  try {
    await ses.clearCache();
  } catch {}
}

function sanitizeReturnedUrl(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return isAllowedNetworkUrl(trimmed) ? trimmed : '';
}

function sanitizeDomData(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const str = (v, maxLen = 4000) => (typeof v === 'string' ? v.slice(0, maxLen) : '');
  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
  };

  const jsonScripts = Array.isArray(raw.jsonScripts)
    ? raw.jsonScripts
      .filter((s) => typeof s === 'string' && s.length > 0 && s.length <= 4 * 1024 * 1024)
      .slice(0, 60)
    : [];

  const videos = Array.isArray(raw.videos)
    ? raw.videos
      .filter((v) => v && typeof v === 'object')
      .map((v) => ({
        url: sanitizeReturnedUrl(v.url),
        poster: sanitizeReturnedUrl(v.poster),
        width: num(v.width),
        height: num(v.height),
      }))
      .filter((v) => v.url)
      .slice(0, 30)
    : [];

  const images = Array.isArray(raw.images)
    ? raw.images
      .filter((img) => img && typeof img === 'object')
      .map((img) => ({
        url: sanitizeReturnedUrl(img.url),
        width: num(img.width),
        height: num(img.height),
        alt: str(img.alt, 500),
      }))
      .filter((img) => img.url)
      .slice(0, 80)
    : [];

  return {
    title: str(raw.title, 1000),
    ogTitle: str(raw.ogTitle, 1000),
    ogDesc: str(raw.ogDesc, 2000),
    ogImage: sanitizeReturnedUrl(raw.ogImage),
    ogVideo: sanitizeReturnedUrl(raw.ogVideo),
    jsonScripts,
    videos,
    images,
  };
}

/**
 * Loads a public post page in an isolated, hidden Electron BrowserWindow,
 * captures embedded JSON / DOM media for JS-hydrated platforms
 * (such as Threads or Instagram), and destroys the window immediately.
 */
async function extractPageMediaWithBrowser(targetUrl, { platform = '', shortcode = '', timeoutMs = 12_000 } = {}) {
  if (!isAllowedNetworkUrl(targetUrl)) return null;
  try {
    await assertPublicHost(new URL(targetUrl).hostname);
  } catch {
    return null;
  }

  const ses = getExtractorSession();
  await clearExtractorSession(ses);

  const win = new BrowserWindow({
    width: 1100,
    height: 900,
    show: false,
    webPreferences: {
      session: ses,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      javascript: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      plugins: false,
      backgroundThrottling: false,
    },
  });

  const wc = win.webContents;
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', (e, url) => {
    if (!isAllowedNetworkUrl(url)) e.preventDefault();
  });
  wc.on('will-redirect', (e, url) => {
    if (!isAllowedNetworkUrl(url)) e.preventDefault();
  });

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
    const rawDomData = await wc.executeJavaScript(evalScript, true);
    const domData = sanitizeDomData(rawDomData);
    if (!domData) return null;
    return { ...domData, platform, shortcode };
  } catch {
    return null;
  } finally {
    if (!win.isDestroyed()) win.destroy();
    await clearExtractorSession(ses);
  }
}

module.exports = {
  extractPageMediaWithBrowser,
  isAllowedNetworkUrl,
  isAllowedMetaHost,
  CHROME_UA,
};
