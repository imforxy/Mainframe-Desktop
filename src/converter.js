const path = require('node:path');
const { sanitizeFilename } = require('./ytdlp');
const { IMAGE_EXTS } = require('./converters/image');
const { DOCUMENT_EXTS } = require('./converters/document');
const { DATA_EXTS } = require('./converters/data');

const INPUT_VIDEO_EXTS = ['mp4', 'mkv', 'mov', 'webm', 'avi', 'wmv', 'flv', 'm4v', 'ts', 'mpeg', 'mpg', 'ogv', '3gp'];
const INPUT_AUDIO_EXTS = ['mp3', 'wav', 'flac', 'm4a', 'aac', 'ogg', 'opus', 'wma', 'aiff', 'aif'];
const INPUT_IMAGE_EXTS = IMAGE_EXTS;
const INPUT_DOCUMENT_EXTS = DOCUMENT_EXTS;
const INPUT_DATA_EXTS = DATA_EXTS;
const INPUT_EXTS = [
  ...INPUT_VIDEO_EXTS,
  ...INPUT_AUDIO_EXTS,
  ...INPUT_IMAGE_EXTS,
  ...INPUT_DOCUMENT_EXTS,
  ...INPUT_DATA_EXTS,
];

const VIDEO_TIERS = [
  { value: 'high', label: 'High' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'small', label: 'Small' },
];
const AUDIO_LOSSY_TIERS = [
  { value: '320', label: '320k' },
  { value: '192', label: '192k' },
  { value: '128', label: '128k' },
];
const PAGE_TIERS = [
  { value: 'a4', label: 'A4' },
  { value: 'letter', label: 'Letter' },
];
const JSON_TIERS = [
  { value: 'pretty', label: 'Pretty' },
  { value: 'compact', label: 'Compact' },
];
const IMAGE_MAX_SIZES = [0, 1920, 1280, 800];

const FORMATS_BY_CATEGORY = {
  video: {
    mp4: { ext: 'mp4', label: 'MP4', tiers: VIDEO_TIERS, defaultQuality: 'balanced' },
    mkv: { ext: 'mkv', label: 'MKV', tiers: VIDEO_TIERS, defaultQuality: 'balanced' },
    mov: { ext: 'mov', label: 'MOV', tiers: VIDEO_TIERS, defaultQuality: 'balanced' },
    webm: { ext: 'webm', label: 'WEBM', tiers: VIDEO_TIERS, defaultQuality: 'balanced' },
    gif: { ext: 'gif', label: 'GIF', tiers: VIDEO_TIERS, defaultQuality: 'balanced' },
  },
  audio: {
    mp3: { ext: 'mp3', label: 'MP3', tiers: AUDIO_LOSSY_TIERS, defaultQuality: '320' },
    wav: { ext: 'wav', label: 'WAV', tiers: [{ value: 'lossless', label: 'Lossless' }], defaultQuality: 'lossless' },
    flac: { ext: 'flac', label: 'FLAC', tiers: [{ value: 'lossless', label: 'Lossless' }], defaultQuality: 'lossless' },
    m4a: { ext: 'm4a', label: 'M4A', tiers: AUDIO_LOSSY_TIERS, defaultQuality: '320' },
    ogg: { ext: 'ogg', label: 'OGG', tiers: AUDIO_LOSSY_TIERS, defaultQuality: '192' },
  },
  image: {
    png: { ext: 'png', label: 'PNG', tiers: [{ value: 'lossless', label: 'Lossless' }], defaultQuality: 'lossless' },
    jpg: { ext: 'jpg', label: 'JPG', tiers: VIDEO_TIERS, defaultQuality: 'balanced' },
    webp: { ext: 'webp', label: 'WEBP', tiers: VIDEO_TIERS, defaultQuality: 'balanced' },
    avif: { ext: 'avif', label: 'AVIF', tiers: VIDEO_TIERS, defaultQuality: 'balanced' },
    ico: { ext: 'ico', label: 'ICO', tiers: [{ value: 'multi', label: '16–256px' }], defaultQuality: 'multi' },
    bmp: { ext: 'bmp', label: 'BMP', tiers: [{ value: 'lossless', label: 'Lossless' }], defaultQuality: 'lossless' },
    pdf: { ext: 'pdf', label: 'PDF', tiers: PAGE_TIERS, defaultQuality: 'a4' },
  },
  document: {
    pdf: { ext: 'pdf', label: 'PDF', tiers: PAGE_TIERS, defaultQuality: 'a4' },
    docx: { ext: 'docx', label: 'DOCX', tiers: [{ value: 'standard', label: 'Word' }], defaultQuality: 'standard' },
    html: { ext: 'html', label: 'HTML', tiers: [{ value: 'styled', label: 'Styled' }], defaultQuality: 'styled' },
    md: { ext: 'md', label: 'MD', tiers: [{ value: 'gfm', label: 'Markdown' }], defaultQuality: 'gfm' },
    txt: { ext: 'txt', label: 'TXT', tiers: [{ value: 'utf8', label: 'Plain UTF-8' }], defaultQuality: 'utf8' },
  },
  data: {
    xlsx: { ext: 'xlsx', label: 'XLSX', tiers: [{ value: 'styled', label: 'Workbook' }], defaultQuality: 'styled' },
    csv: { ext: 'csv', label: 'CSV', tiers: [{ value: 'utf8', label: 'UTF-8' }], defaultQuality: 'utf8' },
    json: { ext: 'json', label: 'JSON', tiers: JSON_TIERS, defaultQuality: 'pretty' },
    yaml: { ext: 'yaml', label: 'YAML', tiers: [{ value: 'standard', label: 'Standard' }], defaultQuality: 'standard' },
    xml: { ext: 'xml', label: 'XML', tiers: JSON_TIERS, defaultQuality: 'pretty' },
    html: { ext: 'html', label: 'HTML', tiers: [{ value: 'table', label: 'Table' }], defaultQuality: 'table' },
    pdf: { ext: 'pdf', label: 'PDF', tiers: PAGE_TIERS, defaultQuality: 'a4' },
  },
};

