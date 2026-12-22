const crypto = require('node:crypto');
const { validateUrl, assertPublicHost } = require('./url');
const ytdlp = require('./ytdlp');

const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const IMAGE_FORMATS = ['original', 'png', 'jpg', 'webp'];
const ALLOWED_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'bmp']);
const ALLOWED_VIDEO_EXTS = new Set(['mp4', 'webm']);
const DIRECT_IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;

const HOST_PATTERNS = {
  x: /(^|\.)(x\.com|twitter\.com|fxtwitter\.com|vxtwitter\.com|fixupx\.com|fixvx\.com)$/i,
  threads: /(^|\.)(threads\.net|threads\.com)$/i,
  pinterest: /(^|\.)pinterest\.[a-z.]+$|(^|\.)pin\.it$/i,
  instagram: /(^|\.)instagram\.com$/i,
};

function detectPlatform(urlObj) {
  const host = (urlObj.hostname || '').toLowerCase();
  if (HOST_PATTERNS.x.test(host)) return 'x';
  if (HOST_PATTERNS.threads.test(host)) return 'threads';
  if (HOST_PATTERNS.pinterest.test(host)) return 'pinterest';
  if (HOST_PATTERNS.instagram.test(host)) return 'instagram';
  if (
    DIRECT_IMAGE_EXT_RE.test(urlObj.pathname)
    || /(^|\.)(pbs\.twimg\.com|i\.pinimg\.com)$/i.test(host)
  ) {
    return 'direct-image';
  }
  return 'other';
}

function decodeHtmlEntities(text) {
  if (!text) return '';
  return String(text)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function cleanTitle(raw, fallback) {
  const cleaned = decodeHtmlEntities(String(raw ?? ''))
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return fallback;
  return cleaned.length > 110 ? `${cleaned.slice(0, 107).trim()}...` : cleaned;
}

function sanitizeMediaExt(rawExt, kind = 'image', fallback = null) {
  const isVideo = kind === 'video';
  const allow = isVideo ? ALLOWED_VIDEO_EXTS : ALLOWED_IMAGE_EXTS;
  const defaultExt = isVideo ? 'mp4' : 'jpg';
  const norm = (val) => {
    const lower = String(val || '').replace(/^\./, '').toLowerCase();
    return lower === 'jpeg' ? 'jpg' : lower;
  };
  const candidate = norm(rawExt);
  if (candidate && allow.has(candidate)) return candidate;
  const fb = norm(fallback);
  if (fb && allow.has(fb)) return fb;
  return defaultExt;
}

function extFromUrl(rawUrl, fallback = 'jpg', kind = null) {
  const inferredKind = kind || (ALLOWED_VIDEO_EXTS.has(String(fallback || '').toLowerCase()) ? 'video' : 'image');
  const allow = inferredKind === 'video' ? ALLOWED_VIDEO_EXTS : ALLOWED_IMAGE_EXTS;
  const safeFallback = sanitizeMediaExt(fallback, inferredKind);
  try {
    const u = new URL(rawUrl);
    const fmt = u.searchParams.get('format');
    if (fmt && /^[a-z0-9]{2,5}$/i.test(fmt)) {
      const lower = fmt.toLowerCase();
      if (allow.has(lower)) return lower === 'jpeg' ? 'jpg' : lower;
    }
    const m = u.pathname.match(/\.([a-z0-9]{2,5})$/i);
    if (m) {
      const lower = m[1].toLowerCase();
      if (allow.has(lower)) return lower === 'jpeg' ? 'jpg' : lower;
    }
  } catch {}
  return safeFallback;
}

function strictExtFromContentType(ct, kind = null) {
  const lower = String(ct || '').split(';')[0].trim().toLowerCase();
  if (!lower) return '';
  let ext = '';
  if (lower === 'image/png') ext = 'png';
  else if (lower === 'image/webp') ext = 'webp';
  else if (lower === 'image/gif') ext = 'gif';
  else if (lower === 'image/avif') ext = 'avif';
  else if (lower === 'image/bmp' || lower === 'image/x-ms-bmp') ext = 'bmp';
  else if (lower === 'image/jpeg' || lower === 'image/jpg') ext = 'jpg';
  else if (lower === 'video/mp4') ext = 'mp4';
  else if (lower === 'video/webm') ext = 'webm';
  if (!ext) return '';
  if (kind === 'image' && !ALLOWED_IMAGE_EXTS.has(ext)) return '';
  if (kind === 'video' && !ALLOWED_VIDEO_EXTS.has(ext)) return '';
  return ext;
}

function extFromContentType(ct, fallback = 'jpg', kind = null) {
  const inferredKind = kind || (ALLOWED_VIDEO_EXTS.has(String(fallback || '').toLowerCase()) ? 'video' : 'image');
  const strict = strictExtFromContentType(ct, inferredKind);
  if (strict) return strict;
  return sanitizeMediaExt(fallback, inferredKind);
}

function detectMediaExtFromMagicBytes(buf, kind = null) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return '';
  let ext = '';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
      && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a) {
    ext = 'png';
  }
  // JPEG: FF D8 FF
  else if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    ext = 'jpg';
  }
  // GIF: GIF87a or GIF89a
  else if (buf.length >= 6 && buf.subarray(0, 6).toString('ascii') === 'GIF87a'
      || (buf.length >= 6 && buf.subarray(0, 6).toString('ascii') === 'GIF89a')) {
    ext = 'gif';
  }
  // WebP: RIFF....WEBP
  else if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF'
      && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    ext = 'webp';
  }
  // BMP: BM
  else if (buf[0] === 0x42 && buf[1] === 0x4d) {
    ext = 'bmp';
  }
  // WebM / Matroska: 1A 45 DF A3
  else if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    ext = 'webm';
  }
  // ISO BMFF (AVIF or MP4): ....ftyp
  else if (buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brands = buf.subarray(8, Math.min(buf.length, 32)).toString('ascii').toLowerCase();
    if (brands.includes('avif') || brands.includes('avis')) {
      ext = 'avif';
    } else if (/isom|iso2|iso5|iso6|mp41|mp42|avc1|dash|m4v |qt  |msnv|f4v |3gp/.test(brands)) {
      ext = 'mp4';
    }
  }
  if (!ext) return '';
  if (kind === 'image' && !ALLOWED_IMAGE_EXTS.has(ext)) return '';
  if (kind === 'video' && !ALLOWED_VIDEO_EXTS.has(ext)) return '';
  return ext;
}

