const api = window.mainframe;
const $ = (selector) => document.querySelector(selector);

const els = {
  canvas: $('#ascii-bg'),
  form: $('#finder'),
  input: $('#url'),
  paste: $('#paste'),
  clear: $('#clear'),
  find: $('#find'),
  findLabel: $('#find .btn-label'),
  message: $('#message'),
  windowBody: $('#window-body'),
  windowStatus: $('#window-status'),
  windowStatusText: $('#window-status-text'),
  windowFormats: $('#window-formats'),
  modeTabs: $('#tab-downloader')?.parentElement,
  tabDownloader: $('#tab-downloader'),
  tabConverter: $('#tab-converter'),
  panelDownloader: $('#panel-downloader'),
  panelConverter: $('#panel-converter'),
  convertBody: $('#convert-body'),
  convertDropzone: $('#convert-dropzone'),
  convertChoose: $('#convert-choose'),
  convertMessage: $('#convert-message'),
  convertCard: $('#convert-card'),
  convertBadge: $('#convert-badge'),
  convertExt: $('#convert-ext'),
  convertKindLabel: $('#convert-kind-label'),
  convertName: $('#convert-name'),
  convertMeta: $('#convert-meta'),
  convertSize: $('#convert-size'),
  convertSpec: $('#convert-spec'),
  convertChange: $('#convert-change'),
  convertClear: $('#convert-clear'),
  convertCategoryGroup: $('#convert-category-group'),
  convertCatVideoLabel: $('#convert-cat-video-label'),
  convertCatAudioLabel: $('#convert-cat-audio-label'),
  convertQualityLabel: $('#convert-quality-label'),
  convertQuality: $('#convert-quality'),
  convertFormats: $('#convert-formats'),
  convertStart: $('#convert-start'),
  convertStartLabel: $('#convert-start .btn-label'),
  convertCancel: $('#convert-cancel'),
  convertAfter: $('#convert-after'),
  convertOpenFile: $('#convert-open-file'),
  convertOpenFolder: $('#convert-open-folder'),
  result: $('#result'),
  thumb: $('#thumb'),
  thumbFallback: $('#thumb-fallback'),
  duration: $('#duration'),
  source: $('#source'),
  title: $('#title'),
  author: $('#author'),
  size: $('#size'),
  spec: $('#spec'),
  qualityLabel: $('#quality-label'),
  quality: $('#quality'),
  download: $('#download'),
  downloadLabel: $('#download .btn-label'),
  cancel: $('#cancel'),
  after: $('#after'),
  openFile: $('#open-file'),
  openFolder: $('#open-folder'),
  recentSection: $('#recent-section'),
  recent: $('#recent'),
  theme: $('#theme'),
  saveDir: $('#save-dir'),
  saveDirName: $('#save-dir-name'),
  appWindow: $('#app-window'),
  pipeline: $('#pipeline'),
  pipelineStage: $('#pipeline-stage'),
  pipelineWires: $('#pipeline-wires'),
  wireTracks: $('#wire-tracks'),
  wireBeams: $('#wire-beams'),
  wirePorts: $('#wire-ports'),
  pipelineHub: $('#pipeline-hub'),
  hubGlow: $('#hub-glow'),
  hubWave: $('#hub-wave'),
  pipelineDevice: $('#pipeline-device'),
  convertPipeline: $('#convert-pipeline'),
  convertPipelineStage: $('#convert-pipeline-stage'),
  convertPipelineWires: $('#convert-pipeline-wires'),
  convertWireTracks: $('#convert-wire-tracks'),
  convertWireBeams: $('#convert-wire-beams'),
  convertWirePorts: $('#convert-wire-ports'),
  convertPipelineInput: $('#convert-pipeline-input'),
  convertPipelineInputLabel: $('#convert-pipeline-input-label'),
  convertPipelineHub: $('#convert-pipeline-hub'),
  convertHubGlow: $('#convert-hub-glow'),
  convertHubWave: $('#convert-hub-wave'),
  forxyFooter: $('#forxy-footer'),
  forxyWordmark: $('#forxy-wordmark'),
  forxyText: $('#forxy-text'),
  forxyCanvas: $('#forxy-canvas'),
  colorSchemeMeta: $('meta[name="color-scheme"]'),
};

const PLATFORMS = {
  YouTube: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/,
  TikTok: /(^|\.)tiktok\.com$/,
  Instagram: /(^|\.)instagram\.com$/,
  Facebook: /(^|\.)facebook\.com$|(^|\.)fb\.com$|(^|\.)fb\.watch$/,
};

const SHORT_TIER = { '2160p': '4K', '1440p': '2K' };

let info = null;
let kind = 'video';
let selectedQuality = '1080p';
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

