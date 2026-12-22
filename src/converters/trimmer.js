const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

function killTree(child) {
  if (!child || !child.pid) return;
  if (process.platform === 'win32') {
    const taskkill = process.env.SystemRoot
      ? path.join(process.env.SystemRoot, 'System32', 'taskkill.exe')
      : 'taskkill';
    try {
      spawnSync(taskkill, ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
    } catch {}
  } else {
    try { child.kill('SIGKILL'); } catch {}
  }
}
const { sanitizeFilename } = require('../ytdlp');
const {
  INPUT_VIDEO_EXTS,
  INPUT_AUDIO_EXTS,
  createConvertProgressTracker,
  errorFromFfmpegStderr,
} = require('../converter');

const TRIMMER_EXTS = [...INPUT_VIDEO_EXTS, ...INPUT_AUDIO_EXTS];
const TRIM_MODES = ['fast', 'accurate'];
const TRIM_OUTPUT_FORMATS = ['same', 'mp4', 'mp3', 'wav', 'm4a'];
const FADE_OPTIONS = [0, 0.5, 1, 2];
const MIN_VOLUME_DB = -24;
const MAX_VOLUME_DB = 18;

function isSupportedTrimFile(filePath) {
  const ext = path.extname(filePath).replace(/^\./, '').toLowerCase();
  return TRIMMER_EXTS.includes(ext);
}

function isValidTrimMode(mode) {
  return TRIM_MODES.includes(mode);
}

function isValidOutputFormat(fmt) {
  return TRIM_OUTPUT_FORMATS.includes(fmt);
}

function clampVolumeDb(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.max(MIN_VOLUME_DB, Math.min(MAX_VOLUME_DB, Math.round(num * 2) / 2));
}

function clampFadeSec(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(10, Math.round(num * 10) / 10);
}

function resolveTrimOutputExt(probe, outputFormat = 'same') {
  if (outputFormat && outputFormat !== 'same') return outputFormat;
  const srcExt = String(probe.ext || '').toLowerCase();
  if (probe.hasVideo) {
    if (['mp4', 'mkv', 'mov', 'webm'].includes(srcExt)) return srcExt;
    return 'mp4';
  }
  if (['mp3', 'wav', 'flac', 'm4a', 'ogg', 'opus'].includes(srcExt)) return srcExt;
  return 'mp3';
}

function trimOutputFilename(baseName, ext) {
  return `${sanitizeFilename(baseName)}_trim.${ext}`;
}

function buildAudioFilterChain({ volumeDb = 0, normalize = false, fadeInSec = 0, fadeOutSec = 0, clipDuration = 0 }) {
  const filters = [];

  if (normalize) {
    // Single-pass EBU R128 loudness normalization
    filters.push('loudnorm=I=-16:TP=-1.5:LRA=11');
  }

  if (volumeDb !== 0) {
    const dbStr = Number(volumeDb).toFixed(1).replace(/\.0$/, '');
    filters.push(`volume=${dbStr}dB`);
    if (volumeDb > 0) {
      // Prevent harsh digital clipping when boosting quiet audio
      filters.push('alimiter=limit=0.98:attack=5:release=50');
    }
  }

  const maxFade = Math.max(0, clipDuration / 2 - 0.05);
  const fIn = Math.min(fadeInSec, maxFade);
  const fOut = Math.min(fadeOutSec, maxFade);

  if (fIn > 0.05) {
    filters.push(`afade=t=in:st=0:d=${fIn.toFixed(2)}`);
  }
  if (fOut > 0.05 && clipDuration > fOut) {
    const outStart = Math.max(0, clipDuration - fOut);
    filters.push(`afade=t=out:st=${outStart.toFixed(2)}:d=${fOut.toFixed(2)}`);
  }

  return filters.join(',');
}

function audioEncodeArgsForExt(ext) {
  switch (ext) {
    case 'mp3':
      return ['-c:a', 'libmp3lame', '-b:a', '256k'];
    case 'wav':
      return ['-c:a', 'pcm_s16le'];
    case 'flac':
      return ['-c:a', 'flac', '-compression_level', '5'];
    case 'ogg':
      return ['-c:a', 'libvorbis', '-b:a', '224k'];
    case 'opus':
      return ['-c:a', 'libopus', '-b:a', '160k'];
    case 'webm':
      return ['-c:a', 'libopus', '-b:a', '128k'];
    case 'm4a':
    case 'mp4':
    case 'mov':
    case 'mkv':
    default:
      return ['-c:a', 'aac', '-b:a', '192k'];
  }
}

function buildTrimFfmpegArgs({
  probe,
  outputPath,
  outExt,
  startSec,
  endSec,
  mode = 'fast',
  volumeDb = 0,
  mute = false,
  normalize = false,
  fadeInSec = 0,
  fadeOutSec = 0,
}) {
  const clipDuration = Math.max(0.1, endSec - startSec);
  const isAudioOutput = ['mp3', 'wav', 'flac', 'm4a', 'ogg', 'opus'].includes(outExt);
  if (isAudioOutput && !probe.hasAudio) {
    throw new Error('This file has no audio stream.');
  }
  const keepVideo = Boolean(probe.hasVideo) && !isAudioOutput;
  const keepAudio = Boolean(probe.hasAudio) && !(mute && keepVideo);

  if (!keepVideo && !keepAudio) {
    throw new Error('Cannot mute an audio-only export.');
  }

  const audioFilter = keepAudio
    ? buildAudioFilterChain({ volumeDb, normalize, fadeInSec, fadeOutSec, clipDuration })
    : '';

  const srcExt = String(probe.ext || '').toLowerCase();
  const sameContainer = srcExt === outExt;
  const needsAudioEncode = keepAudio && (Boolean(audioFilter) || !sameContainer || mode === 'accurate');
  const needsVideoEncode = keepVideo && (mode === 'accurate' || !sameContainer);

  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-protocol_whitelist', 'file,pipe'];

  // Fast input seek before -i when copying video or doing accurate seek cleanly
  if (startSec > 0) {
    args.push('-ss', startSec.toFixed(3));
  }
  args.push('-i', probe.path);
  args.push('-t', clipDuration.toFixed(3));

  if (keepVideo) {
    args.push('-map', '0:v:0');
    if (needsVideoEncode) {
      if (outExt === 'webm') {
        args.push(
          '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
          '-c:v', 'libvpx-vp9', '-crf', '26', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2',
          '-pix_fmt', 'yuv420p',
        );
      } else {
        args.push(
          '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
          '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
        );
      }
    } else {
      // Stream copy preserves 100% original video quality even when adjusting audio dB/volume!
      args.push('-c:v', 'copy');
    }
  } else {
    args.push('-vn');
  }

  if (keepAudio) {
    args.push('-map', '0:a:0?');
    if (audioFilter) {
      args.push('-af', audioFilter);
    }
    if (needsAudioEncode) {
      args.push(...audioEncodeArgsForExt(outExt));
    } else {
      args.push('-c:a', 'copy');
    }
  } else {
    args.push('-an');
  }

  if (outExt === 'mp4' || outExt === 'mov' || outExt === 'm4a') {
    args.push('-movflags', '+faststart');
  }
  if (!needsVideoEncode) {
    args.push('-avoid_negative_ts', 'make_zero');
  }

  args.push('-progress', 'pipe:1', '-nostats', outputPath);
  return { args, clipDuration, videoCopied: keepVideo && !needsVideoEncode };
}

function trimMedia({
  ffmpegPath,
  probe,
  outputPath,
  outExt,
  startSec,
  endSec,
  mode = 'fast',
  volumeDb = 0,
  mute = false,
  normalize = false,
  fadeInSec = 0,
  fadeOutSec = 0,
  onProgress,
  onSpawn,
}) {
  const duration = Number(probe.duration) || 0;
  const cleanStart = Math.max(0, Number(startSec) || 0);
  const cleanEnd = duration > 0
    ? Math.min(duration, Number(endSec) || duration)
    : Number(endSec) || 0;

  if (cleanEnd - cleanStart < 0.1) {
    return Promise.reject(new Error('End time must be at least 0.1 seconds after start time.'));
  }

  const { args, clipDuration } = buildTrimFfmpegArgs({
    probe,
    outputPath,
    outExt,
    startSec: cleanStart,
    endSec: cleanEnd,
    mode,
    volumeDb: clampVolumeDb(volumeDb),
    mute: Boolean(mute),
    normalize: Boolean(normalize),
    fadeInSec: clampFadeSec(fadeInSec),
    fadeOutSec: clampFadeSec(fadeOutSec),
  });

  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, args, { windowsHide: true });
    if (onSpawn) onSpawn(child);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    const tracker = createConvertProgressTracker(clipDuration, outExt);
    let pending = '';
    let stderr = '';
    let spawnErr = null;

    onProgress?.(null, 'trimming', null);

    child.stdout.on('data', (chunk) => {
      const lines = (pending + chunk).split(/\r?\n/);
      pending = lines.pop();
      for (const line of lines) {
        const p = tracker(line);
        if (!p) continue;
        onProgress?.(
          typeof p.percent === 'number' ? Math.min(99, p.percent) : null,
          'trimming',
          p.speed,
        );
      }
    });
    child.stderr.on('data', (chunk) => {
      stderr = (stderr + chunk).slice(-4000);
    });
    child.on('error', (err) => { spawnErr = err; });
    child.on('close', (code) => {
      if (spawnErr) {
        return reject(new Error(spawnErr.code === 'ENOENT' ? 'ffmpeg is missing. Run npm run fetch-binaries.' : spawnErr.message));
      }
      if (code !== 0 || !fs.existsSync(outputPath)) {
        return reject(new Error(errorFromFfmpegStderr(stderr) || 'Trimming failed.'));
      }
      resolve({ clipDuration });
    });
  });
}

