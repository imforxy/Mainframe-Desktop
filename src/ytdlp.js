const VIDEO_TIERS = [2160, 1440, 1080, 720];
const AUDIO_BITRATES = [320, 192, 128];
const TIER_LABELS = { 2160: '4K', 1440: '2K' };
const PROGRESS_LINE = /^dl:\s*([\d.]+)%\|(.*)$/;

function videoArgs(height) {
  const cap = `[height<=${height}]`;
  return [
    '-f', `bv*${cap}[ext=mp4]+ba[ext=m4a]/bv*${cap}+ba/b${cap}[ext=mp4]/b${cap}/b`,
    '--merge-output-format', 'mp4',
  ];
}

function audioArgs(bitrate) {
  return ['-f', 'ba/b', '-x', '--audio-format', 'mp3', '--audio-quality', `${bitrate}K`];
}

function commonArgs(ffmpegPath) {
  return [
    '--no-playlist', '--no-warnings', '--no-mtime', '--newline',
    '--concurrent-fragments', '4', '--retries', '10', '--fragment-retries', '10',
    '--socket-timeout', '20', '--max-filesize', '2G',
    '--progress-template', 'dl:%(progress._percent_str)s|%(progress.speed)s',
    '--ffmpeg-location', ffmpegPath,
  ];
}

function bytesFor(format, duration) {
  if (format.filesize) return format.filesize;
  if (format.filesize_approx) return format.filesize_approx;
  return Math.round((format.tbr || format.vbr || format.abr || 0) * 125 * duration);
}

function summarize(info) {
  const formats = info.formats ?? [];
  const duration = info.duration ?? 0;
  const videos = formats.filter((f) => f.vcodec && f.vcodec !== 'none' && f.height);
  const audios = formats.filter((f) => f.acodec && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none'));
  const maxHeight = Math.max(0, ...videos.map((f) => f.height));
  const tiers = VIDEO_TIERS.filter((h) => h <= maxHeight);
  const heights = tiers.length ? tiers : [720];

  const bestVideo = (h) => videos
    .filter((f) => f.height <= h)
    .sort((a, b) => b.height - a.height || (b.ext === 'mp4') - (a.ext === 'mp4') || (b.tbr || 0) - (a.tbr || 0))[0];
  const bestAudio = audios
    .slice()
    .sort((a, b) => (b.ext === 'm4a') - (a.ext === 'm4a') || (b.abr || b.tbr || 0) - (a.abr || a.tbr || 0))[0];

  const videoSizes = {};
  for (const h of heights) {
    const v = bestVideo(h);
    const a = bestAudio;
    videoSizes[`${h}p`] = (v ? bytesFor(v, duration) : 0) + (a ? bytesFor(a, duration) : 0);
  }
  const audioSizes = Object.fromEntries(AUDIO_BITRATES.map((b) => [String(b), Math.round(b * 125 * duration)]));

  return {
    title: info.title || 'Untitled',
    author: info.uploader || info.channel || '',
    duration,
    thumbnail: info.thumbnail || '',
    source: info.extractor_key || info.extractor || '',
    qualities: heights.map((h) => ({ value: `${h}p`, label: TIER_LABELS[h] ? `${h}p (${TIER_LABELS[h]})` : `${h}p` })),
    defaultQuality: heights.includes(1080) ? '1080p' : `${heights[0]}p`,
    bitrates: AUDIO_BITRATES.map(String),
    sizes: { video: videoSizes, audio: audioSizes },
  };
}

function parseProgress(line) {
  const match = PROGRESS_LINE.exec(line.trim());
  if (!match) return null;
  const percent = Math.min(100, Number.parseFloat(match[1]));
  if (!Number.isFinite(percent)) return null;
  const speed = Number.parseFloat(match[2]);
  return { percent, speed: Number.isFinite(speed) ? speed : null };
}

function errorFromStderr(stderr) {
  const last = stderr.split(/\r?\n/).filter((line) => line.includes('ERROR:')).at(-1);
  return last ? last.slice(last.indexOf('ERROR:') + 6).trim().slice(0, 300) : '';
}

function sanitizeFilename(name) {
  const cleaned = String(name)
    .replace(/[\\/:*?"<>|\r\n\x00-\x1f]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '')
    .slice(0, 120);
  return cleaned || 'download';
}

module.exports = {
  VIDEO_TIERS,
  AUDIO_BITRATES,
  videoArgs,
  audioArgs,
  commonArgs,
  summarize,
  parseProgress,
  errorFromStderr,
  sanitizeFilename,
};