const formatBytes = (bytes) => {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const formatSpeed = (bps) => (bps >= 1024 ** 2
  ? `${(bps / 1024 ** 2).toFixed(1)} MB/s`
  : `${(bps / 1024).toFixed(0)} KB/s`);

const errorText = (err) => err.message
  .replace(/^Error invoking remote method '[^']+': (Error: )?/, '');

let activeMode = 'downloader';
const modeStatus = {
  downloader: { state: 'idle', text: 'mainframe' },
  converter: { state: 'idle', text: 'converter' },
};

function renderWindowStatus() {
  const s = modeStatus[activeMode];
  els.windowStatus.dataset.state = s.state;
  els.windowStatusText.textContent = s.text;
}

function setWindowStatus(state, text, mode = 'downloader') {
  modeStatus[mode] = { state, text };
  if (mode === activeMode) renderWindowStatus();
}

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

function badgeState(status) {
  if (status === 'Saved') return 'saved';
  if (status === 'Failed') return 'failed';
  if (status === 'Ready') return 'ready';
  return 'active';
}

function renderRecent() {
  els.recentSection.hidden = recentItems.length === 0;
  els.recent.replaceChildren(...recentItems.map((item) => {
    const li = document.createElement('li');
    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = item.title;
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = item.meta || formatDuration(item.duration);
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.dataset.state = badgeState(item.status);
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

function defaultSaveLabel() {
  return kind === 'video'
    ? `Save ${selectedQuality} MP4`
    : `Save ${selectedQuality} kbps MP3`;
}

function setDownloadProgress(percent) {
  els.download.style.setProperty('--progress', `${Math.max(0, Math.min(100, percent))}%`);
}

function resetDownloadButton(label = defaultSaveLabel()) {
  els.downloadLabel.textContent = label;
  els.download.disabled = false;
  els.download.classList.remove('is-working', 'is-indeterminate');
  setDownloadProgress(0);
  els.cancel.hidden = true;
}

function setPipelineDownloading(active) {
  els.pipeline?.classList.toggle('is-downloading', !!active);
}

function setPipelineActivePlatform(platform) {
  if (!els.pipeline) return;
  els.pipeline.classList.toggle('has-active-source', !!platform);
  for (const node of els.pipeline.querySelectorAll('.source-node')) {
    node.classList.toggle('active', !!platform && node.dataset.node === platform);
  }
  for (const wire of els.pipelineWires.querySelectorAll('[data-wire]')) {
    wire.classList.toggle('is-active', !!platform && wire.dataset.wire === platform);
  }
}

let refreshConvertPipeline = () => {};
let selectConverterOutput = null;

function setConvertPipelineConverting(active) {
  els.convertPipeline?.classList.toggle('is-converting', !!active);
}

function setConvertPipelineState(inputExt, activeCategory) {
  if (!els.convertPipeline) return;
  if (els.convertPipelineInputLabel) {
    els.convertPipelineInputLabel.textContent = inputExt ? `${inputExt} file` : 'Your file';
  }
  els.convertPipeline.classList.toggle('has-active-output', !!activeCategory);
  let matchedGroup = null;
  for (const node of els.convertPipeline.querySelectorAll('.output-node')) {
    const groups = (node.dataset.outGroup || '').split(',');
    const isMatch = !!activeCategory && groups.includes(activeCategory);
    node.classList.toggle('active', isMatch);
    if (isMatch) matchedGroup = node.dataset.outGroup;
  }
  for (const wire of els.convertPipelineWires.querySelectorAll('[data-out-wire]')) {
    wire.classList.toggle('is-active', !!matchedGroup && wire.dataset.outWire === matchedGroup);
  }
}

function stopCurrentJob() {
  if (jobId) api.cancel(jobId);
  jobId = null;
  lastPercent = 0;
  els.after.hidden = true;
  lastSavedId = null;
  setPipelineDownloading(false);
  if (info) {
    resetDownloadButton();
    setWindowStatus('ready', 'Ready to download');
  }
}

function updateSpec() {
  const bytes = kind === 'video' ? info.sizes.video[selectedQuality] : info.sizes.audio[selectedQuality];
  els.size.textContent = bytes ? formatBytes(bytes) : 'Size unknown';
  els.spec.textContent = kind === 'video' ? `${selectedQuality} MP4` : `${selectedQuality} kbps MP3`;
  if (!jobId) {
    els.downloadLabel.textContent = defaultSaveLabel();
  }
}

function renderQualityTiers() {
  const options = kind === 'video'
    ? info.qualities.map((q) => [q.value, SHORT_TIER[q.value] || q.value])
    : info.bitrates.map((b) => [b, `${b}k`]);

  els.qualityLabel.textContent = kind === 'video' ? 'Quality' : 'Bitrate';
  els.quality.replaceChildren(...options.map(([value, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tier-btn';
    btn.dataset.value = value;
    btn.setAttribute('role', 'radio');
    const isActive = value === selectedQuality;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-checked', String(isActive));
    btn.textContent = label;
    btn.addEventListener('click', () => {
      if (selectedQuality === value) return;
      selectedQuality = value;
      stopCurrentJob();
      renderQualityTiers();
      updateSpec();
    });
    return btn;
  }));
}

function setKind(next) {
  kind = next;
  selectedQuality = kind === 'video' ? info.defaultQuality : '320';
  renderQualityTiers();
  updateSpec();
}

function showResult() {
  els.windowBody.classList.add('has-result');
  els.result.hidden = false;
  els.thumb.hidden = !info.thumbnail;
  els.thumbFallback.hidden = !!info.thumbnail;
  els.thumb.src = info.thumbnail;
  els.duration.textContent = formatDuration(info.duration);
  els.source.textContent = info.source;
  els.title.textContent = info.title;
  els.author.textContent = info.author;
  setKind(kind);
  setWindowStatus('ready', 'Ready to download');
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
  setWindowStatus('working', 'Preparing stream...');
  els.downloadLabel.textContent = 'Preparing stream...';
  els.download.disabled = true;
  els.download.classList.add('is-working', 'is-indeterminate');
  setPipelineDownloading(true);
  setDownloadProgress(0);
  els.cancel.hidden = false;
  try {
    jobId = await api.start({
      url: info.url,
      kind,
      quality: selectedQuality,
      title: info.title,
    });
  } catch (err) {
    setPipelineDownloading(false);
    setStatus('Failed');
    setWindowStatus('error', 'Download failed');
    setMessage(errorText(err), true);
    resetDownloadButton();
  }
}

els.thumb.addEventListener('error', onThumbError);

els.input.addEventListener('input', () => {
  const text = els.input.value.trim();
  els.paste.hidden = !!text;
  els.clear.hidden = !text;
  let host = '';
  try {
    host = new URL(text).hostname;
  } catch {}
  let matched = null;
  for (const badge of document.querySelectorAll('[data-platform]')) {
    const isMatch = !!host && PLATFORMS[badge.dataset.platform].test(host);
    badge.classList.toggle('active', isMatch);
    if (isMatch) matched = badge.dataset.platform;
  }
  setPipelineActivePlatform(matched);
});

els.paste.addEventListener('click', async () => {
  els.input.value = await api.readClipboard();
  els.input.dispatchEvent(new Event('input'));
  els.input.focus();
});

els.clear.addEventListener('click', () => {
  els.input.value = '';
  els.input.dispatchEvent(new Event('input'));
  setMessage('');
  els.input.focus();
});

els.form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const error = validate(els.input.value);
  if (error) {
    setWindowStatus('error', 'Invalid link');
    return setMessage(error, true);
  }

  stopCurrentJob();
  els.find.disabled = true;
  els.find.classList.add('loading');
  els.findLabel.textContent = 'Finding';
  setWindowStatus('working', 'Reading link...');
  setMessage('');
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
    els.windowBody.classList.remove('has-result');
    setWindowStatus('error', 'Could not read link');
    setMessage(errorText(err), true);
  } finally {
    els.find.disabled = false;
    els.find.classList.remove('loading');
    els.findLabel.textContent = 'Find';
  }
});

document.querySelectorAll('input[name="kind"]').forEach((radio) => {
  radio.addEventListener('change', () => {
    if (!info) return;
    stopCurrentJob();
    setKind(radio.value);
  });
});

els.download.addEventListener('click', startDownload);

els.cancel.addEventListener('click', () => {
  if (!jobId) return;
  stopCurrentJob();
  setStatus('Ready');
});

els.openFile.addEventListener('click', () => lastSavedId && api.openFile(lastSavedId));
els.openFolder.addEventListener('click', () => lastSavedId && api.openFolder(lastSavedId));

function formatProgressLabels(phase, whole, speed) {
  const speedText = speed ? ` · ${formatSpeed(speed)}` : '';
  switch (phase) {
    case 'downloading-video':
      return {
        button: `Downloading video ${whole}%${speedText}`,
        status: `Downloading video ${whole}%`,
        badge: `${whole}%`,
      };
    case 'downloading-audio':
      return {
        button: `Downloading audio ${whole}%${speedText}`,
        status: `Downloading audio ${whole}%`,
        badge: `${whole}%`,
      };
    case 'merging':
      return {
        button: 'Merging video & audio...',
        status: 'Merging video & audio...',
        badge: 'Merging',
      };
    case 'converting':
      return {
        button: 'Converting to MP3...',
        status: 'Converting to MP3...',
        badge: 'Converting',
      };
    case 'processing':
      return {
        button: 'Finalizing...',
        status: 'Finalizing...',
        badge: 'Working',
      };
    case 'saving':
      return {
        button: 'Saving file...',
        status: 'Saving file...',
        badge: 'Saving',
      };
    default:
      return {
        button: `Downloading ${whole}%${speedText}`,
        status: `Downloading ${whole}%`,
        badge: `${whole}%`,
      };
  }
}

api.on('job:progress', ({ id, percent, speed, phase }) => {
  if (id !== jobId) return;
  els.download.classList.remove('is-indeterminate');
  lastPercent = Math.max(lastPercent, Math.min(99, percent));
  const whole = Math.floor(lastPercent);
  setDownloadProgress(lastPercent);
  const labels = formatProgressLabels(phase, whole, speed);
  els.downloadLabel.textContent = labels.button;
  setWindowStatus('working', labels.status);
  setStatus(labels.badge);
});

api.on('job:done', ({ id, name }) => {
  if (id !== jobId) return;
  jobId = null;
  lastSavedId = id;
  setPipelineDownloading(false);
  resetDownloadButton('Save again');
  els.after.hidden = false;
  setWindowStatus('saved', 'Saved');
  setStatus('Saved');
  setMessage(`Saved ${name}`);
});

api.on('job:failed', ({ id, message }) => {
  if (id !== jobId) return;
  jobId = null;
  setPipelineDownloading(false);
  resetDownloadButton();
  setWindowStatus('error', 'Download failed');
  setStatus('Failed');
  setMessage(message, true);
});

/* Mode tabs (Downloader | Converter) */
(function initModeTabs() {
  const tabs = [els.tabDownloader, els.tabConverter].filter(Boolean);
  const panels = {
    downloader: els.panelDownloader,
    converter: els.panelConverter,
  };
  if (tabs.length < 2) return;

  function selectMode(mode, moveFocus = false) {
    if (!panels[mode]) return;
    activeMode = mode;
    for (const tab of tabs) {
      const selected = tab.dataset.mode === mode;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    }
    for (const [key, panel] of Object.entries(panels)) {
      if (!panel) continue;
      if (key === mode) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', 'until-found');
    }
    if (els.windowFormats) {
      els.windowFormats.textContent = mode === 'converter' ? 'LOCAL · ALL FORMATS' : 'MP4 · MP3';
    }
    if (els.pipeline) els.pipeline.hidden = mode !== 'downloader';
    if (els.convertPipeline) els.convertPipeline.hidden = mode !== 'converter';
    if (mode === 'converter') requestAnimationFrame(() => refreshConvertPipeline());
    renderWindowStatus();
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => selectMode(tab.dataset.mode));
  }

  els.modeTabs?.addEventListener('keydown', (e) => {
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next !== -1) {
      e.preventDefault();
      selectMode(tabs[next].dataset.mode, true);
    }
  });

  panels.downloader?.addEventListener('beforematch', () => selectMode('downloader'));
  panels.converter?.addEventListener('beforematch', () => selectMode('converter'));
})();

/* Universal Local Converter (Video, Audio, Images, Documents, Data & Sheets) */
(function initConverter() {
  if (!els.convertBody) return;

  const QUALITY_TIERS = [
    { value: 'high', label: 'High' },
    { value: 'balanced', label: 'Balanced' },
    { value: 'small', label: 'Small' },
  ];
  const BITRATE_TIERS = [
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

  const CONVERT_SPECS = {
    video: [
      { value: 'mp4', label: 'MP4', tierLabel: 'Quality', tiers: QUALITY_TIERS, def: 'balanced' },
      { value: 'mkv', label: 'MKV', tierLabel: 'Quality', tiers: QUALITY_TIERS, def: 'balanced' },
      { value: 'mov', label: 'MOV', tierLabel: 'Quality', tiers: QUALITY_TIERS, def: 'balanced' },
      { value: 'webm', label: 'WEBM', tierLabel: 'Quality', tiers: QUALITY_TIERS, def: 'balanced' },
      { value: 'gif', label: 'GIF', tierLabel: 'Quality', tiers: QUALITY_TIERS, def: 'balanced' },
    ],
    audio: [
      { value: 'mp3', label: 'MP3', tierLabel: 'Bitrate', tiers: BITRATE_TIERS, def: '320' },
      { value: 'wav', label: 'WAV', tierLabel: 'Quality', tiers: [{ value: 'lossless', label: 'Lossless' }], def: 'lossless' },
      { value: 'flac', label: 'FLAC', tierLabel: 'Quality', tiers: [{ value: 'lossless', label: 'Lossless' }], def: 'lossless' },
      { value: 'm4a', label: 'M4A', tierLabel: 'Bitrate', tiers: BITRATE_TIERS, def: '320' },
      { value: 'ogg', label: 'OGG', tierLabel: 'Bitrate', tiers: BITRATE_TIERS, def: '192' },
    ],
    image: [
      { value: 'png', label: 'PNG', tierLabel: 'Quality', tiers: [{ value: 'lossless', label: 'Lossless' }], def: 'lossless' },
      { value: 'jpg', label: 'JPG', tierLabel: 'Quality', tiers: QUALITY_TIERS, def: 'balanced' },
      { value: 'webp', label: 'WEBP', tierLabel: 'Quality', tiers: QUALITY_TIERS, def: 'balanced' },
      { value: 'avif', label: 'AVIF', tierLabel: 'Quality', tiers: QUALITY_TIERS, def: 'balanced' },
      { value: 'ico', label: 'ICO', tierLabel: 'Sizes', tiers: [{ value: 'multi', label: '16–256px' }], def: 'multi' },
      { value: 'bmp', label: 'BMP', tierLabel: 'Quality', tiers: [{ value: 'lossless', label: 'Lossless' }], def: 'lossless' },
      { value: 'pdf', label: 'PDF', tierLabel: 'Page size', tiers: PAGE_TIERS, def: 'a4' },
    ],
    document: [
      { value: 'pdf', label: 'PDF', tierLabel: 'Page size', tiers: PAGE_TIERS, def: 'a4' },
      { value: 'docx', label: 'DOCX', tierLabel: 'Format', tiers: [{ value: 'standard', label: 'Word' }], def: 'standard' },
      { value: 'html', label: 'HTML', tierLabel: 'Format', tiers: [{ value: 'styled', label: 'Styled' }], def: 'styled' },
      { value: 'md', label: 'MD', tierLabel: 'Format', tiers: [{ value: 'gfm', label: 'Markdown' }], def: 'gfm' },
      { value: 'txt', label: 'TXT', tierLabel: 'Format', tiers: [{ value: 'utf8', label: 'Plain UTF-8' }], def: 'utf8' },
    ],
    data: [
      { value: 'xlsx', label: 'XLSX', tierLabel: 'Format', tiers: [{ value: 'styled', label: 'Workbook' }], def: 'styled' },
      { value: 'csv', label: 'CSV', tierLabel: 'Format', tiers: [{ value: 'utf8', label: 'UTF-8' }], def: 'utf8' },
      { value: 'json', label: 'JSON', tierLabel: 'Style', tiers: JSON_TIERS, def: 'pretty' },
      { value: 'yaml', label: 'YAML', tierLabel: 'Format', tiers: [{ value: 'standard', label: 'Standard' }], def: 'standard' },
      { value: 'xml', label: 'XML', tierLabel: 'Style', tiers: JSON_TIERS, def: 'pretty' },
      { value: 'html', label: 'HTML', tierLabel: 'Format', tiers: [{ value: 'table', label: 'Table' }], def: 'table' },
      { value: 'pdf', label: 'PDF', tierLabel: 'Page size', tiers: PAGE_TIERS, def: 'a4' },
    ],
  };

  const KIND_LABELS = {
    video: 'Local video',
    audio: 'Local audio',
    image: 'Image file',
    document: 'Document',
    data: 'Spreadsheet / Data',
  };

  let fileInfo = null;
  let convertCategory = 'video';
  let convertFormat = 'mp4';
  let convertQuality = 'balanced';
  let convertJobId = null;
  let convertSavedId = null;
  let convertRecent = null;
  let convertPercent = 0;

  function availableFormats() {
    const list = CONVERT_SPECS[convertCategory] || [];
    if (convertCategory === 'document' && fileInfo?.ext?.toLowerCase() === 'pdf') {
      return list.filter((f) => f.value !== 'pdf');
    }
    return list;
  }

  function currentFormatSpec() {
    const list = availableFormats();
    return list.find((f) => f.value === convertFormat) || list[0];
  }

  function setConvertMessage(text, isError = false) {
    els.convertMessage.textContent = text;
    els.convertMessage.classList.toggle('error', isError);
  }

  function setConvertRecentStatus(status) {
    if (!convertRecent) return;
    convertRecent.status = status;
    renderRecent();
  }

  function setConvertProgress(percent) {
    els.convertStart.style.setProperty('--progress', `${Math.max(0, Math.min(100, percent))}%`);
  }

  function setConvertIndeterminate(active) {
    els.convertStart.classList.toggle('is-indeterminate', !!active);
    if (active) setConvertProgress(0);
  }

  function defaultConvertLabel() {
    const fmt = convertFormat.toUpperCase();
    if (convertCategory === 'audio' && (convertFormat === 'mp3' || convertFormat === 'm4a' || convertFormat === 'ogg')) {
      return `Convert to ${convertQuality} kbps ${fmt}`;
    }
    return `Convert to ${fmt}`;
  }

  function resetConvertButton(label = defaultConvertLabel()) {
    els.convertStartLabel.textContent = label;
    els.convertStart.disabled = false;
    els.convertStart.classList.remove('is-working', 'is-indeterminate');
    setConvertProgress(0);
    els.convertCancel.hidden = true;
  }

  function stopConvertJob() {
    if (convertJobId) api.cancelConvert(convertJobId);
    convertJobId = null;
    convertPercent = 0;
    els.convertAfter.hidden = true;
    convertSavedId = null;
    setConvertPipelineConverting(false);
    if (fileInfo) {
      resetConvertButton();
      setWindowStatus('ready', 'Ready to convert', 'converter');
    }
  }

  function updateConvertSpec() {
    if (!fileInfo) return;
    const spec = currentFormatSpec();
    const fmt = spec.label;
    const tierObj = spec.tiers.find((t) => t.value === convertQuality);
    const tierLabel = tierObj?.label || '';
    els.convertSpec.textContent = tierLabel ? `→ ${fmt} · ${tierLabel}` : `→ ${fmt}`;
    if (!convertJobId) {
      els.convertStartLabel.textContent = defaultConvertLabel();
    }
    setConvertPipelineState(fileInfo.ext, convertCategory);
  }

  function renderConvertQuality() {
    const spec = currentFormatSpec();
    const tiers = spec.tiers || [];
    if (!tiers.some((t) => t.value === convertQuality)) {
      convertQuality = spec.def || tiers[0]?.value || '';
    }
    els.convertQualityLabel.textContent = spec.tierLabel || 'Quality';
    els.convertQuality.replaceChildren(...tiers.map((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tier-btn';
      btn.dataset.value = t.value;
      btn.setAttribute('role', 'radio');
      const isActive = t.value === convertQuality;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', String(isActive));
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        if (convertQuality === t.value) return;
        convertQuality = t.value;
        stopConvertJob();
        renderConvertQuality();
        updateConvertSpec();
      });
      return btn;
    }));
  }

  function renderConvertFormats() {
    const list = availableFormats();
    if (!list.some((f) => f.value === convertFormat)) {
      convertFormat = list[0].value;
      convertQuality = list[0].def;
    }
    els.convertFormats.replaceChildren(...list.map((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tier-btn';
      btn.dataset.value = f.value;
      btn.setAttribute('role', 'radio');
      const isActive = f.value === convertFormat;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', String(isActive));
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        if (convertFormat === f.value) return;
        convertFormat = f.value;
        convertQuality = f.def;
        stopConvertJob();
        renderConvertFormats();
        renderConvertQuality();
        updateConvertSpec();
      });
      return btn;
    }));
  }

  function syncCategoryRadios() {
    const isMedia = fileInfo?.family === 'media' || (!fileInfo?.family && (fileInfo?.hasVideo || fileInfo?.hasAudio));
    els.convertCategoryGroup.hidden = !isMedia;
    if (!isMedia) return;

    const videoInput = els.convertCatVideoLabel.querySelector('input');
    const audioInput = els.convertCatAudioLabel.querySelector('input');
    const allowVideo = !!fileInfo?.hasVideo;
    const allowAudio = !!fileInfo?.hasAudio;

    videoInput.disabled = !allowVideo;
    audioInput.disabled = !allowAudio;
    els.convertCatVideoLabel.classList.toggle('is-disabled', !allowVideo);
    els.convertCatAudioLabel.classList.toggle('is-disabled', !allowAudio);

    if (convertCategory === 'video' && !allowVideo) convertCategory = 'audio';
    if (convertCategory === 'audio' && !allowAudio) convertCategory = 'video';

    videoInput.checked = convertCategory === 'video';
    audioInput.checked = convertCategory === 'audio';
  }

  function pickDefaultFormat(category, srcExt) {
    const e = (srcExt || '').toLowerCase();
    if (category === 'video') return 'mp4';
    if (category === 'audio') return e === 'mp3' ? 'wav' : 'mp3';
    if (category === 'image') return e === 'png' ? 'webp' : 'png';
    if (category === 'document') return e === 'pdf' ? 'docx' : 'pdf';
    if (category === 'data') {
      if (e === 'xlsx') return 'csv';
      if (e === 'csv' || e === 'tsv') return 'xlsx';
      if (e === 'json') return 'yaml';
      return 'json';
    }
    return CONVERT_SPECS[category][0].value;
  }

  function loadProbedFile(infoObj) {
    stopConvertJob();
    fileInfo = infoObj;
    els.convertBody.classList.add('has-result');
    els.convertDropzone.hidden = true;
    els.convertCard.hidden = false;
    setConvertMessage('');

    const family = infoObj.family || 'media';
    convertCategory = infoObj.kind || (infoObj.hasVideo ? 'video' : 'audio');

    if (els.convertBadge) els.convertBadge.dataset.family = family;
    els.convertExt.textContent = infoObj.ext.slice(0, 5);
    els.convertKindLabel.textContent = KIND_LABELS[convertCategory] || 'Local file';
    els.convertName.textContent = infoObj.name;

    if (infoObj.metaSummary) {
      els.convertMeta.textContent = infoObj.metaSummary;
    } else {
      const metaParts = [];
      if (infoObj.width && infoObj.height) metaParts.push(`${infoObj.width}×${infoObj.height}`);
      if (infoObj.duration) metaParts.push(formatDuration(infoObj.duration));
      const codecs = [infoObj.vcodec, infoObj.acodec].filter(Boolean).join(' / ');
      if (codecs) metaParts.push(codecs);
      els.convertMeta.textContent = metaParts.join(' · ') || 'Media file';
    }
    els.convertSize.textContent = formatBytes(infoObj.size);

    convertFormat = pickDefaultFormat(convertCategory, infoObj.ext);
    convertQuality = currentFormatSpec().def;

    syncCategoryRadios();
    renderConvertFormats();
    renderConvertQuality();
    updateConvertSpec();

    convertRecent = {
      title: infoObj.name,
      duration: infoObj.duration || 0,
      meta: infoObj.duration ? '' : infoObj.ext,
      status: 'Ready',
    };
    recentItems = [convertRecent, ...recentItems].slice(0, 3);
    renderRecent();
    setWindowStatus('ready', 'Ready to convert', 'converter');
  }

  function clearFile() {
    stopConvertJob();
    fileInfo = null;
    convertRecent = null;
    els.convertCard.hidden = true;
    els.convertDropzone.hidden = false;
    els.convertBody.classList.remove('has-result');
    setConvertMessage('');
    setConvertPipelineState('', null);
    setWindowStatus('idle', 'converter', 'converter');
  }

  async function chooseFile() {
    setConvertMessage('');
    setWindowStatus('working', 'Reading file...', 'converter');
    try {
      const probed = await api.chooseConvertFile();
      if (!probed) {
        if (!fileInfo) setWindowStatus('idle', 'converter', 'converter');
        else setWindowStatus('ready', 'Ready to convert', 'converter');
        return;
      }
      loadProbedFile(probed);
    } catch (err) {
      setWindowStatus('error', 'Could not read file', 'converter');
      setConvertMessage(errorText(err), true);
    }
  }

  async function probeDroppedPath(filePath) {
    setConvertMessage('');
    setWindowStatus('working', 'Reading file...', 'converter');
    try {
      const probed = await api.probeFile(filePath);
      loadProbedFile(probed);
    } catch (err) {
      setWindowStatus('error', 'Could not read file', 'converter');
      setConvertMessage(errorText(err), true);
    }
  }

  async function startConvert() {
    if (!fileInfo || convertJobId) return;
    convertSavedId = null;
    convertPercent = 0;
    els.convertAfter.hidden = true;
    setConvertMessage('');
    setConvertRecentStatus('Working');
    setWindowStatus('working', 'Preparing...', 'converter');
    els.convertStartLabel.textContent = 'Preparing...';
    els.convertStart.disabled = true;
    els.convertStart.classList.add('is-working');
    setConvertIndeterminate(true);
    setConvertPipelineConverting(true);
    els.convertCancel.hidden = false;
    try {
      convertJobId = await api.startConvert({
        filePath: fileInfo.path,
        category: convertCategory,
        format: convertFormat,
        quality: convertQuality,
      });
    } catch (err) {
      setConvertPipelineConverting(false);
      setConvertRecentStatus('Failed');
      setWindowStatus('error', 'Conversion failed', 'converter');
      setConvertMessage(errorText(err), true);
      resetConvertButton();
    }
  }

  selectConverterOutput = () => {
    els.appWindow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    chooseFile();
  };

  els.convertPipelineInput?.addEventListener('click', () => {
    els.appWindow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    chooseFile();
  });

  els.convertDropzone.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    chooseFile();
  });
  els.convertChoose.addEventListener('click', chooseFile);
  els.convertChange.addEventListener('click', chooseFile);
  els.convertClear.addEventListener('click', clearFile);

  document.querySelectorAll('input[name="convert-kind"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!fileInfo) return;
      stopConvertJob();
      convertCategory = radio.value;
      convertFormat = pickDefaultFormat(convertCategory, fileInfo.ext);
      convertQuality = currentFormatSpec().def;
      renderConvertFormats();
      renderConvertQuality();
      updateConvertSpec();
    });
  });

  els.convertStart.addEventListener('click', startConvert);
  els.convertCancel.addEventListener('click', () => {
    if (!convertJobId) return;
    stopConvertJob();
    setConvertRecentStatus('Ready');
  });
  els.convertOpenFile.addEventListener('click', () => convertSavedId && api.openFile(convertSavedId));
  els.convertOpenFolder.addEventListener('click', () => convertSavedId && api.openFolder(convertSavedId));

  /* Drag-and-drop support (safe in Electron 33 via webUtils.getPathForFile) */
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());

  let dragDepth = 0;
  els.convertBody.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragDepth += 1;
    els.convertDropzone.classList.add('is-dragover');
  });
  els.convertBody.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  });
  els.convertBody.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) els.convertDropzone.classList.remove('is-dragover');
  });
  els.convertBody.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    els.convertDropzone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    const droppedPath = api.getPathForFile ? api.getPathForFile(file) : file.path;
    if (droppedPath) probeDroppedPath(droppedPath);
  });

  function formatConvertLabels(phase, whole, speed) {
    const fmt = convertFormat.toUpperCase();
    const speedSuffix = speed ? ` · ${speed}` : '';
    const hasPct = typeof whole === 'number';
    switch (phase) {
      case 'decoding':
        return { button: 'Decoding image...', status: 'Decoding image...', badge: 'Decoding' };
      case 'reading':
        return { button: 'Reading document...', status: 'Reading document...', badge: 'Reading' };
      case 'parsing':
        return { button: 'Parsing data...', status: 'Parsing data...', badge: 'Parsing' };
      case 'palette':
        return { button: 'Analyzing colors...', status: 'Analyzing colors...', badge: 'Analyzing' };
      case 'rasterizing':
        return { button: 'Rasterizing image...', status: 'Rasterizing image...', badge: 'Working' };
      case 'building-ico':
        return hasPct
          ? { button: `Building icons ${whole}%`, status: `Building icons ${whole}%`, badge: `${whole}%` }
          : { button: 'Building icons...', status: 'Building icons...', badge: 'Working' };
      case 'writing-rows':
        return hasPct
          ? { button: `Writing rows ${whole}%`, status: `Writing rows ${whole}%`, badge: `${whole}%` }
          : { button: 'Writing spreadsheet...', status: 'Writing spreadsheet...', badge: 'Writing' };
      case 'encoding-avif':
        return { button: 'Encoding AVIF...', status: 'Encoding AVIF...', badge: 'Encoding' };
      case 'encoding':
        return { button: `Encoding ${fmt}...`, status: `Encoding ${fmt}...`, badge: 'Encoding' };
      case 'rendering-pdf':
        return { button: 'Rendering PDF...', status: 'Rendering PDF...', badge: 'Rendering' };
      case 'building-docx':
        return { button: 'Building DOCX...', status: 'Building DOCX...', badge: 'Building' };
      case 'writing':
        return { button: `Writing ${fmt}...`, status: `Writing ${fmt}...`, badge: 'Writing' };
      case 'finalizing':
        return { button: 'Finalizing...', status: 'Finalizing...', badge: 'Working' };
      case 'saving':
        return { button: 'Saving file...', status: 'Saving file...', badge: 'Saving' };
      default:
        return hasPct
          ? { button: `Converting ${whole}%${speedSuffix}`, status: `Converting ${whole}%`, badge: `${whole}%` }
          : { button: `Converting to ${fmt}...${speedSuffix}`, status: `Converting to ${fmt}...`, badge: 'Working' };
    }
  }

  api.on('convert:progress', ({ id, percent, speed, phase }) => {
    if (id !== convertJobId) return;
    if (typeof percent === 'number' && Number.isFinite(percent)) {
      setConvertIndeterminate(false);
      convertPercent = Math.max(convertPercent, Math.min(100, percent));
      const whole = Math.round(convertPercent);
      setConvertProgress(convertPercent);
      const labels = formatConvertLabels(phase, whole, speed);
      els.convertStartLabel.textContent = labels.button;
      setWindowStatus('working', labels.status, 'converter');
      setConvertRecentStatus(labels.badge);
    } else {
      setConvertIndeterminate(true);
      const labels = formatConvertLabels(phase, null, speed);
      els.convertStartLabel.textContent = labels.button;
      setWindowStatus('working', labels.status, 'converter');
      setConvertRecentStatus(labels.badge);
    }
  });

  api.on('convert:done', ({ id, name, size }) => {
    if (id !== convertJobId) return;
    convertJobId = null;
    convertSavedId = id;
    setConvertPipelineConverting(false);
    resetConvertButton('Convert again');
    els.convertAfter.hidden = false;
    setWindowStatus('saved', 'Saved', 'converter');
    setConvertRecentStatus('Saved');
    setConvertMessage(`Saved ${name} (${formatBytes(size)})`);
  });

  api.on('convert:failed', ({ id, message }) => {
    if (id !== convertJobId) return;
    convertJobId = null;
    setConvertPipelineConverting(false);
    resetConvertButton();
    setWindowStatus('error', 'Conversion failed', 'converter');
    setConvertRecentStatus('Failed');
    setConvertMessage(message, true);
  });
})();