function extractWaveformAndLoudness(ffmpegPath, filePath, durationSec = 0, bins = 160, { onSpawn } = {}) {
  return new Promise((resolve) => {
    // Lower sample rate for long recordings so even 2-hour movies stay fast & lightweight
    const sampleRate = durationSec > 1800 ? 1000 : (durationSec > 300 ? 2000 : 4000);
    const args = [
      '-hide_banner',
      '-loglevel', 'error',
      '-protocol_whitelist', 'file,pipe',
      '-i', filePath,
      '-vn',
      '-map', '0:a:0',
      '-ac', '1',
      '-ar', String(sampleRate),
      '-f', 's16le',
      'pipe:1',
    ];
    const child = spawn(ffmpegPath, args, { windowsHide: true });
    if (onSpawn) onSpawn(child);
    const chunks = [];
    let totalBytes = 0;
    const maxBytes = 24 * 1024 * 1024; // Safety cap (~1h @ 4kHz)
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => {
      killTree(child);
      finish(null);
    }, 15_000);

    child.stdout.on('data', (chunk) => {
      if (totalBytes < maxBytes) {
        chunks.push(chunk);
        totalBytes += chunk.length;
      }
    });
    child.on('error', () => finish(null));
    child.on('close', (code) => {
      if (code !== 0 || totalBytes < 4) return finish(null);
      try {
        const buf = Buffer.concat(chunks, totalBytes);
        const totalSamples = Math.floor(buf.length / 2);
        if (totalSamples < 10) return finish(null);

        const binCount = Math.max(32, Math.min(240, bins));
        const rawPeaks = new Float32Array(binCount);
        const samplesPerBin = totalSamples / binCount;
        let globalMax = 0;
        let sumSq = 0;
        let samplesVisited = 0;

        for (let b = 0; b < binCount; b++) {
          const s0 = Math.floor(b * samplesPerBin);
          const s1 = Math.min(totalSamples, Math.max(s0 + 1, Math.floor((b + 1) * samplesPerBin)));
          let binPeak = 0;
          // Sample stride keeps processing under ~15ms even for millions of samples
          const stride = Math.max(1, Math.floor((s1 - s0) / 128));
          for (let i = s0; i < s1; i += stride) {
            const v = Math.abs(buf.readInt16LE(i * 2)) / 32768;
            if (v > binPeak) binPeak = v;
            sumSq += v * v;
            samplesVisited += 1;
          }
          rawPeaks[b] = binPeak;
          if (binPeak > globalMax) globalMax = binPeak;
        }

        const rms = Math.sqrt(sumSq / Math.max(1, samplesVisited));
        const meanDb = rms > 1e-6 ? Math.round(20 * Math.log10(rms) * 10) / 10 : -60;
        const peakDb = globalMax > 1e-6 ? Math.round(20 * Math.log10(globalMax) * 10) / 10 : -60;

        // Preserve true amplitude relative to full scale (0..1) so waveform reflects real loudness
        const peaks = Array.from(rawPeaks, (v) => Math.round(Math.min(1, v) * 1000) / 1000);
        finish({ peaks, meanDb, peakDb });
      } catch {
        finish(null);
      }
    });
  });
}

module.exports = {
  TRIMMER_EXTS,
  TRIM_MODES,
  TRIM_OUTPUT_FORMATS,
  FADE_OPTIONS,
  MIN_VOLUME_DB,
  MAX_VOLUME_DB,
  isSupportedTrimFile,
  isValidTrimMode,
  isValidOutputFormat,
  clampVolumeDb,
  clampFadeSec,
  resolveTrimOutputExt,
  trimOutputFilename,
  buildAudioFilterChain,
  buildTrimFfmpegArgs,
  extractWaveformAndLoudness,
  trimMedia,
};