// Backwards-compatible flat map for video/audio callers
const FORMATS = { ...FORMATS_BY_CATEGORY.video, ...FORMATS_BY_CATEGORY.audio };

function detectFileFamily(filePath) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  if (INPUT_IMAGE_EXTS.includes(ext)) return 'image';
  if (INPUT_DOCUMENT_EXTS.includes(ext)) return 'document';
  if (INPUT_DATA_EXTS.includes(ext)) return 'data';
  return 'media';
}

function getFormatSpec(category, format) {
  const cat = FORMATS_BY_CATEGORY[category];
  if (!cat || !Object.prototype.hasOwnProperty.call(cat, format)) return null;
  return cat[format];
}

function isValidFormat(category, format) {
  return Boolean(getFormatSpec(category, format));
}

function isValidQuality(category, format, quality) {
  const spec = getFormatSpec(category, format);
  if (!spec) return false;
  return spec.tiers.some((t) => t.value === quality);
}

function isValidImageMaxSize(maxSize) {
  if (maxSize == null || maxSize === '') return true;
  const num = Number(maxSize);
  return Number.isInteger(num) && IMAGE_MAX_SIZES.includes(num);
}

function parseDuration(stderr) {
  const m = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(stderr);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

function parseProbeStderr(stderr, filePath, sizeBytes) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  const baseName = path.basename(filePath, path.extname(filePath));
  const duration = parseDuration(stderr);

  const videoLines = stderr
    .split(/\r?\n/)
    .filter((line) => /Stream #\d+:\d+.*:\s*Video:/i.test(line));
  // Ignore embedded album art cover streams (attached pic) when detecting real video
  const realVideoLine = videoLines.find((line) => !/\(attached pic\)/i.test(line)) || '';
  const audioLine = stderr
    .split(/\r?\n/)
    .find((line) => /Stream #\d+:\d+.*:\s*Audio:/i.test(line)) || '';

  let vcodec = '';
  let width = 0;
  let height = 0;
  let fps = 0;
  if (realVideoLine) {
    const vc = /Video:\s*([a-zA-Z0-9_-]+)/i.exec(realVideoLine);
    if (vc) vcodec = vc[1].toUpperCase();
    const res = /\b(\d{2,5})x(\d{2,5})\b/.exec(realVideoLine);
    if (res) {
      width = Number(res[1]);
      height = Number(res[2]);
    }
    const fpsMatch = /(\d+(?:\.\d+)?)\s*fps\b/i.exec(realVideoLine);
    if (fpsMatch) fps = Math.round(Number(fpsMatch[1]) * 10) / 10;
  }

  let acodec = '';
  let sampleRate = 0;
  if (audioLine) {
    const ac = /Audio:\s*([a-zA-Z0-9_-]+)/i.exec(audioLine);
    if (ac) acodec = ac[1].toUpperCase();
    const sr = /\b(\d{4,6})\s*Hz\b/i.exec(audioLine);
    if (sr) sampleRate = Number(sr[1]);
  }

  const hasVideo = Boolean(realVideoLine);
  const hasAudio = Boolean(audioLine);

  return {
    family: 'media',
    path: filePath,
    name: path.basename(filePath),
    baseName,
    ext: ext.toUpperCase() || 'MEDIA',
    size: sizeBytes,
    duration,
    hasVideo,
    hasAudio,
    kind: hasVideo ? 'video' : 'audio',
    width,
    height,
    fps,
    vcodec,
    acodec,
    sampleRate,
  };
}

function buildFfmpegArgs(inputPath, outputPath, format, quality, probe) {
  const args = [
    '-hide_banner',
    '-loglevel', 'error',
    '-y',
    '-protocol_whitelist', 'file,pipe',
    '-i', inputPath,
  ];

  const x264Crf = { high: '18', balanced: '23', small: '28' }[quality] || '23';
  const vp9Crf = { high: '24', balanced: '31', small: '36' }[quality] || '31';
  const audioBitrate = { '320': '320k', '192': '192k', '128': '128k' }[quality] || '192k';
  const evenScale = ['-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2'];

  switch (format) {
    case 'mp4':
      args.push(
        '-map', '0:v:0',
        ...(probe.hasAudio ? ['-map', '0:a:0?'] : ['-an']),
        ...evenScale,
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', x264Crf,
        '-pix_fmt', 'yuv420p',
        ...(probe.hasAudio ? ['-c:a', 'aac', '-b:a', quality === 'small' ? '128k' : '192k'] : []),
        '-movflags', '+faststart',
      );
      break;

    case 'mkv':
      args.push(
        '-map', '0:v:0',
        ...(probe.hasAudio ? ['-map', '0:a:0?'] : ['-an']),
        ...evenScale,
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', x264Crf,
        '-pix_fmt', 'yuv420p',
        ...(probe.hasAudio ? ['-c:a', 'aac', '-b:a', quality === 'small' ? '128k' : '192k'] : []),
      );
      break;

    case 'mov':
      args.push(
        '-map', '0:v:0',
        ...(probe.hasAudio ? ['-map', '0:a:0?'] : ['-an']),
        ...evenScale,
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', x264Crf,
        '-pix_fmt', 'yuv420p',
        ...(probe.hasAudio ? ['-c:a', 'aac', '-b:a', quality === 'small' ? '128k' : '192k'] : []),
        '-movflags', '+faststart',
      );
      break;

    case 'webm':
      args.push(
        '-map', '0:v:0',
        ...(probe.hasAudio ? ['-map', '0:a:0?'] : ['-an']),
        ...evenScale,
        '-c:v', 'libvpx-vp9',
        '-crf', vp9Crf,
        '-b:v', '0',
        '-row-mt', '1',
        '-deadline', 'good',
        '-cpu-used', '2',
        '-pix_fmt', 'yuv420p',
        ...(probe.hasAudio ? ['-c:a', 'libopus', '-b:a', quality === 'small' ? '96k' : '128k'] : []),
      );
      break;

    case 'gif': {
      const preset = {
        high: { fps: 18, maxW: 720 },
        balanced: { fps: 15, maxW: 540 },
        small: { fps: 12, maxW: 360 },
      }[quality] || { fps: 15, maxW: 540 };
      const vf = `fps=${preset.fps},scale='min(${preset.maxW},iw)':-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;
      args.push('-map', '0:v:0', '-an', '-vf', vf, '-loop', '0');
      break;
    }

    case 'mp3':
      args.push('-vn', '-map', '0:a:0', '-c:a', 'libmp3lame', '-b:a', audioBitrate);
      break;

    case 'wav':
      args.push('-vn', '-map', '0:a:0', '-c:a', 'pcm_s16le');
      break;

    case 'flac':
      args.push('-vn', '-map', '0:a:0', '-c:a', 'flac', '-compression_level', '5');
      break;

    case 'm4a':
      args.push('-vn', '-map', '0:a:0', '-c:a', 'aac', '-b:a', audioBitrate, '-movflags', '+faststart');
      break;

    case 'ogg':
      args.push('-vn', '-map', '0:a:0', '-c:a', 'libvorbis', '-b:a', audioBitrate);
      break;

    default:
      throw new Error('Unsupported output format.');
  }

  args.push('-progress', 'pipe:1', '-nostats', outputPath);
  return args;
}

function createConvertProgressTracker(durationSec, format = '') {
  let lastPercent = 0;
  let speed = '';
  let outTimeSec = 0;
  let hasRealTime = false;

  return function parseLine(rawLine) {
    const line = rawLine.trim();
    if (!line) return null;
    const eq = line.indexOf('=');
    if (eq === -1) return null;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();

    if (key === 'out_time_us') {
      const num = Number.parseFloat(val);
      if (Number.isFinite(num) && num >= 0) {
        outTimeSec = num / 1_000_000;
        hasRealTime = true;
      }
      return null;
    }

    if (key === 'out_time' && !hasRealTime) {
      const m = /^(\d+):(\d{2}):(\d{2}(?:\.\d+)?)$/.exec(val);
      if (m) {
        outTimeSec = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
      }
      return null;
    }

    if (key === 'speed') {
      speed = val && val !== 'N/A' ? val : '';
      return null;
    }

    if (key === 'progress') {
      if (val === 'end') {
        lastPercent = 100;
        return { percent: 100, speed: speed || null, phase: 'finalizing' };
      }
      if (format === 'gif' && outTimeSec <= 0) {
        return { percent: null, speed: null, phase: 'palette' };
      }
      if (durationSec > 0) {
        const raw = (outTimeSec / durationSec) * 100;
        lastPercent = Math.max(lastPercent, Math.min(99, raw));
        return { percent: lastPercent, speed: speed || null, phase: 'converting' };
      }
      return { percent: null, speed: speed || null, phase: 'converting' };
    }

    return null;
  };
}

function outputFilename(baseName, category, format) {
  const spec = getFormatSpec(category, format);
  const safeBase = sanitizeFilename(baseName);
  return `${safeBase}.${spec.ext}`;
}

function errorFromFfmpegStderr(stderr) {
  const lines = String(stderr || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return (lines.at(-1) || '').slice(0, 300);
}

module.exports = {
  INPUT_VIDEO_EXTS,
  INPUT_AUDIO_EXTS,
  INPUT_IMAGE_EXTS,
  INPUT_DOCUMENT_EXTS,
  INPUT_DATA_EXTS,
  INPUT_EXTS,
  FORMATS_BY_CATEGORY,
  FORMATS,
  IMAGE_MAX_SIZES,
  detectFileFamily,
  getFormatSpec,
  isValidFormat,
  isValidQuality,
  isValidImageMaxSize,
  parseProbeStderr,
  buildFfmpegArgs,
  createConvertProgressTracker,
  outputFilename,
  errorFromFfmpegStderr,
};
