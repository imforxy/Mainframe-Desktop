const VIDEO_TIERS = [2160, 1440, 1080, 720];
const AUDIO_BITRATES = [320, 192, 128];
const TIER_LABELS = { 2160: '4K', 1440: '2K' };
const DL_LINE = /^dl:([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|(.*)$/;
const PP_LINE = /^pp:([^|]*)\|(.*)$/;

function videoArgs(height) {
  const cap = `[height<=${height}]`;
  return [
    '-f',
    `bv*${cap}[ext=mp4][protocol^=http]+ba[ext=m4a][protocol^=http]/bv*${cap}[ext=mp4]+ba[ext=m4a]/bv*${cap}+ba/b${cap}[ext=mp4]/b${cap}/b`,
    '--merge-output-format', 'mp4',
  ];
}

function audioArgs(bitrate) {
  return ['-f', 'ba/b', '-x', '--audio-format', 'mp3', '--audio-quality', `${bitrate}K`];
}

function commonArgs(ffmpegPath) {
  return [
    '--ignore-config', '--no-playlist', '--no-warnings', '--no-mtime', '--no-color', '--newline', '--progress',
    '--concurrent-fragments', '4', '--retries', '10', '--fragment-retries', '10',
    '--socket-timeout', '20', '--max-filesize', '2G',
    '--progress-template', 'download:dl:%(progress.status)s|%(info.vcodec)s|%(info.acodec)s|%(progress.fragment_index)s|%(progress.fragment_count)s|%(progress._percent_str)s|%(progress.speed)s',
    '--progress-template', 'postprocess:pp:%(progress.status)s|%(progress.postprocessor)s',
    '--ffmpeg-location', ffmpegPath,
  ];
}

function bytesFor(format, duration) {
  if (format.filesize) return format.filesize;
  if (format.filesize_approx) return format.filesize_approx;
  return Math.round((format.tbr || format.vbr || format.abr || 0) * 125 * duration);
}

function formatSourceName(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const lower = s.toLowerCase();
  if (lower === 'twitter' || lower.startsWith('twitter:')) return 'X';
  if (lower === 'pinterest' || lower === 'pinterestcollection') return 'Pinterest';
  if (lower === 'youtube') return 'YouTube';
  if (lower === 'tiktok') return 'TikTok';
  if (lower.startsWith('instagram')) return 'Instagram';
  if (lower.startsWith('facebook')) return 'Facebook';
  return s;
}

function summarize(info) {
  const formats = info.formats ?? [];
  const duration = info.duration ?? 0;
  const videos = formats.filter((f) => f.vcodec && f.vcodec !== 'none' && f.height);
  const audios = formats.filter((f) => f.acodec && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none'));
  const maxHeight = Math.max(0, ...videos.map((f) => f.height));
  const tiers = VIDEO_TIERS.filter((h) => h <= maxHeight);
  const heights = tiers.length ? tiers : [720];

  const isDirectHttp = (f) => /^https?$/.test(f.protocol || '');
  const bestVideo = (h) => videos
    .filter((f) => f.height <= h)
    .sort((a, b) =>
      b.height - a.height
      || (b.ext === 'mp4') - (a.ext === 'mp4')
      || isDirectHttp(b) - isDirectHttp(a)
      || (b.tbr || 0) - (a.tbr || 0))[0];
  const bestAudio = audios
    .slice()
    .sort((a, b) =>
      (b.ext === 'm4a') - (a.ext === 'm4a')
      || isDirectHttp(b) - isDirectHttp(a)
      || (b.abr || b.tbr || 0) - (a.abr || a.tbr || 0))[0];

  const videoSizes = {};
  for (const h of heights) {
    const v = bestVideo(h);
    const a = bestAudio;
    videoSizes[`${h}p`] = (v ? bytesFor(v, duration) : 0) + (a ? bytesFor(a, duration) : 0);
  }
  const audioSizes = Object.fromEntries(AUDIO_BITRATES.map((b) => [String(b), Math.round(b * 125 * duration)]));

  return {
    mediaType: 'video',
    title: info.title || 'Untitled',
    author: info.uploader || info.channel || '',
    duration,
    thumbnail: info.thumbnail || '',
    source: formatSourceName(info.extractor_key || info.extractor || ''),
    qualities: heights.map((h) => ({ value: `${h}p`, label: TIER_LABELS[h] ? `${h}p (${TIER_LABELS[h]})` : `${h}p` })),
    defaultQuality: heights.includes(1080) ? '1080p' : `${heights[0]}p`,
    bitrates: AUDIO_BITRATES.map(String),
    sizes: { video: videoSizes, audio: audioSizes },
  };
}

function createProgressTracker(kind) {
  let streamIndex = 0;
  let streamFinished = false;
  let dualStream = false;
  let lastPercent = 0;

  return function parseLine(rawLine) {
    const line = rawLine.trim();

    const pp = PP_LINE.exec(line);
    if (pp) {
      const status = pp[1].trim();
      const processor = pp[2].trim();
      if (status === 'finished') return null;
      const isMerge = /merge|remux/i.test(processor);
      const isAudio = /audio/i.test(processor) || kind === 'audio';
      const phase = isMerge ? 'merging' : isAudio ? 'converting' : 'processing';
      lastPercent = Math.max(lastPercent, kind === 'audio' ? 92 : 96);
      return { percent: lastPercent, speed: null, phase };
    }

    const dl = DL_LINE.exec(line);
    if (!dl) return null;

    const status = dl[1].trim();
    const vcodec = dl[2].trim();
    const acodec = dl[3].trim();
    const fragIdx = Number.parseInt(dl[4], 10);
    const fragCount = Number.parseInt(dl[5], 10);
    const parsedPct = Number.parseFloat(dl[6].replace('%', ''));

    let rawPercent;
    if (status === 'finished') {
      rawPercent = 100;
    } else if (Number.isFinite(fragCount) && fragCount > 1) {
      // Fragmented HLS/DASH streams report 100% for the tiny fragment 0 init segment.
      // Track smooth stream progress via fragment_index / fragment_count instead.
      rawPercent = Number.isFinite(fragIdx) && fragIdx > 0
        ? Math.min(99.5, ((fragIdx - 0.5) / fragCount) * 100)
        : 0;
    } else if (Number.isFinite(parsedPct)) {
      rawPercent = Math.min(99.9, Math.max(0, parsedPct));
    } else {
      return null;
    }

    const rawSpeed = Number.parseFloat(dl[7]);
    const speed = Number.isFinite(rawSpeed) && status === 'downloading' ? rawSpeed : null;

    if (status === 'downloading' && streamFinished) {
      streamIndex += 1;
      streamFinished = false;
    }

    const hasVideo = vcodec && vcodec !== 'none' && vcodec !== 'NA';
    const hasAudio = acodec && acodec !== 'none' && acodec !== 'NA';
    if (kind === 'video' && ((hasVideo && !hasAudio) || (hasAudio && !hasVideo) || streamIndex > 0)) {
      dualStream = true;
    }

    let mapped;
    let phase = 'downloading';

    if (kind === 'audio') {
      mapped = rawPercent * 0.85;
      phase = 'downloading-audio';
    } else if (dualStream) {
      if (streamIndex === 0) {
        mapped = rawPercent * 0.85;
        phase = 'downloading-video';
      } else {
        mapped = 85 + rawPercent * 0.10;
        phase = 'downloading-audio';
      }
    } else {
      mapped = rawPercent * 0.95;
      phase = 'downloading';
    }

    if (status === 'finished') {
      streamFinished = true;
      if (kind === 'audio') {
        phase = 'converting';
      } else if (dualStream && streamIndex === 0) {
        phase = 'downloading-audio';
      } else {
        phase = dualStream ? 'merging' : 'processing';
      }
    }

    lastPercent = Math.max(lastPercent, Math.min(99, mapped));
    return { percent: lastPercent, speed, phase };
  };
}

function errorFromStderr(stderr) {
  const last = stderr.split(/\r?\n/).filter((line) => line.includes('ERROR:')).at(-1);
  return last ? last.slice(last.indexOf('ERROR:') + 6).trim().slice(0, 300) : '';
}

const WINDOWS_RESERVED_RE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i;

function sanitizeFilename(name) {
  let cleaned = String(name)
    .replace(/[\\/:*?"<>|\r\n\x00-\x1f]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '')
    .slice(0, 120);
  if (!cleaned) return 'download';
  if (WINDOWS_RESERVED_RE.test(cleaned)) {
    cleaned = `_${cleaned}`.slice(0, 120);
  }
  return cleaned;
}

module.exports = {
  VIDEO_TIERS,
  AUDIO_BITRATES,
  videoArgs,
  audioArgs,
  commonArgs,
  summarize,
  createProgressTracker,
  errorFromStderr,
  sanitizeFilename,
};