/* Download directory picker (defaults to user Downloads folder) */
function renderDownloadDir(dir) {
  if (!dir) return;
  const parts = dir.split(/[\\/]/).filter(Boolean);
  const label = parts[parts.length - 1] || dir;
  els.saveDirName.textContent = label;
  els.saveDir.title = `Save folder: ${dir} (click to change)`;
  if (els.pipelineDevice) {
    els.pipelineDevice.title = `Save folder: ${dir} (click to change)`;
  }
}

async function pickDownloadDir() {
  const chosen = await api.chooseDownloadDir();
  if (chosen) renderDownloadDir(chosen);
}

els.saveDir.addEventListener('click', pickDownloadDir);
els.pipelineDevice?.addEventListener('click', pickDownloadDir);

api.getDownloadDir().then(renderDownloadDir).catch(() => {});

/* Two-state OS-aware theme toggle */
els.theme.addEventListener('click', () => {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const systemScheme = systemDark ? 'dark' : 'light';
  const stored = localStorage.getItem('mainframe-theme');
  const rendered = stored === 'light' || stored === 'dark' ? stored : systemScheme;
  const target = rendered === 'dark' ? 'light' : 'dark';

  if (target === systemScheme) {
    localStorage.removeItem('mainframe-theme');
    els.colorSchemeMeta.content = 'light dark';
  } else {
    localStorage.setItem('mainframe-theme', target);
    els.colorSchemeMeta.content = target;
  }
});