async function safeFetch(rawUrl, { method = 'GET', headers = {}, timeoutMs = 12_000, maxRedirects = 8 } = {}) {
  let current = rawUrl;
  const initialOrigin = validateUrl(rawUrl).origin;
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const u = validateUrl(current);
    await assertPublicHost(u.hostname);
    const isSameOrigin = u.origin === initialOrigin;
    const reqHeaders = isSameOrigin
      ? {
          'User-Agent': CHROME_UA,
          'Accept-Language': 'en-US,en;q=0.9',
          ...headers,
        }
      : {
          'User-Agent': CHROME_UA,
          'Accept-Language': 'en-US,en;q=0.9',
          ...(headers.Accept ? { Accept: headers.Accept } : {}),
        };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res;
    try {
      res = await fetch(u.href, {
        method,
        redirect: 'manual',
        signal: controller.signal,
        headers: reqHeaders,
      });
    } finally {
      clearTimeout(timer);
    }

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) return { response: res, finalUrl: u.href };
      try { await res.body?.cancel(); } catch {}
      current = new URL(loc, u.href).href;
      continue;
    }
    return { response: res, finalUrl: u.href };
  }
  throw new Error('Too many redirects.');
}

async function probeHeadInfo(mediaUrl, extraHeaders = {}) {
  try {
    const { response } = await safeFetch(mediaUrl, {
      method: 'HEAD',
      headers: extraHeaders,
      timeoutMs: 3500,
    });
    if (!response.ok) return { size: 0, contentType: '' };
    const len = Number.parseInt(response.headers.get('content-length') || '0', 10);
    const ct = response.headers.get('content-type') || '';
    return { size: Number.isFinite(len) && len > 0 ? len : 0, contentType: ct };
  } catch {
    return { size: 0, contentType: '' };
  }
}

function getMetaTag(html, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const r1 = new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`, 'i');
  const r2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`, 'i');
  const m = html.match(r1) || html.match(r2);
  return m ? decodeHtmlEntities(m[1]) : '';
}

function tierLabelFor(h) {
  if (h === 2160) return '2160p (4K)';
  if (h === 1440) return '1440p (2K)';
  return `${h}p`;
}

function videoTierHeight(width, height) {
  // Use shorter edge for portrait videos (e.g. 1080x1920 -> 1080p, 720x1280 -> 720p)
  const w = Number(width) || 0;
  const h = Number(height) || 0;
  const dim = (w > 0 && h > 0) ? Math.min(w, h) : (h || w || 720);
  if (dim >= 1800) return 2160;
  if (dim >= 1200) return 1440;
  if (dim >= 900) return 1080;
  if (dim >= 600) return 720;
  if (dim >= 400) return 480;
  if (dim >= 240) return 360;
  return 720;
}

function buildDirectVideoResult({
  url,
  source,
  title,
  author,
  duration = 0,
  thumbnail = '',
  variants = [],
  headers = {},
}) {
  const clean = variants
    .filter((v) => v && v.url && /^https?:\/\//i.test(v.url))
    .map((v) => ({
      url: v.url,
      height: Number(v.height) || 0,
      width: Number(v.width) || 0,
      bitrate: Number(v.bitrate) || 0,
      priority: Number(v.priority) || 0,
      size: Number(v.size) || 0,
    }))
    .sort((a, b) =>
      ((b.width * b.height) - (a.width * a.height))
      || (b.priority - a.priority)
      || (b.bitrate - a.bitrate)
    );

  if (!clean.length) return null;

  const byHeight = new Map();
  for (const v of clean) {
    const h = videoTierHeight(v.width, v.height);
    const key = `${h}p`;
    if (!byHeight.has(key)) byHeight.set(key, { ...v, tierHeight: h });
  }

  const orderedEntries = [...byHeight.entries()].sort((a, b) => b[1].tierHeight - a[1].tierHeight);
  const qualities = orderedEntries.map(([val, v]) => ({ value: val, label: tierLabelFor(v.tierHeight) }));
  const defaultQuality = qualities.some((q) => q.value === '1080p') ? '1080p' : qualities[0].value;
  const videoUrls = Object.fromEntries(orderedEntries.map(([val, v]) => [val, v.url]));
  const videoSizes = Object.fromEntries(orderedEntries.map(([val, v]) => {
    const est = v.size || (v.bitrate && duration ? Math.round((v.bitrate / 8) * duration) : 0);
    return [val, est];
  }));
  const audioSizes = Object.fromEntries(
    ytdlp.AUDIO_BITRATES.map((b) => [String(b), duration ? Math.round(b * 125 * duration) : 0])
  );

  return {
    resolveId: crypto.randomUUID(),
    url,
    mediaType: 'video',
    engine: 'direct-video',
    title: cleanTitle(title, `${source} video`),
    author: author || '',
    duration: Math.round(duration || 0),
    thumbnail: thumbnail || '',
    source,
    qualities,
    defaultQuality,
    bitrates: ytdlp.AUDIO_BITRATES.map(String),
    sizes: { video: videoSizes, audio: audioSizes },
    _internal: {
      videoUrls,
      headers,
    },
  };
}

function buildImageOrGalleryResult({
  url,
  source,
  title,
  author,
  items = [],
  headers = {},
}) {
  const deduped = [];
  const seen = new Set();
  for (const item of items) {
    if (!item || !item.url || !/^https?:\/\//i.test(item.url)) continue;
    const key = item.url.split('?')[0] + '|' + item.type;
    if (seen.has(key)) continue;
    seen.add(key);
    const itemType = item.type === 'video' ? 'video' : 'image';
    deduped.push({
      index: deduped.length,
      type: itemType,
      url: item.url,
      thumbnail: item.thumbnail || item.url,
      ext: sanitizeMediaExt(item.ext || extFromUrl(item.url, itemType === 'video' ? 'mp4' : 'jpg', itemType), itemType),
      width: Number(item.width) || 0,
      height: Number(item.height) || 0,
      size: Number(item.size) || 0,
    });
  }
  if (!deduped.length) return null;

  const isSingleImage = deduped.length === 1 && deduped[0].type === 'image';
  const mediaType = isSingleImage ? 'image' : 'gallery';
  const first = deduped[0];
  const imageCount = deduped.filter((i) => i.type === 'image').length;
  const videoCount = deduped.filter((i) => i.type === 'video').length;

  return {
    resolveId: crypto.randomUUID(),
    url,
    mediaType,
    engine: 'direct-media',
    title: cleanTitle(title, `${source} ${isSingleImage ? 'picture' : 'post'}`),
    author: author || '',
    duration: 0,
    thumbnail: first.thumbnail || first.url,
    source,
    imageFormats: IMAGE_FORMATS,
    defaultImageFormat: 'original',
    dimensions: first.width && first.height ? { width: first.width, height: first.height } : null,
    imageCount,
    videoCount,
    items: deduped.map(({ index, type, thumbnail, ext, width, height, size }) => ({
      index,
      type,
      thumbnail,
      ext,
      width,
      height,
      size,
    })),
    _internal: {
      items: deduped,
      headers,
    },
  };
}

function upgradeTwitterImageUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.endsWith('twimg.com') && u.pathname.includes('/media/')) {
      const m = u.pathname.match(/\.([a-z0-9]+)$/i);
      if (m) {
        const fmt = sanitizeMediaExt(m[1], 'image', 'jpg');
        u.pathname = u.pathname.replace(/\.[a-z0-9]+$/i, '');
        u.searchParams.set('format', fmt);
      } else if (!u.searchParams.get('format')) {
        u.searchParams.set('format', 'jpg');
      }
      u.searchParams.set('name', 'orig');
      return u.href;
    }
  } catch {}
  return rawUrl;
}

