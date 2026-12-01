const api = window.mainframe;
const $ = (selector) => document.querySelector(selector);

const els = {
  form: $('#finder'),
  input: $('#url'),
  paste: $('#paste'),
  clear: $('#clear'),
  find: $('#find'),
  message: $('#message'),
  result: $('#result'),
  thumb: $('#thumb'),
  thumbFallback: $('#thumb-fallback'),
  duration: $('#duration'),
  source: $('#source'),
  title: $('#title'),
  author: $('#author'),
  size: $('#size'),
  spec: $('#spec'),
  quality: $('#quality'),
  download: $('#download'),
  cancel: $('#cancel'),
  after: $('#after'),
  openFile: $('#open-file'),
  openFolder: $('#open-folder'),
  recent: $('#recent'),
  theme: $('#theme'),
};

const PLATFORMS = {
  YouTube: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/,
  TikTok: /(^|\.)tiktok\.com$/,
  Instagram: /(^|\.)instagram\.com$/,
  Facebook: /(^|\.)facebook\.com$|(^|\.)fb\.com$|(^|\.)fb\.watch$/,
};

let info = null;
let kind = 'video';
let current = null; // recent entry for the link in `info`
let recentItems = [];
let jobId = null;
let lastSavedId = null;
let lastPercent = 0;

const formatDuration = (seconds) => {
  if (!seconds) return '--:--';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
};

const formatBytes = (bytes) => (bytes >= 1024 ** 3
  ? `${(bytes / 1024 ** 3).toFixed(2)} GB`
  : `${(bytes / 1024 ** 2).toFixed(1)} MB`);

const formatSpeed = (bps) => (bps >= 1024 ** 2
  ? `${(bps / 1024 ** 2).toFixed(1)} MB/s`
  : `${(bps / 1024).toFixed(0)} KB/s`);

const errorText = (err) => err.message
  .replace(/^Error invoking remote method '[^']+': (Error: )?/, '');

function validate(raw) {
  const text = raw.trim();
  if (!text) return 'Paste a link first.';
  try {
    const url = new URL(text);
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.')) return null;
  } catch {}
  return 'That does not look like a video link.';
}

function setMessage(text, isError = false) {
  els.message.textContent = text;
  els.message.classList.toggle('error', isError);
}

function renderRecent() {
  els.recent.replaceChildren(...recentItems.map((item) => {
    const li = document.createElement('li');
    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = item.title;
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = formatDuration(item.duration);
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = item.status;
    li.append(title, meta, badge);
    return li;
  }));
}

function setStatus(status) {
  if (!current) return;
  current.status = status;
  renderRecent();
}

function resetDownloadButton(label = 'Download') {
  els.download.textContent = label;
  els.download.disabled = false;
  els.cancel.hidden = true;
}

function stopCurrentJob() {
  if (jobId) api.cancel(jobId);
  jobId = null;
  lastPercent = 0;
  els.after.hidden = true;
  lastSavedId = null;
  resetDownloadButton();
}

function updateSpec() {
  const quality = els.quality.value;
  const bytes = kind === 'video' ? info.sizes.video[quality] : info.sizes.audio[quality];
  els.size.textContent = bytes ? `~${formatBytes(bytes)}` : 'Size unknown';
  els.spec.textContent = kind === 'video' ? `${quality} MP4` : `${quality} kbps MP3`;
}

function setKind(next) {
  kind = next;
  const options = kind === 'video'
    ? info.qualities.map((q) => [q.value, q.label])
    : info.bitrates.map((b) => [b, `${b} kbps`]);
  els.quality.replaceChildren(...options.map(([value, label]) => new Option(label, value)));
  els.quality.value = kind === 'video' ? info.defaultQuality : '320';
  updateSpec();
}

function showResult() {
  els.result.hidden = false;
  els.thumb.hidden = !info.thumbnail;
  els.thumbFallback.hidden = !!info.thumbnail;
  els.thumb.src = info.thumbnail;
  els.duration.textContent = formatDuration(info.duration);
  els.source.textContent = info.source;
  els.title.textContent = info.title;
  els.author.textContent = info.author;
  setKind(kind);
}

function onThumbError() {
  els.thumb.hidden = true;
  els.thumbFallback.hidden = false;
}

async function startDownload() {
  if (!info || jobId) return;
  lastSavedId = null;
  els.after.hidden = true;
  setStatus('Working');
  els.download.textContent = 'Preparing stream';
  els.download.disabled = true;
  els.cancel.hidden = false;
  try {
    jobId = await api.start({
      url: info.url,
      kind,
      quality: els.quality.value,
      title: info.title,
    });
  } catch (err) {
    setStatus('Failed');
    setMessage(errorText(err), true);
    resetDownloadButton();
  }
}

els.input.addEventListener('input', () => {
  const text = els.input.value.trim();
  els.paste.hidden = !!text;
  els.clear.hidden = !text;
  let host = '';
  try {
    host = new URL(text).hostname;
  } catch {}
  for (const badge of document.querySelectorAll('[data-platform]')) {
    badge.classList.toggle('active', !!host && PLATFORMS[badge.dataset.platform].test(host));
  }
});

els.paste.addEventListener('click', async () => {
  els.input.value = await api.readClipboard();
  els.input.dispatchEvent(new Event('input'));
});

els.clear.addEventListener('click', () => {
  els.input.value = '';
  els.input.dispatchEvent(new Event('input'));
  setMessage('');
});

els.form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const error = validate(els.input.value);
  if (error) return setMessage(error, true);

  stopCurrentJob();
  els.find.disabled = true;
  els.find.textContent = 'Finding';
  setMessage('Reading link');
  try {
    info = await api.resolve(els.input.value.trim());
    current = { title: info.title, duration: info.duration, status: 'Ready' };
    recentItems = [current, ...recentItems].slice(0, 3);
    renderRecent();
    showResult();
    setMessage('');
  } catch (err) {
    info = null;
    els.result.hidden = true;
    setMessage(errorText(err), true);
  } finally {
    els.find.disabled = false;
    els.find.textContent = 'Find';
  }
});

document.querySelectorAll('input[name="kind"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    if (!info) return;
    stopCurrentJob();
    setKind(radio.value);
  });
});

els.quality.addEventListener('change', () => {
  if (!info) return;
  stopCurrentJob();
  updateSpec();
});

els.download.addEventListener('click', startDownload);

els.cancel.addEventListener('click', () => {
  if (!jobId) return;
  stopCurrentJob();
  setStatus('Ready');
});

els.openFile.addEventListener('click', () => lastSavedId && api.openFile(lastSavedId));
els.openFolder.addEventListener('click', () => lastSavedId && api.openFolder(lastSavedId));

api.on('job:progress', ({ id, percent, speed }) => {
  if (id !== jobId) return;
  lastPercent = Math.max(lastPercent, percent);
  const whole = Math.floor(lastPercent);
  els.download.textContent = `Downloading ${whole}%${speed ? ` · ${formatSpeed(speed)}` : ''}`;
  setStatus(`${whole}%`);
});

api.on('job:done', ({ id, name }) => {
  if (id !== jobId) return;
  jobId = null;
  lastSavedId = id;
  resetDownloadButton('Save again');
  els.after.hidden = false;
  setStatus('Saved');
  setMessage(`Saved ${name}`);
});

api.on('job:failed', ({ id, message }) => {
  if (id !== jobId) return;
  jobId = null;
  resetDownloadButton();
  setStatus('Failed');
  setMessage(message, true);
});

els.theme.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('mainframe-theme', next);
});

document.documentElement.dataset.theme = localStorage.getItem('mainframe-theme') || 'light';