/* Subtle ASCII interference-wave background */
(function initAsciiWave() {
  const canvas = els.canvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const chars = ' .,:;-=+*#';
  const cell = 18;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let lastDraw = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = '11px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
  }

  function isDark() {
    const c = els.colorSchemeMeta.content;
    if (c === 'dark') return true;
    if (c === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function draw(t) {
    ctx.clearRect(0, 0, width, height);
    const dark = isDark();
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const time = t * 0.00055;

    for (let r = 0; r < rows; r++) {
      const y = r * cell + cell * 0.5;
      for (let c = 0; c < cols; c++) {
        const x = c * cell + cell * 0.5;
        const w1 = Math.sin(c * 0.14 + time) * Math.cos(r * 0.14 - time * 0.7);
        const w2 = Math.sin((c * 0.09 - r * 0.11) + time * 0.85);
        const v = (w1 + w2) * 0.5; // -1..1
        if (v < 0.05) continue;

        const idx = Math.min(chars.length - 1, Math.floor(v * chars.length));
        const ch = chars[idx];
        if (ch === ' ') continue;

        const isPeak = v > 0.55;
        const alpha = (v - 0.05) * (dark ? 0.24 : 0.34);
        ctx.fillStyle = isPeak
          ? (dark ? `rgba(99, 114, 255, ${alpha})` : `rgba(41, 52, 228, ${alpha})`)
          : (dark ? `rgba(148, 156, 178, ${alpha * 0.75})` : `rgba(110, 120, 148, ${alpha * 0.7})`);
        ctx.fillText(ch, x, y);
      }
    }
  }

  function loop(now) {
    if (now - lastDraw >= 50) {
      lastDraw = now;
      draw(now);
    }
    if (!reducedMotion.matches) requestAnimationFrame(loop);
  }

  resize();
  draw(0);
  window.addEventListener('resize', () => {
    resize();
    if (reducedMotion.matches) draw(0);
  });
  if (!reducedMotion.matches) requestAnimationFrame(loop);
})();

/* Animated Sources -> Mainframe -> Your device pipeline diagram */
(function initPipeline() {
  const stage = els.pipelineStage;
  const svg = els.pipelineWires;
  if (!stage || !svg) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = [...stage.querySelectorAll('.source-node')];
  const hubBadge = els.pipelineHub?.querySelector('.hub-badge');
  const deviceBadge = els.pipelineDevice?.querySelector('.device-badge');
  const portFractions = [0.22, 0.40, 0.60, 0.78];

  const makeSvg = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };

  const inWires = nodes.map((node, i) => {
    const name = node.dataset.node;
    const track = makeSvg('path', { class: 'wire-track in-track', 'data-wire': name, pathLength: 100 });
    const glow = makeSvg('path', { class: 'wire-glow in-beam', 'data-wire': name, pathLength: 100 });
    const beam = makeSvg('path', { class: 'wire-beam in-beam', 'data-wire': name, pathLength: 100 });
    const srcPort = makeSvg('circle', { class: 'wire-port', r: 2 });
    const hubPort = makeSvg('circle', { class: 'wire-port', r: 1.8 });

    els.wireTracks.append(track);
    els.wireBeams.append(glow, beam);
    els.wirePorts.append(srcPort, hubPort);
    return { name, node, track, glow, beam, srcPort, hubPort, frac: portFractions[i] };
  });

  const outTrack = makeSvg('path', { class: 'wire-track out-track', pathLength: 100 });
  const outArrow = makeSvg('path', { class: 'wire-arrow' });
  const outGlow = makeSvg('path', { class: 'wire-glow out-beam', pathLength: 100 });
  const outBeam = makeSvg('path', { class: 'wire-beam out-beam', pathLength: 100 });

  els.wireTracks.append(outTrack, outArrow);
  els.wireBeams.append(outGlow, outBeam);

  const blurFilter = svg.querySelector('#beam-blur');

  function layout() {
    const sRect = stage.getBoundingClientRect();
    if (!sRect.width || !sRect.height) return;
    const hRect = els.pipelineHub.getBoundingClientRect();
    const dRect = els.pipelineDevice.getBoundingClientRect();

    svg.setAttribute('viewBox', `0 0 ${sRect.width} ${sRect.height}`);
    if (blurFilter) {
      blurFilter.setAttribute('width', String(sRect.width + 200));
      blurFilter.setAttribute('height', String(sRect.height + 200));
    }

    const hubLeft = hRect.left - sRect.left;
    const hubTop = hRect.top - sRect.top;
    const hubBottom = hRect.bottom - sRect.top;
    const hubCx = hubLeft + hRect.width / 2;
    const devTop = dRect.top - sRect.top - 2;
    const devCx = dRect.left - sRect.left + dRect.width / 2;

    for (const w of inWires) {
      const r = w.node.getBoundingClientRect();
      const x1 = r.left - sRect.left + r.width / 2;
      const y1 = r.bottom - sRect.top;
      const x2 = hubLeft + hRect.width * w.frac;
      const y2 = hubTop;
      const midY = y1 + (y2 - y1) * 0.54;
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

      w.track.setAttribute('d', d);
      w.glow.setAttribute('d', d);
      w.beam.setAttribute('d', d);
      w.srcPort.setAttribute('cx', x1.toFixed(1));
      w.srcPort.setAttribute('cy', y1.toFixed(1));
      w.hubPort.setAttribute('cx', x2.toFixed(1));
      w.hubPort.setAttribute('cy', y2.toFixed(1));
    }

    const ox = hubCx.toFixed(1);
    const oy1 = hubBottom.toFixed(1);
    const oy2 = devTop.toFixed(1);
    const outD = `M ${ox} ${oy1} L ${devCx.toFixed(1)} ${oy2}`;
    const arrowD = `M ${(devCx - 4.8).toFixed(1)} ${(devTop - 5.5).toFixed(1)} L ${devCx.toFixed(1)} ${oy2} L ${(devCx + 4.8).toFixed(1)} ${(devTop - 5.5).toFixed(1)}`;

    outTrack.setAttribute('d', outD);
    outGlow.setAttribute('d', outD);
    outBeam.setAttribute('d', outD);
    outArrow.setAttribute('d', arrowD);
  }

  /* Synchronized WAAPI pulse + receive-breathing engine */
  const order = [0, 2, 1, 3]; // YouTube -> TikTok -> Facebook -> Instagram
  let step = 0;
  let loopTimer = null;

  function runAnim(el, keyframes, options) {
    if (!el || reducedMotion.matches) return null;
    return el.animate(keyframes, options);
  }

  function after(ms, fn) {
    setTimeout(() => {
      if (!reducedMotion.matches && document.visibilityState !== 'hidden') fn();
    }, ms);
  }

  function breatheHub(portEl) {
    runAnim(portEl, [
      { transform: 'scale(1)', opacity: 0.75 },
      { transform: 'scale(2.1)', opacity: 1, offset: 0.34 },
      { transform: 'scale(1)', opacity: 0.72 },
    ], { duration: 1100, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    runAnim(els.pipelineHub, [
      {
        transform: 'scale(1)',
        boxShadow: '0 0 0 3px var(--accent-ring), 0 14px 32px -10px color-mix(in srgb, var(--accent) 42%, rgba(0, 0, 0, 0.35))',
      },
      {
        transform: 'scale(1.032)',
        boxShadow: '0 0 0 6px var(--accent-ring), 0 18px 46px -6px color-mix(in srgb, var(--accent) 68%, rgba(0, 0, 0, 0.3))',
        offset: 0.38,
      },
      {
        transform: 'scale(1)',
        boxShadow: '0 0 0 3px var(--accent-ring), 0 14px 32px -10px color-mix(in srgb, var(--accent) 42%, rgba(0, 0, 0, 0.35))',
      },
    ], { duration: 1500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    runAnim(hubBadge, [
      { transform: 'scale(1)' },
      { transform: 'scale(1.08)', offset: 0.38 },
      { transform: 'scale(1)' },
    ], { duration: 1400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    runAnim(els.hubGlow, [
      { transform: 'scale(0.95)', opacity: 0.62 },
      { transform: 'scale(1.2)', opacity: 1, offset: 0.4 },
      { transform: 'scale(0.95)', opacity: 0.62 },
    ], { duration: 1600, easing: 'ease-in-out' });

    runAnim(els.hubWave, [
      { transform: 'scale(0.76)', opacity: 0.58 },
      { transform: 'scale(1.48)', opacity: 0 },
    ], { duration: 1750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  }

  function breatheDevice() {
    runAnim(els.pipelineDevice, [
      {
        transform: 'scale(1)',
        boxShadow: '0 0 0 3px light-dark(rgba(41, 52, 228, 0.08), rgba(75, 92, 255, 0.14)), 0 8px 20px -8px color-mix(in srgb, var(--accent) 26%, transparent)',
      },
      {
        transform: 'scale(1.028)',
        boxShadow: '0 0 0 6px var(--accent-ring), 0 14px 30px -6px color-mix(in srgb, var(--accent) 48%, transparent)',
        offset: 0.38,
      },
      {
        transform: 'scale(1)',
        boxShadow: '0 0 0 3px light-dark(rgba(41, 52, 228, 0.08), rgba(75, 92, 255, 0.14)), 0 8px 20px -8px color-mix(in srgb, var(--accent) 26%, transparent)',
      },
    ], { duration: 1450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    runAnim(deviceBadge, [
      { transform: 'scale(1)' },
      { transform: 'scale(1.09)', offset: 0.38 },
      { transform: 'scale(1)' },
    ], { duration: 1350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }

  function fireOutputBeam() {
    const dur = els.pipeline.classList.contains('is-downloading') ? 880 : 1250;
    const opts = { duration: dur, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' };
    runAnim(outBeam, [
      { strokeDashoffset: 30, opacity: 0 },
      { opacity: 1, offset: 0.14 },
      { opacity: 1, offset: 0.78 },
      { strokeDashoffset: -104, opacity: 0 },
    ], opts);
    runAnim(outGlow, [
      { strokeDashoffset: 30, opacity: 0 },
      { opacity: 0.55, offset: 0.14 },
      { opacity: 0.55, offset: 0.78 },
      { strokeDashoffset: -104, opacity: 0 },
    ], opts);
    after(Math.round(dur * 0.78), breatheDevice);
  }

  function launchWave() {
    if (reducedMotion.matches || document.visibilityState === 'hidden') return;
    const activeNode = inWires.find((w) => w.node.classList.contains('active'));
    const wire = activeNode || inWires[order[step++ % order.length]];
    const downloading = els.pipeline.classList.contains('is-downloading');
    const inDur = downloading ? 1300 : 1900;
    const opts = { duration: inDur, easing: 'cubic-bezier(0.35, 0, 0.2, 1)' };

    runAnim(wire.beam, [
      { strokeDashoffset: 24, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.78 },
      { strokeDashoffset: -104, opacity: 0 },
    ], opts);
    runAnim(wire.glow, [
      { strokeDashoffset: 24, opacity: 0 },
      { opacity: 0.52, offset: 0.12 },
      { opacity: 0.52, offset: 0.78 },
      { strokeDashoffset: -104, opacity: 0 },
    ], opts);

    after(Math.round(inDur * 0.76), () => {
      breatheHub(wire.hubPort);
      after(220, fireOutputBeam);
    });
  }

  function scheduleNext() {
    clearTimeout(loopTimer);
    if (reducedMotion.matches) return;
    const gap = els.pipeline.classList.contains('is-downloading') ? 1900 : 3400;
    loopTimer = setTimeout(() => {
      launchWave();
      scheduleNext();
    }, gap);
  }

  for (const node of nodes) {
    node.addEventListener('click', () => {
      els.appWindow.scrollIntoView({ behavior: 'smooth', block: 'center' });
      els.input.focus();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !reducedMotion.matches) {
      scheduleNext();
    } else {
      clearTimeout(loopTimer);
    }
  });

  const ro = new ResizeObserver(layout);
  ro.observe(stage);
  requestAnimationFrame(() => {
    layout();
    if (!reducedMotion.matches) {
      after(300, () => {
        launchWave();
        scheduleNext();
      });
    }
  });
  document.fonts?.ready?.then(layout);
})();

/* Animated Your file -> FFmpeg Engine -> Output Formats pipeline diagram (Converter tab) */
(function initConvertPipeline() {
  const stage = els.convertPipelineStage;
  const svg = els.convertPipelineWires;
  if (!stage || !svg) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const outNodes = [...stage.querySelectorAll('.output-node')];
  const hubBadge = els.convertPipelineHub?.querySelector('.hub-badge');
  const portFractions = [0.22, 0.40, 0.60, 0.78];

  const makeSvg = (tag, attrs = {}) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };

  const inTrack = makeSvg('path', { class: 'wire-track out-track', pathLength: 100 });
  const inArrow = makeSvg('path', { class: 'wire-arrow' });
  const inGlow = makeSvg('path', { class: 'wire-glow out-beam', pathLength: 100 });
  const inBeam = makeSvg('path', { class: 'wire-beam out-beam', pathLength: 100 });
  const inPort = makeSvg('circle', { class: 'wire-port', r: 2 });

  els.convertWireTracks.append(inTrack, inArrow);
  els.convertWireBeams.append(inGlow, inBeam);
  els.convertWirePorts.append(inPort);

  const outWires = outNodes.map((node, i) => {
    const group = node.dataset.outGroup;
    const track = makeSvg('path', { class: 'wire-track out-fan-track', 'data-out-wire': group, pathLength: 100 });
    const glow = makeSvg('path', { class: 'wire-glow in-beam', 'data-out-wire': group, pathLength: 100 });
    const beam = makeSvg('path', { class: 'wire-beam in-beam', 'data-out-wire': group, pathLength: 100 });
    const hubPort = makeSvg('circle', { class: 'wire-port', r: 1.8 });
    const dstPort = makeSvg('circle', { class: 'wire-port', r: 2 });

    els.convertWireTracks.append(track);
    els.convertWireBeams.append(glow, beam);
    els.convertWirePorts.append(hubPort, dstPort);
    return { group, node, track, glow, beam, hubPort, dstPort, frac: portFractions[i] };
  });

  const blurFilter = svg.querySelector('#convert-beam-blur');

  function layout() {
    if (els.convertPipeline.hidden) return;
    const sRect = stage.getBoundingClientRect();
    if (!sRect.width || !sRect.height) return;
    const iRect = els.convertPipelineInput.getBoundingClientRect();
    const hRect = els.convertPipelineHub.getBoundingClientRect();

    svg.setAttribute('viewBox', `0 0 ${sRect.width} ${sRect.height}`);
    if (blurFilter) {
      blurFilter.setAttribute('width', String(sRect.width + 200));
      blurFilter.setAttribute('height', String(sRect.height + 200));
    }

    const inCx = iRect.left - sRect.left + iRect.width / 2;
    const inBottom = iRect.bottom - sRect.top;
    const hubLeft = hRect.left - sRect.left;
    const hubTop = hRect.top - sRect.top - 2;
    const hubBottom = hRect.bottom - sRect.top;
    const hubCx = hubLeft + hRect.width / 2;

    const inD = `M ${inCx.toFixed(1)} ${inBottom.toFixed(1)} L ${hubCx.toFixed(1)} ${hubTop.toFixed(1)}`;
    const arrowD = `M ${(hubCx - 4.8).toFixed(1)} ${(hubTop - 5.5).toFixed(1)} L ${hubCx.toFixed(1)} ${hubTop.toFixed(1)} L ${(hubCx + 4.8).toFixed(1)} ${(hubTop - 5.5).toFixed(1)}`;

    inTrack.setAttribute('d', inD);
    inGlow.setAttribute('d', inD);
    inBeam.setAttribute('d', inD);
    inArrow.setAttribute('d', arrowD);
    inPort.setAttribute('cx', inCx.toFixed(1));
    inPort.setAttribute('cy', inBottom.toFixed(1));

    for (const w of outWires) {
      const r = w.node.getBoundingClientRect();
      const x1 = hubLeft + hRect.width * w.frac;
      const y1 = hubBottom;
      const x2 = r.left - sRect.left + r.width / 2;
      const y2 = r.top - sRect.top;
      const midY = y1 + (y2 - y1) * 0.46;
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${midY.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

      w.track.setAttribute('d', d);
      w.glow.setAttribute('d', d);
      w.beam.setAttribute('d', d);
      w.hubPort.setAttribute('cx', x1.toFixed(1));
      w.hubPort.setAttribute('cy', y1.toFixed(1));
      w.dstPort.setAttribute('cx', x2.toFixed(1));
      w.dstPort.setAttribute('cy', y2.toFixed(1));
    }
  }

  refreshConvertPipeline = () => {
    layout();
    if (!reducedMotion.matches) scheduleNext();
  };

  const order = [0, 2, 1, 3];
  let step = 0;
  let loopTimer = null;

  function runAnim(el, keyframes, options) {
    if (!el || reducedMotion.matches || els.convertPipeline.hidden) return null;
    return el.animate(keyframes, options);
  }

  function after(ms, fn) {
    setTimeout(() => {
      if (!reducedMotion.matches && !els.convertPipeline.hidden && document.visibilityState !== 'hidden') fn();
    }, ms);
  }

  function breatheHub() {
    runAnim(els.convertPipelineHub, [
      {
        transform: 'scale(1)',
        boxShadow: '0 0 0 3px var(--accent-ring), 0 14px 32px -10px color-mix(in srgb, var(--accent) 42%, rgba(0, 0, 0, 0.35))',
      },
      {
        transform: 'scale(1.032)',
        boxShadow: '0 0 0 6px var(--accent-ring), 0 18px 46px -6px color-mix(in srgb, var(--accent) 68%, rgba(0, 0, 0, 0.3))',
        offset: 0.38,
      },
      {
        transform: 'scale(1)',
        boxShadow: '0 0 0 3px var(--accent-ring), 0 14px 32px -10px color-mix(in srgb, var(--accent) 42%, rgba(0, 0, 0, 0.35))',
      },
    ], { duration: 1500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    runAnim(hubBadge, [
      { transform: 'scale(1)' },
      { transform: 'scale(1.08)', offset: 0.38 },
      { transform: 'scale(1)' },
    ], { duration: 1400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    runAnim(els.convertHubGlow, [
      { transform: 'scale(0.95)', opacity: 0.62 },
      { transform: 'scale(1.2)', opacity: 1, offset: 0.4 },
      { transform: 'scale(0.95)', opacity: 0.62 },
    ], { duration: 1600, easing: 'ease-in-out' });

    runAnim(els.convertHubWave, [
      { transform: 'scale(0.76)', opacity: 0.58 },
      { transform: 'scale(1.48)', opacity: 0 },
    ], { duration: 1750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  }

  function breatheOutputNode(wire) {
    runAnim(wire.dstPort, [
      { transform: 'scale(1)', opacity: 0.75 },
      { transform: 'scale(2.1)', opacity: 1, offset: 0.34 },
      { transform: 'scale(1)', opacity: 0.72 },
    ], { duration: 1100, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

    runAnim(wire.node, [
      { transform: 'scale(1)' },
      { transform: 'scale(1.03)', offset: 0.38 },
      { transform: 'scale(1)' },
    ], { duration: 1350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }

  function fireOutputFan() {
    const activeWire = outWires.find((w) => w.node.classList.contains('active'));
    const wire = activeWire || outWires[order[step++ % order.length]];
    const converting = els.convertPipeline.classList.contains('is-converting');
    const dur = converting ? 1200 : 1750;
    const opts = { duration: dur, easing: 'cubic-bezier(0.35, 0, 0.2, 1)' };

    runAnim(wire.beam, [
      { strokeDashoffset: 24, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.78 },
      { strokeDashoffset: -104, opacity: 0 },
    ], opts);
    runAnim(wire.glow, [
      { strokeDashoffset: 24, opacity: 0 },
      { opacity: 0.52, offset: 0.12 },
      { opacity: 0.52, offset: 0.78 },
      { strokeDashoffset: -104, opacity: 0 },
    ], opts);

    after(Math.round(dur * 0.78), () => breatheOutputNode(wire));
  }

  function launchWave() {
    if (reducedMotion.matches || els.convertPipeline.hidden || document.visibilityState === 'hidden') return;
    const converting = els.convertPipeline.classList.contains('is-converting');
    const inDur = converting ? 880 : 1200;
    const opts = { duration: inDur, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' };

    runAnim(inBeam, [
      { strokeDashoffset: 30, opacity: 0 },
      { opacity: 1, offset: 0.14 },
      { opacity: 1, offset: 0.78 },
      { strokeDashoffset: -104, opacity: 0 },
    ], opts);
    runAnim(inGlow, [
      { strokeDashoffset: 30, opacity: 0 },
      { opacity: 0.55, offset: 0.14 },
      { opacity: 0.55, offset: 0.78 },
      { strokeDashoffset: -104, opacity: 0 },
    ], opts);

    after(Math.round(inDur * 0.76), () => {
      breatheHub();
      after(220, fireOutputFan);
    });
  }

  function scheduleNext() {
    clearTimeout(loopTimer);
    if (reducedMotion.matches || els.convertPipeline.hidden) return;
    const gap = els.convertPipeline.classList.contains('is-converting') ? 1900 : 3400;
    loopTimer = setTimeout(() => {
      launchWave();
      scheduleNext();
    }, gap);
  }

  for (const node of outNodes) {
    node.addEventListener('click', () => {
      if (selectConverterOutput) selectConverterOutput();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !els.convertPipeline.hidden && !reducedMotion.matches) {
      scheduleNext();
    } else {
      clearTimeout(loopTimer);
    }
  });

  const ro = new ResizeObserver(layout);
  ro.observe(stage);
  document.fonts?.ready?.then(layout);
})();

/* Animated WebGL2 liquid-metal chrome shader filling the bottom FORXY wordmark */
(function initForxyLiquidMetal() {
  const footer = els.forxyFooter;
  const wordmark = els.forxyWordmark;
  const textEl = els.forxyText;
  const canvas = els.forxyCanvas;
  if (!footer || !wordmark || !textEl || !canvas) return;

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');
  if (!gl) return;

  const VERT_SRC = `#version 300 es
    const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
    out vec2 vUv;
    void main() {
      vec2 p = POS[gl_VertexID];
      vUv = p * 0.5 + 0.5;
      gl_Position = vec4(p, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `#version 300 es
    precision highp float;

    in vec2 vUv;
    out vec4 fragColor;

    uniform sampler2D uSharpTex;
    uniform sampler2D uBevelTex;
    uniform float uTime;
    uniform vec2 uRes;
    uniform float uDark;
    uniform vec2 uPointer;
    uniform vec2 uGlyphY;

    mat2 rot(float a) {
      float c = cos(a), s = sin(a);
      return mat2(c, -s, s, c);
    }

    float liquidHeight(vec2 p, float t) {
      // Continuously rotating base flow so molten metal orbits around the text
      vec2 q = rot(t * 0.24) * p;
      vec2 w = q * 1.95;

      // 4-layer smooth domain warp for cohesive liquid-mercury ribbons
      for (int i = 0; i < 4; i++) {
        float fi = float(i);
        float dir = (i % 2 == 0) ? 1.0 : -1.0;
        w = rot(0.58 + dir * t * (0.05 + fi * 0.015)) * w;
        vec2 swirl = vec2(
          sin(w.y * 1.6 + t * (0.72 + fi * 0.14) * dir + cos(w.x * 1.15 - t * 0.42)),
          cos(w.x * 1.55 - t * (0.64 + fi * 0.12) * dir + sin(w.y * 1.2 + t * 0.48))
        );
        w += swirl * (0.50 / (1.0 + fi * 0.36));
      }

      float ring = cos(length(w * 0.78) - t * 0.88);
      float flow = sin(w.x * 1.25 + w.y * 0.92 + t * 0.32);
      float ripple = sin((w.x - w.y) * 1.55 - t * 0.58);
      return flow * 0.48 + ring * 0.36 + ripple * 0.16;
    }

    vec3 chromeEnv(vec3 r, float t, float dark) {
      // Orbiting reflection coordinates give liquid chrome a rolling studio sheen
      vec2 spin = rot(t * 0.28) * r.xy;
      float angle = atan(spin.y, spin.x);
      float wave = sin(angle * 2.0 - t * 0.65) * 0.20 + cos(angle * 3.0 + t * 0.45) * 0.10;
      float band = clamp(spin.y * 0.85 + spin.x * 0.35 + wave, -1.2, 1.2);

      // Sharp studio chrome horizon bands: deep valley -> metallic mid -> bright softbox
      float chromeWave = sin(band * 4.4 + r.z * 1.6);
      float darkValley = smoothstep(-0.85, 0.05, chromeWave);
      float brightStrip = smoothstep(0.28, 0.84, chromeWave);
      float razorGlint = pow(smoothstep(0.62, 0.99, chromeWave), 2.4);

      // Secondary counter-rotating sheen band
      float band2 = sin((r.x * 2.8 - r.y * 2.1) + sin(r.y * 2.4 + t * 0.6) - t * 0.55);
      float secondaryGlint = pow(smoothstep(0.55, 0.99, band2), 3.0);

      // Theme-tuned liquid metal palettes (platinum chrome in dark, dark liquid titanium in light)
      vec3 valleyCol = mix(vec3(0.065, 0.082, 0.135), vec3(0.11, 0.14, 0.22), dark);
      vec3 midCol    = mix(vec3(0.32, 0.37, 0.49),    vec3(0.58, 0.64, 0.78), dark);
      vec3 brightCol = mix(vec3(0.84, 0.88, 0.96),    vec3(0.94, 0.96, 1.00), dark);
      vec3 specCol   = vec3(0.99, 0.995, 1.0);

      vec3 col = mix(valleyCol, midCol, darkValley);
      col = mix(col, brightCol, brightStrip * 0.88);
      col = mix(col, specCol, clamp(razorGlint * 0.85 + secondaryGlint * 0.55, 0.0, 1.0));

      // Upward-bouncing cobalt reflection from the rising bottom glow beneath FORXY
      float lowerBounce = smoothstep(0.35, -0.78, r.y);
      vec3 cobaltGlow = mix(vec3(0.18, 0.24, 0.92), vec3(0.38, 0.48, 1.00), dark);
      col = mix(col, mix(col, cobaltGlow, 0.68), lowerBounce * mix(0.46, 0.60, dark));

      return col;
    }

    void main() {
      float mask = texture(uSharpTex, vUv).a;
      if (mask < 0.002) discard;

      float aspect = uRes.x / max(uRes.y, 1.0);
      vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
      float t = uTime;

      // Liquid surface gradient (finite differences on flowing heightfield)
      float eps = 0.015;
      float h0 = liquidHeight(p, t);
      float hx = liquidHeight(p + vec2(eps, 0.0), t);
      float hy = liquidHeight(p + vec2(0.0, eps), t);
      vec2 fluidGrad = vec2(hx - h0, hy - h0) / eps;

      // Sculpted 3D meniscus bevel from blurred glyph silhouette (with slight liquid ripple)
      vec2 bevelUv = clamp(vUv + fluidGrad * 0.0022, vec2(0.0), vec2(1.0));
      vec2 texel = 2.4 / uRes;
      float bL = texture(uBevelTex, bevelUv - vec2(texel.x, 0.0)).a;
      float bR = texture(uBevelTex, bevelUv + vec2(texel.x, 0.0)).a;
      float bD = texture(uBevelTex, bevelUv - vec2(0.0, texel.y)).a;
      float bU = texture(uBevelTex, bevelUv + vec2(0.0, texel.y)).a;
      float bC = texture(uBevelTex, bevelUv).a;
      vec2 bevelGrad = vec2(bL - bR, bD - bU);

      // Combine liquid flow normal + 3D beveled glyph normal + subtle pointer shift
      vec3 N = normalize(vec3(
        fluidGrad * 0.44 + bevelGrad * 2.15 + uPointer * 0.24,
        1.0
      ));
      vec3 V = vec3(0.0, 0.0, 1.0);

      // Subtle liquid-chrome chromatic dispersion on reflection vector
      vec3 R_r = reflect(-V, normalize(N + vec3( 0.014,  0.006, 0.0)));
      vec3 R_g = reflect(-V, N);
      vec3 R_b = reflect(-V, normalize(N + vec3(-0.014, -0.006, 0.0)));

      vec3 col = vec3(
        chromeEnv(R_r, t, uDark).r,
        chromeEnv(R_g, t, uDark).g,
        chromeEnv(R_b, t, uDark).b
      );

      // Orbiting studio key specular highlight
      vec3 L1 = normalize(vec3(cos(t * 0.52) * 0.72, sin(t * 0.38) * 0.45 + 0.55, 0.90));
      vec3 H1 = normalize(L1 + V);
      float spec1 = pow(max(dot(N, H1), 0.0), 42.0);

      // Counter-orbiting cool cobalt rim specular
      vec3 L2 = normalize(vec3(-cos(t * 0.41) * 0.80, -0.65, 0.75));
      vec3 H2 = normalize(L2 + V);
      float spec2 = pow(max(dot(N, H2), 0.0), 22.0);

      col += vec3(0.96, 0.98, 1.0) * spec1 * mix(0.62, 0.85, uDark);
      col += mix(vec3(0.24, 0.34, 0.96), vec3(0.54, 0.65, 1.0), uDark) * spec2 * 0.52;

      // Grazing Fresnel edge polish (crisp bright rim in dark mode, sleek titanium contour in light mode)
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);
      float edgeBand = 1.0 - smoothstep(0.42, 0.88, bC);
      vec3 lightRimCol = vec3(0.10, 0.13, 0.24);
      vec3 darkRimCol  = vec3(0.82, 0.88, 1.00);
      col = mix(col, mix(lightRimCol, darkRimCol, uDark), edgeBand * mix(0.36, 0.24, uDark));
      col += mix(vec3(0.36, 0.45, 0.85), vec3(0.72, 0.80, 1.0), uDark) * fresnel * mix(0.18, 0.32, uDark);

      // Subtle vertical ground-light lift near bottom of letters
      float bottomLift = smoothstep(0.55, 0.0, vUv.y);
      col += mix(vec3(0.06, 0.09, 0.28), vec3(0.09, 0.14, 0.38), uDark) * bottomLift * 0.42;

      // Smooth transparent gradient fade from the bottom up through almost half of the letters
      float glyphY = clamp((vUv.y - uGlyphY.x) / max(uGlyphY.y - uGlyphY.x, 0.001), 0.0, 1.0);
      float bottomFade = pow(smoothstep(0.14, 0.64, glyphY), 1.3);
      float alpha = mask * bottomFade;

      col = clamp(col, 0.0, 1.0);
      fragColor = vec4(col * alpha, alpha);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  let program = null;
  let sharpTex = null;
  let bevelTex = null;
  let locs = null;

  function initGlResources() {
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;
    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      program = null;
      return false;
    }

    const createTex = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    };

    sharpTex = createTex();
    bevelTex = createTex();
    locs = {
      sharpTex: gl.getUniformLocation(program, 'uSharpTex'),
      bevelTex: gl.getUniformLocation(program, 'uBevelTex'),
      time: gl.getUniformLocation(program, 'uTime'),
      res: gl.getUniformLocation(program, 'uRes'),
      dark: gl.getUniformLocation(program, 'uDark'),
      pointer: gl.getUniformLocation(program, 'uPointer'),
      glyphY: gl.getUniformLocation(program, 'uGlyphY'),
    };
    return true;
  }

  if (!initGlResources()) return;

  const sharpCanvas = document.createElement('canvas');
  const sharpCtx = sharpCanvas.getContext('2d');
  const bevelCanvas = document.createElement('canvas');
  const bevelCtx = bevelCanvas.getContext('2d');

  let texWidth = 0;
  let texHeight = 0;
  let glyphBottomUv = 0.1;
  let glyphTopUv = 0.9;
  let simTime = 2.8;
  let lastFrame = 0;
  let rafId = null;
  let inView = true;

  function isDark() {
    const c = els.colorSchemeMeta?.content;
    if (c === 'dark') return true;
    if (c === 'light') return false;
    return darkMedia.matches;
  }

  let targetDark = isDark() ? 1 : 0;
  let currentDark = targetDark;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;

  const CANVAS_PAD = 18;

  function buildGlyphTextures() {
    if (!program || gl.isContextLost()) return false;
    const rect = textEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const totalW = rect.width + CANVAS_PAD * 2;
    const totalH = rect.height + CANVAS_PAD * 2;
    const w = Math.max(2, Math.round(totalW * dpr));
    const h = Math.max(2, Math.round(totalH * dpr));

    canvas.width = w;
    canvas.height = h;
    sharpCanvas.width = w;
    sharpCanvas.height = h;
    bevelCanvas.width = w;
    bevelCanvas.height = h;
    texWidth = w;
    texHeight = h;

    const cs = getComputedStyle(textEl);
    const fontSize = parseFloat(cs.fontSize) || 120;
    const padLeft = parseFloat(cs.paddingLeft) || 0;
    const padTop = parseFloat(cs.paddingTop) || 0;
    const padBottom = parseFloat(cs.paddingBottom) || 0;
    const contentH = rect.height - padTop - padBottom;
    const text = (textEl.textContent || 'FORXY').trim();

    sharpCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sharpCtx.clearRect(0, 0, totalW, totalH);
    sharpCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in sharpCtx) sharpCtx.letterSpacing = cs.letterSpacing;
    sharpCtx.textAlign = 'left';
    sharpCtx.textBaseline = 'alphabetic';
    sharpCtx.fillStyle = '#ffffff';

    const m = sharpCtx.measureText(text);
    const ascent = m.actualBoundingBoxAscent || fontSize * 0.72;
    const descent = m.actualBoundingBoxDescent || 0;
    const baselineY = CANVAS_PAD + padTop + (contentH + ascent - descent) * 0.5;
    const drawX = CANVAS_PAD + padLeft + Math.max(0, m.actualBoundingBoxLeft || 0);
    sharpCtx.fillText(text, drawX, baselineY);

    glyphTopUv = 1 - (baselineY - ascent) / totalH;
    glyphBottomUv = 1 - (baselineY + descent) / totalH;

    const blurPx = Math.max(4, Math.min(13, fontSize * 0.068)) * dpr;
    bevelCtx.setTransform(1, 0, 0, 1, 0, 0);
    bevelCtx.clearRect(0, 0, w, h);
    bevelCtx.filter = `blur(${blurPx.toFixed(1)}px)`;
    bevelCtx.drawImage(sharpCanvas, 0, 0);
    bevelCtx.filter = 'none';

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sharpTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sharpCanvas);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bevelTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bevelCanvas);

    wordmark.classList.add('has-webgl');
    return true;
  }

  function render() {
    if (!program || !texWidth || !texHeight || gl.isContextLost()) return;
    gl.viewport(0, 0, texWidth, texHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sharpTex);
    gl.uniform1i(locs.sharpTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bevelTex);
    gl.uniform1i(locs.bevelTex, 1);

    gl.uniform1f(locs.time, simTime);
    gl.uniform2f(locs.res, texWidth, texHeight);
    gl.uniform1f(locs.dark, currentDark);
    gl.uniform2f(locs.pointer, pointerX, pointerY);
    gl.uniform2f(locs.glyphY, glyphBottomUv, glyphTopUv);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function shouldAnimate() {
    return !reducedMotion.matches && inView && document.visibilityState !== 'hidden';
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrame = 0;
  }

  function tick(now) {
    rafId = null;
    if (!shouldAnimate()) return;
    const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
    lastFrame = now;
    simTime += dt;

    const ease = Math.min(1, dt * 7);
    currentDark += (targetDark - currentDark) * ease;
    pointerX += (targetPointerX - pointerX) * ease;
    pointerY += (targetPointerY - pointerY) * ease;

    render();
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!shouldAnimate()) return;
    if (rafId === null) {
      lastFrame = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function updateTheme() {
    targetDark = isDark() ? 1 : 0;
    if (!shouldAnimate()) {
      currentDark = targetDark;
      render();
    }
  }

  footer.addEventListener('pointermove', (e) => {
    const r = wordmark.getBoundingClientRect();
    if (!r.width || !r.height) return;
    targetPointerX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    targetPointerY = Math.max(-1, Math.min(1, 1 - ((e.clientY - r.top) / r.height) * 2));
  });

  footer.addEventListener('pointerleave', () => {
    targetPointerX = 0;
    targetPointerY = 0;
  });

  if (els.colorSchemeMeta) {
    new MutationObserver(updateTheme).observe(els.colorSchemeMeta, {
      attributes: true,
      attributeFilter: ['content'],
    });
  }
  darkMedia.addEventListener('change', updateTheme);

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      stopLoop();
      currentDark = targetDark;
      pointerX = 0;
      pointerY = 0;
      render();
    } else {
      startLoop();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (shouldAnimate()) startLoop();
    else stopLoop();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      if (shouldAnimate()) startLoop();
      else stopLoop();
    }, { rootMargin: '120px 0px' }).observe(footer);
  }

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stopLoop();
    wordmark.classList.remove('has-webgl');
  });

  canvas.addEventListener('webglcontextrestored', () => {
    if (initGlResources() && buildGlyphTextures()) {
      render();
      startLoop();
    }
  });

  const ro = new ResizeObserver(() => {
    if (buildGlyphTextures()) render();
  });
  ro.observe(textEl);

  const boot = () => {
    if (buildGlyphTextures()) {
      render();
      startLoop();
    }
  };

  requestAnimationFrame(boot);
  document.fonts?.ready?.then(boot);
})();