/* ============================================================================
 * 1. X (Twitter) Extractor — Fast API (photos, multi-photo, videos, GIFs)
 * ========================================================================== */
async function resolveX(urlObj) {
  const match = urlObj.pathname.match(/^\/(?:([^/]+)\/)?status(?:es)?\/(\d+)/i);
  if (!match) return null;
  const screenName = match[1] && match[1] !== 'i' ? match[1] : 'i';
  const tweetId = match[2];

  const apiUrl = `https://api.fxtwitter.com/${encodeURIComponent(screenName)}/status/${tweetId}`;
  const { response } = await safeFetch(apiUrl, {
    headers: { Accept: 'application/json' },
    timeoutMs: 10_000,
  });
  if (!response.ok) return null;
  const data = await response.json();
  const tweet = data?.tweet;
  if (!tweet) return null;

  const media = (tweet.media && (tweet.media.all?.length || tweet.media.photos?.length || tweet.media.videos?.length))
    ? tweet.media
    : tweet.quote?.media;
  if (!media) return null;

  const authorName = tweet.author?.name && tweet.author?.screen_name
    ? `${tweet.author.name} (@${tweet.author.screen_name})`
    : tweet.author?.screen_name
      ? `@${tweet.author.screen_name}`
      : '';
  const title = tweet.text || `X post ${tweetId}`;

  const photos = Array.isArray(media.photos) ? media.photos : [];
  const videos = Array.isArray(media.videos) ? media.videos : [];
  const all = Array.isArray(media.all) ? media.all : [];

  // Single video/GIF post
  if (videos.length === 1 && photos.length === 0) {
    const v = videos[0];
    const mp4Variants = (Array.isArray(v.variants) ? v.variants : [])
      .filter((x) => x.url && (x.content_type === 'video/mp4' || /\.mp4(\?|$)/i.test(x.url)))
      .map((x) => {
        const dimMatch = x.url.match(/\/vid\/(?:avc1\/)?(\d+)x(\d+)\//i);
        return {
          url: x.url,
          width: dimMatch ? Number(dimMatch[1]) : (v.width || 0),
          height: dimMatch ? Number(dimMatch[2]) : (v.height || 0),
          bitrate: x.bitrate || 0,
        };
      });
    if (!mp4Variants.length && v.url) {
      mp4Variants.push({ url: v.url, width: v.width || 0, height: v.height || 0, bitrate: 0 });
    }
    const res = buildDirectVideoResult({
      url: urlObj.href,
      source: 'X',
      title,
      author: authorName,
      duration: v.duration || 0,
      thumbnail: v.thumbnail_url || '',
      variants: mp4Variants,
    });
    if (res) {
      const bestUrl = res._internal.videoUrls[res.defaultQuality];
      const head = await probeHeadInfo(bestUrl);
      if (head.size) res.sizes.video[res.defaultQuality] = head.size;
      return res;
    }
  }

  // Photos or mixed gallery (photos + videos)
  const items = [];
  const list = all.length ? all : [...photos.map((p) => ({ ...p, type: 'photo' })), ...videos.map((v) => ({ ...v, type: 'video' }))];
  for (const m of list) {
    if (m.type === 'photo' || m.type === 'image') {
      const origUrl = upgradeTwitterImageUrl(m.url);
      items.push({
        type: 'image',
        url: origUrl,
        thumbnail: m.url,
        ext: extFromUrl(origUrl, 'jpg'),
        width: m.width || 0,
        height: m.height || 0,
      });
    } else if (m.type === 'video' || m.type === 'gif') {
      const bestMp4 = (Array.isArray(m.variants) ? m.variants : [])
        .filter((x) => x.url && (x.content_type === 'video/mp4' || /\.mp4(\?|$)/i.test(x.url)))
        .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
      items.push({
        type: 'video',
        url: bestMp4?.url || m.url,
        thumbnail: m.thumbnail_url || '',
        ext: 'mp4',
        width: m.width || 0,
        height: m.height || 0,
      });
    }
  }

  const res = buildImageOrGalleryResult({
    url: urlObj.href,
    source: 'X',
    title,
    author: authorName,
    items,
  });
  if (res && res.mediaType === 'image') {
    const head = await probeHeadInfo(res._internal.items[0].url);
    if (head.size) {
      res.items[0].size = head.size;
      res._internal.items[0].size = head.size;
    }
    if (head.contentType) {
      const ext = extFromContentType(head.contentType, res.items[0].ext);
      res.items[0].ext = ext;
      res._internal.items[0].ext = ext;
    }
  }
  return res;
}

/* ============================================================================
 * 2. Pinterest Extractor — Official PinResource API + Relay/LD+JSON Fallback
 * ========================================================================== */
function extractPinIdFromUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    // Matches /pin/123456/, /pin/some-slug--123456/, /pin/123456/sent/...
    const m = u.pathname.match(/\/pin\/(?:[^/?#]*--)?(\d+)/i);
    if (m) return m[1];
  } catch {}
  return '';
}

function collectPinterestVideoVariants(videoList) {
  const mp4Variants = [];
  let hasHls = false;
  let duration = 0;
  let thumbnail = '';

  if (!videoList || typeof videoList !== 'object') {
    return { mp4Variants, hasHls, duration, thumbnail };
  }

  for (const [key, entry] of Object.entries(videoList)) {
    if (!entry || typeof entry !== 'object' || !entry.url) continue;
    if (entry.duration && !duration) {
      duration = entry.duration > 1000 ? entry.duration / 1000 : entry.duration;
    }
    if (entry.thumbnail && !thumbnail) thumbnail = entry.thumbnail;
    if (/\.mp4(\?|$)/i.test(entry.url)) {
      const priority = /1080/i.test(key) ? 3 : /720/i.test(key) ? 2 : 1;
      mp4Variants.push({
        url: entry.url,
        width: Number(entry.width) || 0,
        height: Number(entry.height) || 0,
        priority,
      });
    } else if (/\.m3u8(\?|$)/i.test(entry.url) || /hls/i.test(key)) {
      hasHls = true;
    }
  }
  return { mp4Variants, hasHls, duration, thumbnail };
}

async function resolvePinterestFromPinResource(pinId, canonicalUrl) {
  const dataParam = encodeURIComponent(JSON.stringify({
    options: { field_set_key: 'unauth_react_main_pin', id: pinId },
  }));
  const apiUrl = `https://www.pinterest.com/resource/PinResource/get/?data=${dataParam}`;
  const { response } = await safeFetch(apiUrl, {
    headers: {
      Accept: 'application/json',
      'X-Pinterest-PWS-Handler': 'www/[username].js',
    },
    timeoutMs: 10_000,
  });
  if (!response.ok) return null;

  let json;
  try {
    json = await response.json();
  } catch {
    return null;
  }
  const d = json?.resource_response?.data;
  if (!d || typeof d !== 'object') return null;

  const title = (d.title || d.grid_title || d.seo_title || d.closeup_unified_description || d.description || '')
    .replace(/\s*\|\s*Pinterest.*$/i, '')
    .trim();
  const author = d.closeup_attribution?.full_name
    || d.pinner?.full_name
    || d.pinner?.username
    || d.native_creator?.full_name
    || '';
  const origImg = d.images?.orig || null;
  const fallbackThumb = origImg?.url || d.images?.['736x']?.url || d.images?.['474x']?.url || '';

  // 1) External embedded video (e.g. YouTube/Vimeo pinned on Pinterest)
  if (d.embed?.src && String(d.domain || '').toLowerCase() !== 'uploaded by user') {
    return { fallbackYtDlpUrl: d.embed.src };
  }

  // 2) Top-level Video Pin (`d.videos.video_list`)
  if (d.videos?.video_list) {
    const { mp4Variants, hasHls, duration, thumbnail } = collectPinterestVideoVariants(d.videos.video_list);
    if (mp4Variants.length) {
      const res = buildDirectVideoResult({
        url: canonicalUrl,
        source: 'Pinterest',
        title: title || `Pinterest video ${pinId}`,
        author,
        duration,
        thumbnail: thumbnail || fallbackThumb,
        variants: mp4Variants,
      });
      if (res) {
        const head = await probeHeadInfo(res._internal.videoUrls[res.defaultQuality]);
        if (head.size) res.sizes.video[res.defaultQuality] = head.size;
        return res;
      }
    }
    if (hasHls) {
      return { fallbackYtDlpUrl: canonicalUrl };
    }
  }

  // 3) Story / Idea Pin (`d.story_pin_data.pages`) — can be 1-page video, 1-page image, or multi-slide carousel
  const pages = Array.isArray(d.story_pin_data?.pages) ? d.story_pin_data.pages : [];
  if (pages.length) {
    const storyItems = [];
    let singlePageVideoVariants = [];
    let singlePageVideoDuration = 0;
    let singlePageVideoThumb = '';
    let hasStoryHls = false;

    for (const page of pages) {
      const blocks = Array.isArray(page.blocks) ? page.blocks : [];
      const vidBlock = blocks.find((b) => b?.video?.video_list) || (page.video?.video_list ? { video: page.video } : null);
      if (vidBlock?.video?.video_list) {
        const collected = collectPinterestVideoVariants(vidBlock.video.video_list);
        if (collected.hasHls) hasStoryHls = true;
        if (collected.mp4Variants.length) {
          if (pages.length === 1) {
            singlePageVideoVariants = collected.mp4Variants;
            singlePageVideoDuration = collected.duration;
            singlePageVideoThumb = collected.thumbnail;
          }
          const best = collected.mp4Variants.slice().sort((a, b) => (b.width * b.height) - (a.width * a.height) || (b.priority - a.priority))[0];
          storyItems.push({
            type: 'video',
            url: best.url,
            thumbnail: collected.thumbnail || page.image?.images?.originals?.url || fallbackThumb,
            ext: 'mp4',
            width: best.width,
            height: best.height,
          });
          continue;
        }
      }
      const imgBlock = blocks.find((b) => b?.image?.images?.originals?.url)?.image?.images?.originals
        || page.image?.images?.originals
        || blocks.find((b) => b?.image?.images?.['736x']?.url)?.image?.images?.['736x'];
      if (imgBlock?.url) {
        storyItems.push({
          type: 'image',
          url: imgBlock.url,
          thumbnail: imgBlock.url,
          ext: extFromUrl(imgBlock.url, 'jpg'),
          width: imgBlock.width || 0,
          height: imgBlock.height || 0,
        });
      }
    }

    if (pages.length === 1 && singlePageVideoVariants.length) {
      const res = buildDirectVideoResult({
        url: canonicalUrl,
        source: 'Pinterest',
        title: title || `Pinterest video ${pinId}`,
        author,
        duration: singlePageVideoDuration,
        thumbnail: singlePageVideoThumb || fallbackThumb,
        variants: singlePageVideoVariants,
      });
      if (res) {
        const head = await probeHeadInfo(res._internal.videoUrls[res.defaultQuality]);
        if (head.size) res.sizes.video[res.defaultQuality] = head.size;
        return res;
      }
    }
    if (storyItems.length) {
      const res = buildImageOrGalleryResult({
        url: canonicalUrl,
        source: 'Pinterest',
        title: title || `Pinterest pin ${pinId}`,
        author,
        items: storyItems,
      });
      if (res && res.mediaType === 'image') {
        const head = await probeHeadInfo(res._internal.items[0].url);
        if (head.size) {
          res.items[0].size = head.size;
          res._internal.items[0].size = head.size;
        }
        if (head.contentType) {
          const ext = extFromContentType(head.contentType, res.items[0].ext);
          res.items[0].ext = ext;
          res._internal.items[0].ext = ext;
        }
      }
      if (res) return res;
    }
    if (hasStoryHls) {
      return { fallbackYtDlpUrl: canonicalUrl };
    }
  }

  // 4) Standard Image Pin (`d.images.orig`)
  if (origImg?.url) {
    const head = await probeHeadInfo(origImg.url);
    const ext = head.contentType
      ? extFromContentType(head.contentType, extFromUrl(origImg.url, 'jpg'))
      : extFromUrl(origImg.url, 'jpg');
    return buildImageOrGalleryResult({
      url: canonicalUrl,
      source: 'Pinterest',
      title: title || `Pinterest picture ${pinId}`,
      author,
      items: [{
        type: 'image',
        url: origImg.url,
        thumbnail: d.images?.['736x']?.url || origImg.url,
        ext,
        width: origImg.width || 0,
        height: origImg.height || 0,
        size: head.size,
      }],
    });
  }

  return null;
}

async function resolvePinterest(urlObj) {
  let finalUrl = urlObj.href;
  let pinId = extractPinIdFromUrl(finalUrl);

  // Follow pin.it or short/redirect URLs safely first
  if (!pinId || /(^|\.)pin\.it$/i.test(urlObj.hostname)) {
    const { finalUrl: resolved } = await safeFetch(urlObj.href, {
      method: 'GET',
      headers: { Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
      timeoutMs: 12_000,
    });
    finalUrl = resolved;
    pinId = extractPinIdFromUrl(finalUrl);
  }

  const canonicalUrl = pinId ? `https://www.pinterest.com/pin/${pinId}/` : finalUrl;

  // Fast Path: Official unauthenticated PinResource JSON API (accurate, ~500ms, never polluted by related pins)
  if (pinId) {
    try {
      const apiRes = await resolvePinterestFromPinResource(pinId, canonicalUrl);
      if (apiRes) return apiRes;
    } catch {}
  }

  // Fallback Path: Fetch canonical pin page HTML and inspect strictly target pin Relay/LD+JSON
  const { response, finalUrl: htmlFinalUrl } = await safeFetch(canonicalUrl, {
    headers: { Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
    timeoutMs: 12_000,
  });
  if (!response.ok) return pinId ? { fallbackYtDlpUrl: canonicalUrl } : null;
  const html = await response.text();
  if (!pinId) pinId = extractPinIdFromUrl(htmlFinalUrl);

  let ldJson = null;
  const ldMatch = html.match(/<script[^>]*data-test-id="leaf-snippet"[^>]*>([\s\S]*?)<\/script>/i)
    || html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (ldMatch) {
    try { ldJson = JSON.parse(ldMatch[1]); } catch {}
  }

  // Parse Relay v3GetPinQueryv2 strictly for THIS pinId
  let relayPin = null;
  const relays = html.matchAll(/window\.__PWS_RELAY_REGISTER_COMPLETED_REQUEST__\(([\s\S]*?)\)\s*;?\s*<\/script>/gi);
  for (const m of relays) {
    try {
      const [, payload] = JSON.parse(`[${m[1]}]`);
      const d = payload?.data?.v3GetPinQueryv2?.data || payload?.data?.v3GetPinQuery?.data;
      if (d && (!pinId || String(d.entityId) === String(pinId))) {
        relayPin = { ...(relayPin || {}), ...d };
      }
    } catch {}
  }

  let title = (relayPin?.gridTitle || relayPin?.seoTitle || ldJson?.headline || ldJson?.name || getMetaTag(html, 'og:title') || '')
    .replace(/\s*\|\s*Pinterest.*$/i, '')
    .trim();
  const author = relayPin?.pinner?.fullName || relayPin?.pinner?.username || ldJson?.author?.name || '';

  // Check Relay video first
  const relayVList = relayPin?.videos?.videoList || relayPin?.videos?.video_list;
  if (relayVList) {
    const { mp4Variants, hasHls, duration, thumbnail } = collectPinterestVideoVariants(relayVList);
    if (mp4Variants.length) {
      const res = buildDirectVideoResult({
        url: canonicalUrl,
        source: 'Pinterest',
        title: title || 'Pinterest video',
        author,
        duration,
        thumbnail: thumbnail || getMetaTag(html, 'og:image'),
        variants: mp4Variants,
      });
      if (res) return res;
    }
    if (hasHls) return { fallbackYtDlpUrl: canonicalUrl };
  }

  // Check LD+JSON video
  const ldVid = ldJson?.video?.contentUrl || ldJson?.contentUrl || '';
  if (ldVid) {
    if (/\.mp4(\?|$)/i.test(ldVid)) {
      const res = buildDirectVideoResult({
        url: canonicalUrl,
        source: 'Pinterest',
        title: title || 'Pinterest video',
        author,
        thumbnail: (typeof ldJson?.image === 'string' ? ldJson.image : '') || getMetaTag(html, 'og:image'),
        variants: [{ url: ldVid, width: 0, height: 0 }],
      });
      if (res) return res;
    }
    if (/\.m3u8/i.test(ldVid)) return { fallbackYtDlpUrl: canonicalUrl };
  }

  // Image Pin fallback
  const origImg = relayPin?.images_orig || relayPin?.imageSpec_orig || null;
  const ldImgUrl = typeof ldJson?.image === 'string' ? ldJson.image : ldJson?.image?.url || '';
  const ogImgUrl = getMetaTag(html, 'og:image');
  let bestImgUrl = origImg?.url || ldImgUrl || ogImgUrl;
  if (!bestImgUrl) return null;

  if (/https:\/\/i\.pinimg\.com\/\d+x\//i.test(bestImgUrl)) {
    const candidate = bestImgUrl.replace(/https:\/\/i\.pinimg\.com\/\d+x\//i, 'https://i.pinimg.com/originals/');
    const probe = await probeHeadInfo(candidate);
    if (probe.size > 0) bestImgUrl = candidate;
  }

  const head = await probeHeadInfo(bestImgUrl);
  const ext = head.contentType
    ? extFromContentType(head.contentType, extFromUrl(bestImgUrl, 'jpg'))
    : extFromUrl(bestImgUrl, 'jpg');

  return buildImageOrGalleryResult({
    url: canonicalUrl,
    source: 'Pinterest',
    title: title || 'Pinterest picture',
    author,
    items: [{
      type: 'image',
      url: bestImgUrl,
      thumbnail: ogImgUrl || bestImgUrl,
      ext,
      width: origImg?.width || 0,
      height: origImg?.height || 0,
      size: head.size,
    }],
  });
}

/* ============================================================================
 * 3. Threads Extractor — Full-Depth SSR JSON + /embed + Electron Fallback
 * ========================================================================== */
function pickBestCandidate(candidates) {
  if (!Array.isArray(candidates) || !candidates.length) return null;
  return candidates
    .filter((c) => c && c.url)
    .slice()
    .sort((a, b) => ((b.width || 0) * (b.height || 0)) - ((a.width || 0) * (a.height || 0)))[0];
}

function findThreadsPostObjects(obj, out = [], depth = 0) {
  // Threads ScheduledServerJS payloads nest posts 18-30+ levels deep!
  if (!obj || typeof obj !== 'object' || depth > 60) return out;
  if (Array.isArray(obj)) {
    for (const item of obj) findThreadsPostObjects(item, out, depth + 1);
    return out;
  }
  if (
    typeof obj.code === 'string'
    && obj.code.length >= 6
    && (obj.image_versions2 || obj.video_versions || obj.carousel_media || obj.text_post_app_info || obj.caption)
  ) {
    out.push(obj);
  }
  for (const v of Object.values(obj)) {
    if (v && typeof v === 'object') findThreadsPostObjects(v, out, depth + 1);
  }
  return out;
}

function postHasDirectMedia(p) {
  if (!p || typeof p !== 'object') return false;
  return Boolean(
    (Array.isArray(p.video_versions) && p.video_versions.length)
    || (Array.isArray(p.carousel_media) && p.carousel_media.length)
    || (Array.isArray(p.image_versions2?.candidates) && p.image_versions2.candidates.length)
  );
}

function scoreVideoVersion(v) {
  // On Meta/Threads, type 101 is highest quality progressive MP4 with audio
  const typeScore = v.type === 101 ? 3 : v.type === 102 ? 2 : v.type === 103 ? 1 : 0;
  return typeScore;
}

function parseIsoDuration(iso) {
  if (!iso || typeof iso !== 'string') return 0;
  const m = iso.match(/^PT(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?$/i);
  if (!m) return 0;
  const hours = parseFloat(m[1] || '0') || 0;
  const mins = parseFloat(m[2] || '0') || 0;
  const secs = parseFloat(m[3] || '0') || 0;
  return hours * 3600 + mins * 60 + secs;
}

function extractDurationFromDashManifest(manifest) {
  if (!manifest || typeof manifest !== 'string') return 0;
  const m = manifest.match(/mediaPresentationDuration=["']([^"']+)["']/i);
  return m ? parseIsoDuration(m[1]) : 0;
}

function extractMediaFromSingleThreadsPost(chosen, outerCaption = '', outerAuthor = '') {
  const caption = chosen.caption?.text || outerCaption || '';
  const username = chosen.user?.username || '';
  const author = username ? `@${username}` : outerAuthor;
  const items = [];

  // 1) Carousel post (multiple photos and/or videos)
  if (Array.isArray(chosen.carousel_media) && chosen.carousel_media.length) {
    for (const slide of chosen.carousel_media) {
      if (Array.isArray(slide.video_versions) && slide.video_versions.length) {
        const bestVid = slide.video_versions
          .filter((v) => v && v.url)
          .slice()
          .sort((a, b) =>
            ((b.width || 0) * (b.height || 0)) - ((a.width || 0) * (a.height || 0))
            || scoreVideoVersion(b) - scoreVideoVersion(a)
          )[0];
        const thumb = pickBestCandidate(slide.image_versions2?.candidates);
        if (bestVid) {
          items.push({
            type: 'video',
            url: bestVid.url,
            thumbnail: thumb?.url || '',
            ext: 'mp4',
            width: bestVid.width || slide.original_width || 0,
            height: bestVid.height || slide.original_height || 0,
          });
        }
      } else {
        const bestImg = pickBestCandidate(slide.image_versions2?.candidates);
        if (bestImg) {
          items.push({
            type: 'image',
            url: bestImg.url,
            thumbnail: bestImg.url,
            ext: extFromUrl(bestImg.url, 'jpg'),
            width: bestImg.width || slide.original_width || 0,
            height: bestImg.height || slide.original_height || 0,
          });
        }
      }
    }
    if (items.length) return { isSingleVideo: false, title: caption, author, items };
  }

  // 2) Single Video post
  if (Array.isArray(chosen.video_versions) && chosen.video_versions.length) {
    const thumb = pickBestCandidate(chosen.image_versions2?.candidates);
    const duration = Number(chosen.video_duration)
      || extractDurationFromDashManifest(chosen.video_dash_manifest)
      || 0;
    return {
      isSingleVideo: true,
      title: caption,
      author,
      duration,
      thumbnail: thumb?.url || '',
      variants: chosen.video_versions
        .filter((v) => v && v.url)
        .map((v) => ({
          url: v.url,
          width: v.width || chosen.original_width || 0,
          height: v.height || chosen.original_height || 0,
          priority: scoreVideoVersion(v),
        })),
    };
  }

  // 3) Single Picture post
  const bestImg = pickBestCandidate(chosen.image_versions2?.candidates);
  if (bestImg) {
    items.push({
      type: 'image',
      url: bestImg.url,
      thumbnail: bestImg.url,
      ext: extFromUrl(bestImg.url, 'jpg'),
      width: bestImg.width || chosen.original_width || 0,
      height: bestImg.height || chosen.original_height || 0,
    });
    return { isSingleVideo: false, title: caption, author, items };
  }

  // 4) Quoted or Reposted media inside this post
  const shareInfo = chosen.text_post_app_info?.share_info;
  const nested = shareInfo?.quoted_post || shareInfo?.reposted_post;
  if (nested && postHasDirectMedia(nested)) {
    return extractMediaFromSingleThreadsPost(nested, caption, author);
  }

  return null;
}

function parseThreadsJsonScripts(scriptTexts, targetCode) {
  const allPosts = [];
  for (const raw of scriptTexts) {
    if (!raw || (!raw.includes('image_versions2') && !raw.includes('video_versions') && !raw.includes('carousel_media'))) {
      continue;
    }
    try {
      const parsed = JSON.parse(raw);
      findThreadsPostObjects(parsed, allPosts);
    } catch {}
  }
  if (!allPosts.length) return null;

  // Strictly prefer the exact post matching our URL shortcode (never grab random suggested posts!)
  if (targetCode) {
    const exactMatches = allPosts.filter((p) => p.code === targetCode);
    // Prefer the match that actually has media fields populated
    const withMedia = exactMatches.find((p) => postHasDirectMedia(p));
    if (withMedia) {
      const res = extractMediaFromSingleThreadsPost(withMedia);
      if (res) return res;
    }
    for (const m of exactMatches) {
      const res = extractMediaFromSingleThreadsPost(m);
      if (res) return res;
    }
    return null;
  }

  // If URL had no shortcode, use the first post with media
  const first = allPosts.find((p) => postHasDirectMedia(p));
  return first ? extractMediaFromSingleThreadsPost(first) : null;
}

function isLikelyProfileAvatar(url, width, height) {
  if (/t51\.2885-19|s150x150|s320x320|profile_pic|static\.cdninstagram\.com/i.test(url)) return true;
  if (width && height && width === height && width <= 200) return true;
  return false;
}

async function finalizeThreadsParsed(parsed, normalizedUrl, { ogDesc, ogTitle, ogImage, userHandle }) {
  if (!parsed) return null;
  if (parsed.isSingleVideo) {
    const res = buildDirectVideoResult({
      url: normalizedUrl.href,
      source: 'Threads',
      title: parsed.title || ogDesc || ogTitle || 'Threads video',
      author: parsed.author || userHandle,
      duration: parsed.duration || 0,
      thumbnail: parsed.thumbnail || ogImage,
      variants: parsed.variants,
    });
    if (res) {
      const head = await probeHeadInfo(res._internal.videoUrls[res.defaultQuality]);
      if (head.size) res.sizes.video[res.defaultQuality] = head.size;
      return res;
    }
    return null;
  }

  const res = buildImageOrGalleryResult({
    url: normalizedUrl.href,
    source: 'Threads',
    title: parsed.title || ogDesc || ogTitle || 'Threads post',
    author: parsed.author || userHandle,
    items: parsed.items,
  });
  if (res && res.mediaType === 'image') {
    const head = await probeHeadInfo(res._internal.items[0].url);
    if (head.size) {
      res.items[0].size = head.size;
      res._internal.items[0].size = head.size;
    }
    if (head.contentType) {
      const ext = extFromContentType(head.contentType, res.items[0].ext);
      res.items[0].ext = ext;
      res._internal.items[0].ext = ext;
    }
  }
  return res;
}

const ALLOWED_BROWSER_DOMAINS = [
  'threads.net',
  'threads.com',
  'instagram.com',
  'cdninstagram.com',
  'fbcdn.net',
];

function isAllowedBrowserMediaUrl(rawUrl) {
  try {
    const u = validateUrl(rawUrl);
    const host = u.hostname.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');
    return ALLOWED_BROWSER_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}

function filterBrowserParsedMedia(parsed) {
  if (!parsed) return null;
  if (parsed.isSingleVideo) {
    const variants = (parsed.variants || []).filter((v) => v && isAllowedBrowserMediaUrl(v.url));
    if (!variants.length) return null;
    return {
      ...parsed,
      thumbnail: isAllowedBrowserMediaUrl(parsed.thumbnail) ? parsed.thumbnail : '',
      variants,
    };
  }
  const items = (parsed.items || [])
    .filter((item) => item && isAllowedBrowserMediaUrl(item.url))
    .map((item) => ({
      ...item,
      thumbnail: isAllowedBrowserMediaUrl(item.thumbnail) ? item.thumbnail : item.url,
    }));
  if (!items.length) return null;
  return { ...parsed, items };
}

async function resolveThreads(urlObj, { browserExtractor = null } = {}) {
  const codeMatch = urlObj.pathname.match(/\/(?:post|t)\/([A-Za-z0-9_-]+)/i);
  const shortcode = codeMatch ? codeMatch[1] : '';
  const userMatch = urlObj.pathname.match(/^\/@([^/]+)/i);
  const userHandle = userMatch ? `@${userMatch[1]}` : '';

  const normalizedUrl = new URL(urlObj.href);
  if (/threads\.net$/i.test(normalizedUrl.hostname)) {
    normalizedUrl.hostname = 'www.threads.com';
  }
  // Strip trailing /media if user copied from lightbox view
  normalizedUrl.pathname = normalizedUrl.pathname.replace(/\/media\/?$/i, '');

  let ogTitle = '';
  let ogDesc = '';
  let ogImage = '';
  let ogVideo = '';

  // Pass 1: Fast HTTP SSR fetch (~800ms) — contains full ScheduledServerJS JSON for pictures, videos, and carousels
  try {
    const { response } = await safeFetch(normalizedUrl.href, {
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Site': 'none',
      },
      timeoutMs: 12_000,
    });
    if (response.ok) {
      const html = await response.text();
      ogTitle = getMetaTag(html, 'og:title');
      ogDesc = getMetaTag(html, 'og:description');
      ogImage = getMetaTag(html, 'og:image');
      ogVideo = getMetaTag(html, 'og:video') || getMetaTag(html, 'og:video:secure_url');

      const jsonScripts = [...html.matchAll(/<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
      const parsed = parseThreadsJsonScripts(jsonScripts, shortcode);
      const finalized = await finalizeThreadsParsed(parsed, normalizedUrl, { ogDesc, ogTitle, ogImage, userHandle });
      if (finalized) return finalized;
    }
  } catch {}

  // Pass 2: Fast /embed HTML endpoint
  if (shortcode) {
    try {
      const embedBase = normalizedUrl.pathname.replace(/\/+$/, '');
      const embedUrl = `${normalizedUrl.origin}${embedBase}/embed`;
      const { response } = await safeFetch(embedUrl, {
        headers: { Accept: 'text/html,application/xhtml+xml' },
        timeoutMs: 8000,
      });
      if (response.ok) {
        const html = await response.text();
        const vidMatches = [...html.matchAll(/<video[^>]+src=["']([^"']+)["']|<source[^>]+src=["']([^"']+)["']/gi)]
          .map((m) => decodeHtmlEntities(m[1] || m[2]))
          .filter((u) => /^https?:\/\//i.test(u));
        if (vidMatches.length) {
          const res = buildDirectVideoResult({
            url: normalizedUrl.href,
            source: 'Threads',
            title: ogDesc || ogTitle || 'Threads video',
            author: userHandle,
            thumbnail: ogImage,
            variants: vidMatches.map((u) => ({ url: u, width: 0, height: 0 })),
          });
          if (res) return res;
        }
        const imgMatches = [...html.matchAll(/<img[^>]+src=["'](https:\/\/[^"']+(?:cdninstagram|fbcdn)[^"']+)["']/gi)]
          .map((m) => decodeHtmlEntities(m[1]))
          .filter((u) => !isLikelyProfileAvatar(u, 0, 0));
        if (imgMatches.length) {
          const res = buildImageOrGalleryResult({
            url: normalizedUrl.href,
            source: 'Threads',
            title: ogDesc || ogTitle || 'Threads picture',
            author: userHandle,
            items: imgMatches.map((u) => ({ type: 'image', url: u, thumbnail: u, ext: extFromUrl(u, 'jpg') })),
          });
          if (res && res.mediaType === 'image') {
            const head = await probeHeadInfo(res._internal.items[0].url);
            if (head.size) {
              res.items[0].size = head.size;
              res._internal.items[0].size = head.size;
            }
          }
          if (res) return res;
        }
      }
    } catch {}
  }

  // Pass 3: Direct OG video tag
  if (ogVideo) {
    const res = buildDirectVideoResult({
      url: normalizedUrl.href,
      source: 'Threads',
      title: ogDesc || ogTitle || 'Threads video',
      author: userHandle,
      thumbnail: ogImage,
      variants: [{ url: ogVideo, width: 0, height: 0 }],
    });
    if (res) return res;
  }

  // Pass 4: Offscreen Electron Chromium hydration fallback (strictly parses matching JSON first)
  if (typeof browserExtractor === 'function') {
    const pageData = await browserExtractor(normalizedUrl.href, { platform: 'threads', shortcode });
    if (pageData) {
      const parsed = filterBrowserParsedMedia(parseThreadsJsonScripts(pageData.jsonScripts || [], shortcode));
      const finalized = await finalizeThreadsParsed(parsed, normalizedUrl, {
        ogDesc: pageData.ogDesc || ogDesc,
        ogTitle: pageData.ogTitle || ogTitle,
        ogImage: isAllowedBrowserMediaUrl(pageData.ogImage) ? pageData.ogImage : ogImage,
        userHandle,
      });
      if (finalized) return finalized;

      const safeVideos = (pageData.videos || []).filter((v) => v && isAllowedBrowserMediaUrl(v.url));
      if (safeVideos.length) {
        const poster = isAllowedBrowserMediaUrl(safeVideos[0].poster)
          ? safeVideos[0].poster
          : (isAllowedBrowserMediaUrl(pageData.ogImage) ? pageData.ogImage : ogImage);
        const res = buildDirectVideoResult({
          url: normalizedUrl.href,
          source: 'Threads',
          title: pageData.ogDesc || pageData.ogTitle || 'Threads video',
          author: userHandle,
          thumbnail: poster,
          variants: safeVideos.map((v) => ({ url: v.url, width: v.width, height: v.height })),
        });
        if (res) return res;
      }
    }
  }

  // Final fallback: OG image (only if real post image)
  if (ogImage && !isLikelyProfileAvatar(ogImage, 0, 0) && /cdninstagram|fbcdn/i.test(ogImage)) {
    const head = await probeHeadInfo(ogImage);
    return buildImageOrGalleryResult({
      url: normalizedUrl.href,
      source: 'Threads',
      title: ogDesc || ogTitle || 'Threads picture',
      author: userHandle,
      items: [{
        type: 'image',
        url: ogImage,
        thumbnail: ogImage,
        ext: extFromContentType(head.contentType, extFromUrl(ogImage, 'jpg')),
        size: head.size,
      }],
    });
  }

  return null;
}

/* ============================================================================
 * 4. Instagram Photo/Carousel Fallback (when yt-dlp finds no video)
 * ========================================================================== */
async function resolveInstagramPhotos(urlObj, { browserExtractor = null } = {}) {
  const m = urlObj.pathname.match(/\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/i);
  if (!m) return null;
  const code = m[1];
  const embedUrl = `https://www.instagram.com/p/${code}/embed/captioned/`;
  try {
    const { response } = await safeFetch(embedUrl, {
      headers: { Accept: 'text/html,application/xhtml+xml' },
      timeoutMs: 9000,
    });
    if (response.ok) {
      const html = await response.text();
      const imgs = [...html.matchAll(/class="EmbeddedMediaImage"[^>]+src="([^"]+)"|src="([^"]+)"[^>]+class="EmbeddedMediaImage"/gi)]
        .map((hit) => decodeHtmlEntities(hit[1] || hit[2]))
        .filter((u) => /^https?:\/\//i.test(u));
      const userM = html.match(/class="UsernameText"[^>]*>([^<]+)</i);
      const author = userM ? `@${decodeHtmlEntities(userM[1]).trim()}` : '';
      const capM = html.match(/class="Caption"[^>]*>([\s\S]*?)<\/div>/i);
      const caption = capM ? capM[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';

      if (imgs.length) {
        const head = await probeHeadInfo(imgs[0]);
        return buildImageOrGalleryResult({
          url: urlObj.href,
          source: 'Instagram',
          title: caption || `Instagram post ${code}`,
          author,
          items: imgs.map((u, idx) => ({
            type: 'image',
            url: u,
            thumbnail: u,
            ext: idx === 0 ? extFromContentType(head.contentType, extFromUrl(u, 'jpg')) : extFromUrl(u, 'jpg'),
            size: idx === 0 ? head.size : 0,
          })),
        });
      }
    }
  } catch {}

  if (typeof browserExtractor === 'function') {
    const pageData = await browserExtractor(urlObj.href, { platform: 'instagram', shortcode: code });
    if (pageData) {
      const imgs = (pageData.images || []).filter(
        (img) => img && isAllowedBrowserMediaUrl(img.url) && /cdninstagram|fbcdn/i.test(img.url) && !isLikelyProfileAvatar(img.url, img.width, img.height)
      );
      if (imgs.length) {
        return buildImageOrGalleryResult({
          url: urlObj.href,
          source: 'Instagram',
          title: pageData.ogDesc || pageData.ogTitle || `Instagram post ${code}`,
          author: '',
          items: imgs.map((img) => ({
            type: 'image',
            url: img.url,
            thumbnail: img.url,
            ext: extFromUrl(img.url, 'jpg'),
            width: img.width,
            height: img.height,
          })),
        });
      }
    }
  }
  return null;
}

/* ============================================================================
 * 5. Direct Image URL Resolver (copied image links from Pinterest/X/web)
 * ========================================================================== */
async function probeImageSniff(mediaUrl, extraHeaders = {}) {
  try {
    const { response } = await safeFetch(mediaUrl, {
      method: 'GET',
      headers: { ...extraHeaders, Range: 'bytes=0-31' },
      timeoutMs: 4500,
    });
    if (!response.ok) return { size: 0, contentType: '', magicExt: '' };
    const ct = response.headers.get('content-type') || '';
    const cr = response.headers.get('content-range') || '';
    const crMatch = cr.match(/\/(\d+)$/);
    const cl = Number.parseInt(response.headers.get('content-length') || '0', 10);
    const size = crMatch ? Number.parseInt(crMatch[1], 10) : (Number.isFinite(cl) && cl > 0 ? cl : 0);
    let magicExt = '';
    if (response.body) {
      const reader = response.body.getReader();
      const chunks = [];
      let got = 0;
      try {
        while (got < 32) {
          const { done, value } = await reader.read();
          if (done || !value) break;
          chunks.push(Buffer.from(value));
          got += value.length;
        }
      } finally {
        try { await reader.cancel(); } catch {}
      }
      if (chunks.length) {
        magicExt = detectMediaExtFromMagicBytes(Buffer.concat(chunks).subarray(0, 32), 'image');
      }
    }
    return { size: Number.isFinite(size) && size > 0 ? size : 0, contentType: ct, magicExt };
  } catch {
    return { size: 0, contentType: '', magicExt: '' };
  }
}

async function resolveDirectImage(urlObj) {
  const head = await probeHeadInfo(urlObj.href);
  let verifiedExt = strictExtFromContentType(head.contentType, 'image');
  let size = head.size;

  // Reject explicitly non-image responses (e.g. text/html, application/octet-stream without sniffing, image/svg+xml)
  if (head.contentType && !verifiedExt) {
    const baseMime = head.contentType.split(';')[0].trim().toLowerCase();
    if (baseMime !== 'application/octet-stream' && baseMime !== 'binary/octet-stream') {
      return null;
    }
  }

  // If HEAD failed, omitted Content-Type, or returned generic octet-stream, verify via ranged GET + magic bytes
  if (!verifiedExt) {
    const sniff = await probeImageSniff(urlObj.href);
    if (sniff.size && !size) size = sniff.size;
    const sniffCtExt = strictExtFromContentType(sniff.contentType, 'image');
    if (sniff.contentType && !sniffCtExt) {
      const baseMime = sniff.contentType.split(';')[0].trim().toLowerCase();
      if (baseMime !== 'application/octet-stream' && baseMime !== 'binary/octet-stream') {
        return null;
      }
    }
    verifiedExt = sniff.magicExt || sniffCtExt;
  }

  if (!verifiedExt) return null;

  const ext = sanitizeMediaExt(verifiedExt, 'image', extFromUrl(urlObj.href, 'jpg', 'image'));
  const host = urlObj.hostname.toLowerCase();
  const source = host.includes('pinimg.com') ? 'Pinterest'
    : host.includes('twimg.com') ? 'X'
    : host.replace(/^www\./, '');
  const baseName = decodeURIComponent(urlObj.pathname.split('/').filter(Boolean).pop() || 'Image')
    .replace(/\.[a-z0-9]{2,5}$/i, '');

  return buildImageOrGalleryResult({
    url: urlObj.href,
    source,
    title: baseName || `${source} picture`,
    author: '',
    items: [{
      type: 'image',
      url: urlObj.href,
      thumbnail: urlObj.href,
      ext,
      size,
    }],
  });
}

/* ============================================================================
 * Main Router
 * ========================================================================== */
async function resolveSocialMedia(urlObj, options = {}) {
  const platform = detectPlatform(urlObj);
  if (platform === 'x') return resolveX(urlObj);
  if (platform === 'pinterest') return resolvePinterest(urlObj);
  if (platform === 'threads') return resolveThreads(urlObj, options);
  if (platform === 'direct-image') return resolveDirectImage(urlObj);
  return null;
}

module.exports = {
  IMAGE_FORMATS,
  ALLOWED_IMAGE_EXTS,
  ALLOWED_VIDEO_EXTS,
  detectPlatform,
  safeFetch,
  resolveSocialMedia,
  resolveInstagramPhotos,
  sanitizeMediaExt,
  strictExtFromContentType,
  extFromContentType,
  extFromUrl,
  detectMediaExtFromMagicBytes,
};
