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
  tabOther: $('#tab-other'),
  panelDownloader: $('#panel-downloader'),
  panelConverter: $('#panel-converter'),
  panelOther: $('#panel-other'),
  otherBody: $('#other-body'),
  otherToolsTabs: $('#other-tools-tabs'),
  otherTabCompress: $('#other-tab-compress'),
  otherTabTrimmer: $('#other-tab-trimmer'),
  otherTabPdf: $('#other-tab-pdf'),
  otherPanelCompress: $('#other-panel-compress'),
  otherPanelTrimmer: $('#other-panel-trimmer'),
  otherPanelPdf: $('#other-panel-pdf'),
  compressDropzone: $('#compress-dropzone'),
  compressChoose: $('#compress-choose'),
  compressChooseFolder: $('#compress-choose-folder'),
  compressMessage: $('#compress-message'),
  compressCard: $('#compress-card'),
  compressTitle: $('#compress-title'),
  compressSummary: $('#compress-summary'),
  compressAdd: $('#compress-add'),
  compressAddFolder: $('#compress-add-folder'),
  compressClearDone: $('#compress-clear-done'),
  compressClear: $('#compress-clear'),
  compressList: $('#compress-list'),
  compressDropStrip: $('#compress-drop-strip'),
  compressLevel: $('#compress-level'),
  compressFormatMode: $('#compress-format-mode'),
  compressTargetRow: $('#compress-target-row'),
  compressTargetPresets: $('#compress-target-presets'),
  compressTargetMb: $('#compress-target-mb'),
  compressMaxdimGroup: $('#compress-maxdim-group'),
  compressMaxdim: $('#compress-maxdim'),
  compressCodecGroup: $('#compress-codec-group'),
  compressCodec: $('#compress-codec'),
  compressStripMeta: $('#compress-strip-meta'),
  compressCapFpsWrap: $('#compress-cap-fps-wrap'),
  compressCapFps: $('#compress-cap-fps'),
  compressRemoveAudioWrap: $('#compress-remove-audio-wrap'),
  compressRemoveAudio: $('#compress-remove-audio'),
  compressStart: $('#compress-start'),
  compressStartLabel: $('#compress-start .btn-label'),
  compressCancel: $('#compress-cancel'),
  compressAfter: $('#compress-after'),
  compressOpenFile: $('#compress-open-file'),
  compressOpenDir: $('#compress-open-dir'),
  compressCopyAll: $('#compress-copy-all'),
  compressRetry: $('#compress-retry'),
  compareDialog: $('#compress-compare-dialog'),
  compareTitle: $('#compare-title'),
  compareMeta: $('#compare-meta'),
  compareStage: $('#compare-stage'),
  compareBeforeImg: $('#compare-before-img'),
  compareAfterImg: $('#compare-after-img'),
  compareBeforeTag: $('#compare-before-tag'),
  compareAfterTag: $('#compare-after-tag'),
  compareSlider: $('#compare-slider'),
  trimDropzone: $('#trim-dropzone'),
  trimChoose: $('#trim-choose'),
  trimMessage: $('#trim-message'),
  trimCard: $('#trim-card'),
  trimBadge: $('#trim-badge'),
  trimExt: $('#trim-ext'),
  trimKindLabel: $('#trim-kind-label'),
  trimName: $('#trim-name'),
  trimMeta: $('#trim-meta'),
  trimSize: $('#trim-size'),
  trimClipSpec: $('#trim-clip-spec'),
  trimChange: $('#trim-change'),
  trimClear: $('#trim-clear'),
  trimPlayerWrap: $('#trim-player-wrap'),
  trimVideo: $('#trim-video'),
  trimAudio: $('#trim-audio'),
  trimPreviewNote: $('#trim-preview-note'),
  trimRangeSummary: $('#trim-range-summary'),
  trimTrackWrap: $('#trim-track-wrap'),
  trimWaveform: $('#trim-waveform'),
  trimStartRange: $('#trim-start-range'),
  trimEndRange: $('#trim-end-range'),
  trimStartInput: $('#trim-start-input'),
  trimEndInput: $('#trim-end-input'),
  trimMarkStart: $('#trim-mark-start'),
  trimMarkEnd: $('#trim-mark-end'),
  trimPlaySelection: $('#trim-play-selection'),
  trimLoop: $('#trim-loop'),
  trimSpeed: $('#trim-speed'),
  trimVolumeBox: $('#trim-volume-box'),
  trimMeterFill: $('#trim-meter-fill'),
  trimDbReadout: $('#trim-db-readout'),
  trimDbReset: $('#trim-db-reset'),
  trimDbSlider: $('#trim-db-slider'),
  trimDbPresets: $('#trim-db-presets'),
  trimLoudnessHint: $('#trim-loudness-hint'),
  trimNormalize: $('#trim-normalize'),
  trimMuteWrap: $('#trim-mute-wrap'),
  trimMute: $('#trim-mute'),
  trimFadeIn: $('#trim-fade-in'),
  trimFadeOut: $('#trim-fade-out'),
  trimMode: $('#trim-mode'),
  trimFormat: $('#trim-format'),
  trimStart: $('#trim-start'),
  trimStartLabel: $('#trim-start .btn-label'),
  trimCancel: $('#trim-cancel'),
  trimAfter: $('#trim-after'),
  trimOpenFile: $('#trim-open-file'),
  trimOpenFolder: $('#trim-open-folder'),
  trimCopyFile: $('#trim-copy-file'),
  pdfOpsBar: $('#pdf-ops-bar'),
  pdfDropzone: $('#pdf-dropzone'),
  pdfDropTitle: $('#pdf-drop-title'),
  pdfDropSub: $('#pdf-drop-sub'),
  pdfChoose: $('#pdf-choose'),
  pdfChooseLabel: $('#pdf-choose-label'),
  pdfMessage: $('#pdf-message'),
  pdfCard: $('#pdf-card'),
  pdfCardKicker: $('#pdf-card-kicker'),
  pdfCardTitle: $('#pdf-card-title'),
  pdfCardSummary: $('#pdf-card-summary'),
  pdfSort: $('#pdf-sort'),
  pdfReverse: $('#pdf-reverse'),
  pdfAdd: $('#pdf-add'),
  pdfClear: $('#pdf-clear'),
  pdfList: $('#pdf-list'),
  pdfDropStrip: $('#pdf-drop-strip'),
  pdfPageGridWrap: $('#pdf-page-grid-wrap'),
  pdfPageGridStatus: $('#pdf-page-grid-status'),
  pdfPageGridActions: $('#pdf-page-grid-actions'),
  pdfPageGrid: $('#pdf-page-grid'),
  pdfNameRow: $('#pdf-name-row'),
  pdfOutputName: $('#pdf-output-name'),
  pdfOptSplit: $('#pdf-opt-split'),
  pdfSplitMode: $('#pdf-split-mode'),
  pdfSplitRangeGroup: $('#pdf-split-range-group'),
  pdfSplitRanges: $('#pdf-split-ranges'),
  pdfSplitEveryGroup: $('#pdf-split-every-group'),
  pdfSplitEvery: $('#pdf-split-every'),
  pdfOptOrganize: $('#pdf-opt-organize'),
  pdfRotateDeg: $('#pdf-rotate-deg'),
  pdfRotateRangesGroup: $('#pdf-rotate-ranges-group'),
  pdfRotateRanges: $('#pdf-rotate-ranges'),
  pdfRemoveRanges: $('#pdf-remove-ranges'),
  pdfOptImages: $('#pdf-opt-images'),
  pdfImgPagesize: $('#pdf-img-pagesize'),
  pdfImgMargin: $('#pdf-img-margin'),
  pdfStart: $('#pdf-start'),
  pdfStartLabel: $('#pdf-start .btn-label'),
  pdfAfter: $('#pdf-after'),
  pdfOpenFile: $('#pdf-open-file'),
  pdfOpenFolder: $('#pdf-open-folder'),
  pdfCopyFile: $('#pdf-copy-file'),
  convertBody: $('#convert-body'),
  convertDropzone: $('#convert-dropzone'),
  convertChoose: $('#convert-choose'),
  convertChooseFolder: $('#convert-choose-folder'),
  convertMessage: $('#convert-message'),
  convertCard: $('#convert-card'),
  convertBadge: $('#convert-badge'),
  convertThumb: $('#convert-thumb'),
  convertExt: $('#convert-ext'),
  convertKindLabel: $('#convert-kind-label'),
  convertName: $('#convert-name'),
  convertMeta: $('#convert-meta'),
  convertSize: $('#convert-size'),
  convertSpec: $('#convert-spec'),
  convertAddMore: $('#convert-add-more'),
  convertChange: $('#convert-change'),
  convertClear: $('#convert-clear'),
  convertCategoryGroup: $('#convert-category-group'),
  convertCatVideoLabel: $('#convert-cat-video-label'),
  convertCatAudioLabel: $('#convert-cat-audio-label'),
  convertQualityLabel: $('#convert-quality-label'),
  convertQuality: $('#convert-quality'),
  convertResizeRow: $('#convert-resize-row'),
  convertResize: $('#convert-resize'),
  convertFormats: $('#convert-formats'),
  convertStart: $('#convert-start'),
  convertStartLabel: $('#convert-start .btn-label'),
  convertCancel: $('#convert-cancel'),
  convertAfter: $('#convert-after'),
  convertOpenFile: $('#convert-open-file'),
  convertOpenFolder: $('#convert-open-folder'),
  convertCopyFile: $('#convert-copy-file'),
  convertBatchCard: $('#convert-batch-card'),
  batchTitle: $('#batch-title'),
  batchSummary: $('#batch-summary'),
  batchAdd: $('#batch-add'),
  batchAddFolder: $('#batch-add-folder'),
  batchClearDone: $('#batch-clear-done'),
  batchClear: $('#batch-clear'),
  batchToolbar: $('#batch-toolbar'),
  batchFilterPills: $('#batch-filter-pills'),
  batchBulkBar: $('#batch-bulk-bar'),
  batchBulkLabel: $('#batch-bulk-label'),
  batchBulkFormat: $('#batch-bulk-format'),
  batchBulkQuality: $('#batch-bulk-quality'),
  batchBulkResize: $('#batch-bulk-resize'),
  batchList: $('#batch-list'),
  batchDropStrip: $('#batch-drop-strip'),
  batchStart: $('#batch-start'),
  batchStartLabel: $('#batch-start .btn-label'),
  batchCancel: $('#batch-cancel'),
  batchAfter: $('#batch-after'),
  batchOpenDir: $('#batch-open-dir'),
  batchCopyAll: $('#batch-copy-all'),
  batchRetry: $('#batch-retry'),
  result: $('#result'),
  thumb: $('#thumb'),
  thumbFallback: $('#thumb-fallback'),
  duration: $('#duration'),
  source: $('#source'),
  title: $('#title'),
  author: $('#author'),
  size: $('#size'),
  spec: $('#spec'),
  videoControls: $('#video-controls'),
  imageControls: $('#image-controls'),
  galleryWrap: $('#gallery-wrap'),
  galleryCount: $('#gallery-count'),
  galleryToggleAll: $('#gallery-toggle-all'),
  galleryGrid: $('#gallery-grid'),
  imageFormat: $('#image-format'),
  qualityLabel: $('#quality-label'),
  quality: $('#quality'),
  download: $('#download'),
  downloadLabel: $('#download .btn-label'),
  cancel: $('#cancel'),
  after: $('#after'),
  openFile: $('#open-file'),
  openFolder: $('#open-folder'),
  copyFile: $('#copy-file'),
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
  otherPipeline: $('#other-pipeline'),
  otherPipelineStage: $('#other-pipeline-stage'),
  otherPipelineWires: $('#other-pipeline-wires'),
  otherWireTracks: $('#other-wire-tracks'),
  otherWireBeams: $('#other-wire-beams'),
  otherWirePorts: $('#other-wire-ports'),
  otherPipelineInput: $('#other-pipeline-input'),
  otherPipelineInputLabel: $('#other-pipeline-input-label'),
  otherPipelineHub: $('#other-pipeline-hub'),
  otherHubGlow: $('#other-hub-glow'),
  otherHubWave: $('#other-hub-wave'),
  forxyFooter: $('#forxy-footer'),
  forxyWordmark: $('#forxy-wordmark'),
  forxyText: $('#forxy-text'),
  forxyCanvas: $('#forxy-canvas'),
  colorSchemeMeta: $('meta[name="color-scheme"]'),
};

const PLATFORMS = {
  YouTube: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/i,
  X: /(^|\.)(x\.com|twitter\.com|fxtwitter\.com|vxtwitter\.com|fixupx\.com|fixvx\.com|pbs\.twimg\.com)$/i,
  Threads: /(^|\.)(threads\.net|threads\.com)$/i,
  Pinterest: /(^|\.)pinterest\.[a-z.]+$|(^|\.)pin\.it$|(^|\.)pinimg\.com$/i,
  TikTok: /(^|\.)tiktok\.com$/i,
  Instagram: /(^|\.)instagram\.com$/i,
  Facebook: /(^|\.)facebook\.com$|(^|\.)fb\.com$|(^|\.)fb\.watch$/i,
};

const SHORT_TIER = { '2160p': '4K', '1440p': '2K' };
const IMAGE_FORMAT_LABELS = { original: 'Original', png: 'PNG', jpg: 'JPG', webp: 'WEBP' };

let info = null;
let kind = 'video';
let selectedQuality = '1080p';
let selectedImageFormat = 'original';
let selectedGalleryIndices = new Set();
let current = null; // recent entry for the link in `info`
let recentItems = [];
let jobId = null;
let startingJob = false;
let cancelRequested = false;
const pendingJobEvents = new Map(); // id -> Array<{ type, data }>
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
let activeOtherTool = 'compress';
const otherHasResult = { compress: false, trimmer: false, pdf: false };
let pauseTrimmerPreview = () => {};

function getOtherFormatBadge() {
  if (activeOtherTool === 'trimmer') return 'TRIM · VOLUME · dB';
  if (activeOtherTool === 'pdf') return 'PDF · MERGE · SPLIT · IMAGES';
  return 'COMPRESS · VIDEO · IMG · AUDIO';
}

function syncOtherBodyState() {
  if (!els.otherBody) return;
  els.otherBody.classList.toggle('has-result', Boolean(otherHasResult[activeOtherTool]));
  if (activeMode === 'other' && els.windowFormats) {
    els.windowFormats.textContent = getOtherFormatBadge();
  }
  syncOtherPipelineState();
}

const modeStatus = {
  downloader: { state: 'idle', text: 'mainframe' },
  converter: { state: 'idle', text: 'converter' },
  other: { state: 'idle', text: 'other' },
};

const otherToolStatus = {
  compress: { state: 'idle', text: 'other' },
  trimmer: { state: 'idle', text: 'other' },
  pdf: { state: 'idle', text: 'other' },
};

function renderWindowStatus() {
  const s = activeMode === 'other'
    ? (otherToolStatus[activeOtherTool] || modeStatus.other)
    : modeStatus[activeMode];
  els.windowStatus.dataset.state = s.state;
  els.windowStatusText.textContent = s.text;
}

function setWindowStatus(state, text, mode = 'downloader', subTool = null) {
  if (mode === 'other') {
    const toolKey = subTool || activeOtherTool;
    if (toolKey in otherToolStatus) {
      otherToolStatus[toolKey] = { state, text };
    }
    if (toolKey === activeOtherTool) {
      modeStatus.other = { state, text };
      if (activeMode === 'other') renderWindowStatus();
    }
    return;
  }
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
  return 'That does not look like a valid media link.';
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

function isImageResult(item = info) {
  return !!item && (item.mediaType === 'image' || item.mediaType === 'gallery');
}

function defaultSaveLabel() {
  if (isImageResult()) {
    const total = info.items?.length || 1;
    if (total > 1) {
      const n = selectedGalleryIndices.size;
      if (n === 0) return 'Select items to save';
      return n === total ? `Save all ${total} items` : `Save ${n} of ${total} items`;
    }
    const fmt = selectedImageFormat === 'original'
      ? (info.items?.[0]?.ext || 'image').toUpperCase()
      : selectedImageFormat.toUpperCase();
    return `Save picture (${fmt})`;
  }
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

let refreshOtherPipeline = () => {};
let selectOtherToolFromPipeline = null;
const otherPipelineInputs = { compress: '', trimmer: '', pdf: '' };
const otherPipelineWorking = { compress: false, trimmer: false, pdf: false };

function setOtherPipelineProcessing(tool, active) {
  if (tool in otherPipelineWorking) otherPipelineWorking[tool] = !!active;
  const anyWorking = otherPipelineWorking.compress || otherPipelineWorking.trimmer || otherPipelineWorking.pdf;
  els.otherPipeline?.classList.toggle('is-processing', anyWorking);
}

function setOtherPipelineInput(tool, label) {
  if (tool in otherPipelineInputs) otherPipelineInputs[tool] = label || '';
  syncOtherPipelineState();
}

function syncOtherPipelineState() {
  if (!els.otherPipeline) return;
  const activeInput = otherPipelineInputs[activeOtherTool] || '';
  if (els.otherPipelineInputLabel) {
    els.otherPipelineInputLabel.textContent = activeInput || 'Your files';
  }
  els.otherPipeline.classList.toggle('has-active-output', !!activeOtherTool);
  for (const node of els.otherPipeline.querySelectorAll('[data-other-tool]')) {
    node.classList.toggle('active', node.dataset.otherTool === activeOtherTool);
  }
  for (const wire of els.otherPipelineWires.querySelectorAll('[data-other-wire]')) {
    wire.classList.toggle('is-active', wire.dataset.otherWire === activeOtherTool);
  }
}

function stopCurrentJob() {
  if (startingJob) cancelRequested = true;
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
  if (isImageResult()) {
    const items = info.items || [];
    const total = items.length;
    if (total === 1) {
      const item = items[0];
      const extLabel = (selectedImageFormat === 'original' ? (item.ext || 'jpg') : selectedImageFormat).toUpperCase();
      els.size.textContent = item.size ? formatBytes(item.size) : (item.width && item.height ? `${item.width}×${item.height}` : 'Ready');
      els.spec.textContent = selectedImageFormat === 'original' ? `Original ${extLabel}` : `Convert to ${extLabel}`;
    } else {
      const selCount = selectedGalleryIndices.size;
      const parts = [];
      if (info.imageCount) parts.push(`${info.imageCount} ${info.imageCount === 1 ? 'photo' : 'photos'}`);
      if (info.videoCount) parts.push(`${info.videoCount} ${info.videoCount === 1 ? 'video' : 'videos'}`);
      els.size.textContent = `${selCount}/${total} selected`;
      els.spec.textContent = parts.join(' · ') || `${total} items`;
    }
    if (!jobId) {
      els.downloadLabel.textContent = defaultSaveLabel();
      els.download.disabled = total > 1 && selectedGalleryIndices.size === 0;
    }
    return;
  }

  const bytes = kind === 'video' ? info.sizes.video[selectedQuality] : info.sizes.audio[selectedQuality];
  els.size.textContent = bytes ? formatBytes(bytes) : 'Size unknown';
  els.spec.textContent = kind === 'video' ? `${selectedQuality} MP4` : `${selectedQuality} kbps MP3`;
  if (!jobId) {
    els.downloadLabel.textContent = defaultSaveLabel();
    els.download.disabled = false;
  }
}

function renderImageFormats() {
  const formats = info.imageFormats || ['original', 'png', 'jpg', 'webp'];
  els.imageFormat.replaceChildren(...formats.map((fmt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tier-btn';
    btn.dataset.value = fmt;
    btn.setAttribute('role', 'radio');
    const isActive = fmt === selectedImageFormat;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-checked', String(isActive));
    btn.textContent = IMAGE_FORMAT_LABELS[fmt] || fmt.toUpperCase();
    btn.addEventListener('click', () => {
      if (selectedImageFormat === fmt) return;
      selectedImageFormat = fmt;
      stopCurrentJob();
      renderImageFormats();
      updateSpec();
    });
    return btn;
  }));
}

function renderGallery() {
  const items = info?.items || [];
  const multi = items.length > 1;
  els.galleryWrap.hidden = !multi;
  if (!multi) return;

  const selCount = selectedGalleryIndices.size;
  els.galleryCount.textContent = `Post media (${selCount} of ${items.length} selected)`;
  els.galleryToggleAll.textContent = selCount === items.length ? 'Deselect all' : 'Select all';

  els.galleryGrid.replaceChildren(...items.map((item) => {
    const isSelected = selectedGalleryIndices.has(item.index);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `gallery-item${isSelected ? ' selected' : ''}`;
    btn.setAttribute('aria-pressed', String(isSelected));
    btn.title = `${item.type === 'video' ? 'Video' : 'Picture'} #${item.index + 1}${item.width && item.height ? ` (${item.width}×${item.height})` : ''}`;

    const img = document.createElement('img');
    img.referrerPolicy = 'no-referrer';
    img.src = item.thumbnail;
    img.alt = '';
    img.loading = 'lazy';
    btn.append(img);

    const check = document.createElement('span');
    check.className = 'gallery-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = '<svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2.2 6.2 4.8 8.8 9.8 3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    btn.append(check);

    const badge = document.createElement('span');
    badge.className = 'gallery-badge';
    badge.textContent = item.type === 'video' ? 'MP4' : (item.ext || 'IMG').toUpperCase();
    btn.append(badge);

    btn.addEventListener('click', () => {
      stopCurrentJob();
      if (selectedGalleryIndices.has(item.index)) selectedGalleryIndices.delete(item.index);
      else selectedGalleryIndices.add(item.index);
      renderGallery();
      updateSpec();
    });
    return btn;
  }));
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
  els.after.hidden = true;
  els.thumb.removeAttribute('src');
  els.thumb.hidden = !info.thumbnail;
  els.thumbFallback.hidden = !!info.thumbnail;
  if (info.thumbnail) els.thumb.src = info.thumbnail;
  els.source.textContent = info.source;
  els.title.textContent = info.title;
  els.author.textContent = info.author;

  const imageMode = isImageResult();
  els.videoControls.hidden = imageMode;
  els.imageControls.hidden = !imageMode;

  if (imageMode) {
    const items = info.items || [];
    selectedImageFormat = info.defaultImageFormat || 'original';
    selectedGalleryIndices = new Set(items.map((it) => it.index));
    if (items.length > 1) {
      els.duration.textContent = `${items.length} items`;
    } else if (info.dimensions?.width && info.dimensions?.height) {
      els.duration.textContent = `${info.dimensions.width}×${info.dimensions.height}`;
    } else {
      els.duration.textContent = (items[0]?.ext || 'IMG').toUpperCase();
    }
    renderGallery();
    renderImageFormats();
    updateSpec();
  } else {
    els.duration.textContent = formatDuration(info.duration);
    setKind(kind);
  }
  setWindowStatus('ready', 'Ready to download');
}

function onThumbError() {
  els.thumb.hidden = true;
  els.thumbFallback.hidden = false;
}

async function startDownload() {
  if (!info || jobId || startingJob) return;
  const imageMode = isImageResult();
  if (imageMode && info.items?.length > 1 && selectedGalleryIndices.size === 0) {
    return setMessage('Select at least one item to download.', true);
  }
  startingJob = true;
  cancelRequested = false;
  lastPercent = 0;
  lastSavedId = null;
  els.after.hidden = true;
  setStatus('Working');
  setWindowStatus('working', imageMode ? 'Downloading media...' : 'Preparing stream...');
  els.downloadLabel.textContent = imageMode ? 'Downloading...' : 'Preparing stream...';
  els.download.disabled = true;
  els.download.classList.add('is-working', 'is-indeterminate');
  setPipelineDownloading(true);
  setDownloadProgress(0);
  els.cancel.hidden = false;
  try {
    const payload = imageMode
      ? {
          url: info.url,
          resolveId: info.resolveId,
          kind: info.mediaType,
          imageFormat: selectedImageFormat,
          selectedIndices: [...selectedGalleryIndices],
          title: info.title,
        }
      : {
          url: info.url,
          resolveId: info.resolveId,
          kind,
          quality: selectedQuality,
          title: info.title,
        };
    const startedId = await api.start(payload);
    startingJob = false;
    if (cancelRequested) {
      cancelRequested = false;
      pendingJobEvents.delete(startedId);
      api.cancel(startedId);
      return;
    }
    jobId = startedId;
    // Replay any fast progress/completion events that arrived before api.start() resolved
    const queued = pendingJobEvents.get(startedId);
    if (queued) {
      pendingJobEvents.delete(startedId);
      for (const evt of queued) handleJobEvent(evt.type, evt.data);
    }
  } catch (err) {
    startingJob = false;
    if (cancelRequested) {
      cancelRequested = false;
      return;
    }
    setPipelineDownloading(false);
    setStatus('Failed');
    setWindowStatus('error', 'Download failed');
    setMessage(errorText(err), true);
    resetDownloadButton();
  }
}

els.galleryToggleAll?.addEventListener('click', () => {
  if (!info?.items?.length) return;
  stopCurrentJob();
  if (selectedGalleryIndices.size === info.items.length) {
    selectedGalleryIndices.clear();
  } else {
    selectedGalleryIndices = new Set(info.items.map((it) => it.index));
  }
  renderGallery();
  updateSpec();
});

for (const badge of document.querySelectorAll('#platforms [data-platform]')) {
  badge.addEventListener('click', () => els.input.focus());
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
    const recentMeta = info.mediaType === 'gallery'
      ? `${info.items?.length || 0} items`
      : info.mediaType === 'image'
        ? (info.dimensions ? `${info.dimensions.width}×${info.dimensions.height}` : 'Picture')
        : '';
    current = { title: info.title, duration: info.duration, meta: recentMeta, status: 'Ready' };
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
  if (!jobId && !startingJob) return;
  stopCurrentJob();
  setStatus('Ready');
});

function resetCopyButton(btn) {
  if (!btn) return;
  if (btn._copyTimer) {
    clearTimeout(btn._copyTimer);
    btn._copyTimer = null;
  }
  btn.disabled = false;
  btn.classList.remove('is-copied');
  const copyIcon = btn.querySelector('.copy-icon');
  const checkIcon = btn.querySelector('.check-icon');
  const label = btn.querySelector('.btn-label');
  if (copyIcon) copyIcon.hidden = false;
  if (checkIcon) checkIcon.hidden = true;
  if (label) label.textContent = btn.dataset.defaultLabel || 'Copy file';
}

async function handleCopyFile(btn, savedId, onError) {
  if (!btn || !savedId || btn.disabled) return;
  if (btn._copyTimer) {
    clearTimeout(btn._copyTimer);
    btn._copyTimer = null;
  }
  btn.disabled = true;
  try {
    const res = await api.copyFile(savedId);
    if (!res?.ok) {
      resetCopyButton(btn);
      if (onError) onError(res?.error || 'Could not copy file to clipboard.');
      return;
    }
    btn.disabled = false;
    btn.classList.add('is-copied');
    const copyIcon = btn.querySelector('.copy-icon');
    const checkIcon = btn.querySelector('.check-icon');
    const label = btn.querySelector('.btn-label');
    if (copyIcon) copyIcon.hidden = true;
    if (checkIcon) checkIcon.hidden = false;
    if (label) label.textContent = res.count > 1 ? `Copied ${res.count} files` : 'Copied!';
    btn._copyTimer = setTimeout(() => resetCopyButton(btn), 1800);
  } catch {
    resetCopyButton(btn);
    if (onError) onError('Could not copy file to clipboard.');
  }
}

async function handleCopyManyFiles(btn, savedIds, onError) {
  if (!btn || !savedIds?.length || btn.disabled) return;
  if (btn._copyTimer) {
    clearTimeout(btn._copyTimer);
    btn._copyTimer = null;
  }
  btn.disabled = true;
  try {
    const res = api.copyFiles
      ? await api.copyFiles(savedIds)
      : await api.copyFile(savedIds[0]);
    if (!res?.ok) {
      resetCopyButton(btn);
      if (onError) onError(res?.error || 'Could not copy files to clipboard.');
      return;
    }
    btn.disabled = false;
    btn.classList.add('is-copied');
    const copyIcon = btn.querySelector('.copy-icon');
    const checkIcon = btn.querySelector('.check-icon');
    const label = btn.querySelector('.btn-label');
    if (copyIcon) copyIcon.hidden = true;
    if (checkIcon) checkIcon.hidden = false;
    if (label) label.textContent = res.count > 1 ? `Copied ${res.count} files` : 'Copied!';
    btn._copyTimer = setTimeout(() => resetCopyButton(btn), 2000);
  } catch {
    resetCopyButton(btn);
    if (onError) onError('Could not copy files to clipboard.');
  }
}

els.openFile.addEventListener('click', () => lastSavedId && api.openFile(lastSavedId));
els.openFolder.addEventListener('click', () => lastSavedId && api.openFolder(lastSavedId));
els.copyFile?.addEventListener('click', () => handleCopyFile(els.copyFile, lastSavedId, (msg) => setMessage(msg, true)));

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
    case 'downloading-image':
      return {
        button: `Downloading picture ${whole}%${speedText}`,
        status: `Downloading picture ${whole}%`,
        badge: `${whole}%`,
      };
    case 'converting-image':
      return {
        button: 'Converting picture...',
        status: 'Converting picture...',
        badge: 'Converting',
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

function handleJobEvent(type, data) {
  if (startingJob && !jobId && data?.id) {
    if (!pendingJobEvents.has(data.id)) pendingJobEvents.set(data.id, []);
    pendingJobEvents.get(data.id).push({ type, data });
    return;
  }
  if (!data || data.id !== jobId) return;

  if (type === 'progress') {
    const { percent, speed, phase } = data;
    els.download.classList.remove('is-indeterminate');
    lastPercent = Math.max(lastPercent, Math.min(99, percent));
    const whole = Math.floor(lastPercent);
    setDownloadProgress(lastPercent);
    const labels = formatProgressLabels(phase, whole, speed);
    els.downloadLabel.textContent = labels.button;
    setWindowStatus('working', labels.status);
    setStatus(labels.badge);
  } else if (type === 'done') {
    const { id, name } = data;
    jobId = null;
    lastSavedId = id;
    setPipelineDownloading(false);
    resetDownloadButton('Save again');
    resetCopyButton(els.copyFile);
    els.after.hidden = false;
    setWindowStatus('saved', 'Saved');
    setStatus('Saved');
    setMessage(`Saved ${name}`);
  } else if (type === 'failed') {
    const { message } = data;
    jobId = null;
    setPipelineDownloading(false);
    resetDownloadButton();
    setWindowStatus('error', 'Download failed');
    setStatus('Failed');
    setMessage(message, true);
  }
}

api.on('job:progress', (data) => handleJobEvent('progress', data));
api.on('job:done', (data) => handleJobEvent('done', data));
api.on('job:failed', (data) => handleJobEvent('failed', data));

/* Mode tabs (Downloader | Converter | Other) */
(function initModeTabs() {
  const tabs = [els.tabDownloader, els.tabConverter, els.tabOther].filter(Boolean);
  const panels = {
    downloader: els.panelDownloader,
    converter: els.panelConverter,
    other: els.panelOther,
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
      if (mode === 'converter') els.windowFormats.textContent = 'LOCAL · ALL FORMATS';
      else if (mode === 'other') els.windowFormats.textContent = getOtherFormatBadge();
      else els.windowFormats.textContent = 'MP4 · MP3 · IMG';
    }
    if (mode !== 'other') pauseTrimmerPreview();
    if (els.pipeline) els.pipeline.hidden = mode !== 'downloader';
    if (els.convertPipeline) els.convertPipeline.hidden = mode !== 'converter';
    if (els.otherPipeline) els.otherPipeline.hidden = mode !== 'other';
    if (mode === 'converter') requestAnimationFrame(() => refreshConvertPipeline());
    if (mode === 'other') requestAnimationFrame(() => refreshOtherPipeline());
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
  panels.other?.addEventListener('beforematch', () => selectMode('other'));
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
  const IMAGE_RESIZE_TIERS = [
    { value: '0', label: 'Original' },
    { value: '1920', label: '1920px' },
    { value: '1280', label: '1280px' },
    { value: '800', label: '800px' },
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

  const FAMILY_TAB_LABELS = {
    media: 'Video & Audio',
    image: 'Images',
    document: 'Documents',
    data: 'Data & Sheets',
  };

  let fileInfo = null;
  let convertCategory = 'video';
  let convertFormat = 'mp4';
  let convertQuality = 'balanced';
  let convertMaxSize = 0;
  let convertJobId = null;
  let startingConvertJob = false;
  let convertCancelRequested = false;
  let convertSavedId = null;
  let convertRecent = null;
  let convertPercent = 0;

  let batchItems = [];
  let batchFilter = 'all';
  let expandedBatchUid = null;
  let batchRunning = false;
  let batchUidSeq = 0;
  let startingBatchCount = 0;
  const batchJobsById = new Map();
  const pendingConvertEvents = new Map(); // id -> Array<{ type, data }>
  const BATCH_CONCURRENCY = 3;
  if (els.batchCopyAll) els.batchCopyAll.dataset.defaultLabel = 'Copy all saved';

  function supportsImageResize(category, format) {
    return category === 'image' && format !== 'ico' && format !== 'pdf';
  }

  function availableFormatsFor(category, srcExt) {
    const list = CONVERT_SPECS[category] || [];
    if (category === 'document' && srcExt && srcExt.toLowerCase() === 'pdf') {
      return list.filter((f) => f.value !== 'pdf');
    }
    return list;
  }

  function formatSpecFor(category, format, srcExt = '') {
    const list = availableFormatsFor(category, srcExt);
    return list.find((f) => f.value === format) || list[0];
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

  function formatTargetSummary(category, format, quality, maxSize) {
    const spec = formatSpecFor(category, format);
    const tierObj = spec.tiers.find((t) => t.value === quality);
    const parts = [spec.label];
    if (tierObj?.label) parts.push(tierObj.label);
    if (supportsImageResize(category, format) && Number(maxSize) > 0) {
      parts.push(`≤${maxSize}px`);
    }
    return `→ ${parts.join(' · ')}`;
  }

  function formatMetaLine(infoObj) {
    if (infoObj.metaSummary) return infoObj.metaSummary;
    const metaParts = [];
    if (infoObj.width && infoObj.height) metaParts.push(`${infoObj.width}×${infoObj.height}`);
    if (infoObj.duration) metaParts.push(formatDuration(infoObj.duration));
    const codecs = [infoObj.vcodec, infoObj.acodec].filter(Boolean).join(' / ');
    if (codecs) metaParts.push(codecs);
    return metaParts.join(' · ') || 'Media file';
  }

  function renderTierButtons(container, options, activeValue, onSelect) {
    container.replaceChildren(...options.map((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tier-btn';
      btn.dataset.value = String(opt.value);
      btn.setAttribute('role', 'radio');
      const isActive = String(opt.value) === String(activeValue);
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', String(isActive));
      btn.textContent = opt.label;
      btn.addEventListener('click', () => onSelect(opt));
      return btn;
    }));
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

  function pushRecentItem(item) {
    recentItems = [item, ...recentItems].slice(0, 3);
    renderRecent();
  }

  function setButtonWorkingState(btn, labelEl, { working = false, indeterminate = false, progress = 0, label = '' }) {
    if (label) labelEl.textContent = label;
    btn.disabled = working;
    btn.classList.toggle('is-working', working);
    btn.classList.toggle('is-indeterminate', working && indeterminate);
    btn.style.setProperty('--progress', `${working && !indeterminate ? Math.max(0, Math.min(100, progress)) : 0}%`);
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
    setButtonWorkingState(els.convertStart, els.convertStartLabel, { working: false, label });
    els.convertCancel.hidden = true;
  }

  function stopConvertJob() {
    if (startingConvertJob) convertCancelRequested = true;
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
    els.convertSpec.textContent = formatTargetSummary(convertCategory, convertFormat, convertQuality, convertMaxSize);
    if (!convertJobId && !startingConvertJob) {
      els.convertStartLabel.textContent = defaultConvertLabel();
    }
    setConvertPipelineState(fileInfo.ext, convertCategory);
  }

  function renderConvertResize() {
    const show = supportsImageResize(convertCategory, convertFormat);
    els.convertResizeRow.hidden = !show;
    if (!show) return;
    renderTierButtons(els.convertResize, IMAGE_RESIZE_TIERS, String(convertMaxSize), (opt) => {
      const next = Number(opt.value) || 0;
      if (convertMaxSize === next) return;
      convertMaxSize = next;
      stopConvertJob();
      renderConvertResize();
      updateConvertSpec();
    });
  }

  function renderConvertQuality() {
    const spec = formatSpecFor(convertCategory, convertFormat, fileInfo?.ext);
    const tiers = spec.tiers || [];
    if (!tiers.some((t) => t.value === convertQuality)) {
      convertQuality = spec.def || tiers[0]?.value || '';
    }
    els.convertQualityLabel.textContent = spec.tierLabel || 'Quality';
    renderTierButtons(els.convertQuality, tiers, convertQuality, (t) => {
      if (convertQuality === t.value) return;
      convertQuality = t.value;
      stopConvertJob();
      renderConvertQuality();
      updateConvertSpec();
    });
  }

  function renderConvertFormats() {
    const list = availableFormatsFor(convertCategory, fileInfo?.ext);
    if (!list.some((f) => f.value === convertFormat)) {
      convertFormat = list[0].value;
      convertQuality = list[0].def;
    }
    renderTierButtons(els.convertFormats, list, convertFormat, (f) => {
      if (convertFormat === f.value) return;
      convertFormat = f.value;
      convertQuality = f.def;
      stopConvertJob();
      renderConvertFormats();
      renderConvertQuality();
      renderConvertResize();
      updateConvertSpec();
    });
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

  function loadProbedFile(infoObj) {
    stopConvertJob();
    stopBatchJobs();
    batchItems = [];
    batchFilter = 'all';
    expandedBatchUid = null;
    els.convertBatchCard.hidden = true;

    fileInfo = infoObj;
    els.convertBody.classList.add('has-result');
    els.convertDropzone.hidden = true;
    els.convertCard.hidden = false;

    const family = infoObj.family || 'media';
    convertCategory = infoObj.kind || (infoObj.hasVideo ? 'video' : 'audio');
    convertMaxSize = 0;

    if (els.convertBadge) {
      els.convertBadge.dataset.family = family;
      const hasThumb = Boolean(infoObj.previewUrl);
      els.convertBadge.classList.toggle('has-thumb', hasThumb);
      if (els.convertThumb) {
        els.convertThumb.hidden = !hasThumb;
        if (hasThumb) els.convertThumb.src = infoObj.previewUrl;
        else els.convertThumb.removeAttribute('src');
      }
    }
    els.convertExt.textContent = infoObj.ext.slice(0, 5);
    els.convertKindLabel.textContent = KIND_LABELS[convertCategory] || 'Local file';
    els.convertName.textContent = infoObj.name;
    els.convertMeta.textContent = formatMetaLine(infoObj);
    els.convertSize.textContent = formatBytes(infoObj.size);

    convertFormat = pickDefaultFormat(convertCategory, infoObj.ext);
    convertQuality = formatSpecFor(convertCategory, convertFormat, infoObj.ext).def;

    syncCategoryRadios();
    renderConvertFormats();
    renderConvertQuality();
    renderConvertResize();
    updateConvertSpec();

    convertRecent = {
      title: infoObj.name,
      duration: infoObj.duration || 0,
      meta: infoObj.duration ? '' : infoObj.ext,
      status: 'Ready',
    };
    pushRecentItem(convertRecent);
    setWindowStatus('ready', 'Ready to convert', 'converter');
  }

  /* ---- Batch Queue Helpers ---- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function makeRowIcon(paths, cls = '') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', '13');
    svg.setAttribute('height', '13');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    if (cls) svg.setAttribute('class', cls);
    for (const attrs of paths) {
      const tag = attrs.tag || 'path';
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) {
        if (k !== 'tag') el.setAttribute(k, String(v));
      }
      svg.append(el);
    }
    return svg;
  }

  function createBatchItem(probe, overrideTarget = null) {
    const family = probe.family || 'media';
    const initialCat = overrideTarget?.category || probe.kind || (probe.hasVideo ? 'video' : 'audio');
    const resolvedCat = (family === 'media' && initialCat === 'video' && !probe.hasVideo) ? 'audio'
      : (family === 'media' && initialCat === 'audio' && !probe.hasAudio) ? 'video'
        : initialCat;
    const fmt = overrideTarget?.format || pickDefaultFormat(resolvedCat, probe.ext);
    const spec = formatSpecFor(resolvedCat, fmt, probe.ext);
    const quality = (overrideTarget?.quality && spec.tiers.some((t) => t.value === overrideTarget.quality))
      ? overrideTarget.quality
      : spec.def;
    const maxSize = supportsImageResize(resolvedCat, spec.value) ? Number(overrideTarget?.maxSize || 0) : 0;

    return {
      uid: `b-${++batchUidSeq}`,
      probe,
      family,
      category: resolvedCat,
      format: spec.value,
      quality,
      maxSize,
      status: 'pending', // pending | running | done | failed | cancelled
      jobId: null,
      savedId: null,
      percent: null,
      phase: '',
      outputName: '',
      outputSize: 0,
      error: '',
    };
  }

  function batchFamilies() {
    const order = ['image', 'media', 'document', 'data'];
    const present = new Set(batchItems.map((it) => it.family));
    return order.filter((f) => present.has(f));
  }

  function itemHasExtraOptions(item) {
    const spec = formatSpecFor(item.category, item.format, item.probe.ext);
    return (spec.tiers && spec.tiers.length > 1) || supportsImageResize(item.category, item.format);
  }

  function presetChipLabel(item) {
    const spec = formatSpecFor(item.category, item.format, item.probe.ext);
    const parts = [];
    if (spec.tiers && spec.tiers.length > 1) {
      const tierObj = spec.tiers.find((t) => t.value === item.quality);
      if (tierObj?.label) parts.push(tierObj.label);
    }
    if (supportsImageResize(item.category, item.format) && Number(item.maxSize) > 0) {
      parts.push(`≤${item.maxSize}px`);
    }
    return parts.join(' · ') || 'Size';
  }

  function resetItemToPending(item) {
    if (item.status === 'running') return;
    item.status = 'pending';
    item.percent = null;
    item.phase = '';
    item.error = '';
    item.outputName = '';
    item.outputSize = 0;
  }

  function populateFormatSelectOptions(selectEl, { family, hasVideo = true, hasAudio = true, srcExt = '', includeMixed = false }) {
    selectEl.replaceChildren();
    if (includeMixed) {
      const mixedOpt = document.createElement('option');
      mixedOpt.value = '__mixed__';
      mixedOpt.textContent = 'Mixed';
      mixedOpt.disabled = true;
      selectEl.append(mixedOpt);
    }

    if (family === 'media') {
      const addGroup = (label, cat) => {
        const list = availableFormatsFor(cat, srcExt);
        if (!list.length) return;
        const group = document.createElement('optgroup');
        group.label = label;
        for (const f of list) {
          const opt = document.createElement('option');
          opt.value = `${cat}:${f.value}`;
          opt.textContent = f.label;
          group.append(opt);
        }
        selectEl.append(group);
      };
      if (hasVideo && hasAudio) {
        addGroup('Video', 'video');
        addGroup('Audio', 'audio');
      } else {
        const cat = hasVideo ? 'video' : 'audio';
        for (const f of availableFormatsFor(cat, srcExt)) {
          const opt = document.createElement('option');
          opt.value = `${cat}:${f.value}`;
          opt.textContent = f.label;
          selectEl.append(opt);
        }
      }
      return;
    }

    for (const f of availableFormatsFor(family, srcExt)) {
      const opt = document.createElement('option');
      opt.value = `${family}:${f.value}`;
      opt.textContent = f.label;
      selectEl.append(opt);
    }
  }

  function applySettingsToFamily(family, { category, format, quality, maxSize }) {
    const editable = batchItems.filter((it) => it.family === family && it.status !== 'running');
    const pendingPool = editable.filter((it) => it.status !== 'done');
    const targets = pendingPool.length > 0 ? pendingPool : editable;

    for (const item of targets) {
      let cat = category;
      if (family === 'media') {
        if (cat === 'video' && !item.probe.hasVideo) cat = 'audio';
        if (cat === 'audio' && !item.probe.hasAudio) cat = 'video';
      }
      const spec = formatSpecFor(cat, format, item.probe.ext);
      const nextQuality = quality && spec.tiers.some((t) => t.value === quality) ? quality : spec.def;
      const nextMaxSize = supportsImageResize(cat, spec.value) ? Number(maxSize || 0) : 0;
      const changed = item.category !== cat
        || item.format !== spec.value
        || item.quality !== nextQuality
        || item.maxSize !== nextMaxSize;

      item.category = cat;
      item.format = spec.value;
      item.quality = nextQuality;
      item.maxSize = nextMaxSize;
      if (changed && item.status !== 'pending') resetItemToPending(item);
      updateBatchRowDom(item);
    }
    renderBatchHeader();
    renderBatchToolbar();
    updateBatchActionState();
  }

  function renderBatchHeader() {
    const totalBytes = batchItems.reduce((s, it) => s + (it.probe.size || 0), 0);
    const doneCount = batchItems.filter((it) => it.status === 'done').length;
    const failedCount = batchItems.filter((it) => it.status === 'failed').length;
    const runningCount = batchItems.filter((it) => it.status === 'running').length;
    const pendingCount = batchItems.filter((it) => it.status === 'pending' || it.status === 'cancelled').length;

    els.batchTitle.textContent = `${batchItems.length} ${batchItems.length === 1 ? 'file' : 'files'} · ${formatBytes(totalBytes)}`;
    const parts = [];
    if (runningCount) parts.push(`${runningCount} converting`);
    if (doneCount) parts.push(`${doneCount} saved`);
    if (failedCount) parts.push(`${failedCount} failed`);
    if (pendingCount && !batchRunning) parts.push(`${pendingCount} ready`);
    els.batchSummary.textContent = parts.join(' · ') || 'Pick any target format per file';

    if (els.batchClearDone) {
      els.batchClearDone.hidden = doneCount === 0 || batchRunning;
    }
  }

  function batchBadgeText(item) {
    if (item.status === 'done') return 'Saved';
    if (item.status === 'failed') return 'Failed';
    if (item.status === 'cancelled') return 'Stopped';
    if (item.status === 'running') {
      return typeof item.percent === 'number'
        ? `${Math.round(item.percent)}%`
        : formatConvertLabels(item.phase, null, null, item.format).badge;
    }
    return 'Ready';
  }

  function formatSizeDelta(inBytes, outBytes) {
    if (!inBytes || !outBytes) return null;
    const pct = Math.round(((outBytes - inBytes) / inBytes) * 100);
    if (pct === 0) return { text: '0%', smaller: false };
    return { text: pct > 0 ? `+${pct}%` : `${pct}%`, smaller: pct < 0 };
  }

  function renderRowOptionsDrawer(li, item) {
    const drawer = li.querySelector('.batch-item-options');
    if (!drawer) return;
    const isOpen = expandedBatchUid === item.uid && itemHasExtraOptions(item) && item.status !== 'running';
    drawer.hidden = !isOpen;
    li.classList.toggle('is-expanded', isOpen);
    const presetBtn = li.querySelector('.batch-preset-btn');
    if (presetBtn) presetBtn.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) return;

    drawer.replaceChildren();
    const spec = formatSpecFor(item.category, item.format, item.probe.ext);

    if (spec.tiers && spec.tiers.length > 1) {
      const group = document.createElement('div');
      group.className = 'batch-opt-group';
      const label = document.createElement('span');
      label.className = 'batch-opt-label';
      label.textContent = spec.tierLabel || 'Quality';
      const pills = document.createElement('div');
      pills.className = 'batch-opt-pills';
      pills.setAttribute('role', 'radiogroup');
      pills.setAttribute('aria-label', `${spec.tierLabel || 'Quality'} for ${item.probe.name}`);
      for (const t of spec.tiers) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'batch-opt-pill';
        const active = item.quality === t.value;
        btn.classList.toggle('active', active);
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(active));
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
          if (item.quality === t.value) return;
          item.quality = t.value;
          if (item.status !== 'pending') resetItemToPending(item);
          updateBatchRowDom(item);
          renderBatchHeader();
          renderBatchToolbar();
          updateBatchActionState();
        });
        pills.append(btn);
      }
      group.append(label, pills);
      drawer.append(group);
    }

    if (supportsImageResize(item.category, item.format)) {
      const group = document.createElement('div');
      group.className = 'batch-opt-group';
      const label = document.createElement('span');
      label.className = 'batch-opt-label';
      label.textContent = 'Max edge';
      const pills = document.createElement('div');
      pills.className = 'batch-opt-pills';
      pills.setAttribute('role', 'radiogroup');
      pills.setAttribute('aria-label', `Resize for ${item.probe.name}`);
      for (const opt of IMAGE_RESIZE_TIERS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'batch-opt-pill';
        const val = Number(opt.value) || 0;
        const active = Number(item.maxSize || 0) === val;
        btn.classList.toggle('active', active);
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(active));
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          if (Number(item.maxSize || 0) === val) return;
          item.maxSize = val;
          if (item.status !== 'pending') resetItemToPending(item);
          updateBatchRowDom(item);
          renderBatchHeader();
          renderBatchToolbar();
          updateBatchActionState();
        });
        pills.append(btn);
      }
      group.append(label, pills);
      drawer.append(group);
    }

    const sameFamilyPeers = batchItems.filter((it) => it.family === item.family && it.uid !== item.uid && it.status !== 'running');
    if (sameFamilyPeers.length > 0) {
      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'batch-apply-all-btn';
      applyBtn.textContent = `Apply to all ${FAMILY_TAB_LABELS[item.family] || 'files'}`;
      applyBtn.addEventListener('click', () => {
        applySettingsToFamily(item.family, {
          category: item.category,
          format: item.format,
          quality: item.quality,
          maxSize: item.maxSize,
        });
        setConvertMessage(`Applied ${item.format.toUpperCase()} settings to all ${FAMILY_TAB_LABELS[item.family] || 'matching files'}.`);
      });
      drawer.append(applyBtn);
    }
  }

  function updateBatchRowDom(item) {
    const li = els.batchList.querySelector(`[data-uid="${item.uid}"]`);
    if (!li) return;
    li.dataset.status = item.status;
    li.hidden = batchFilter !== 'all' && item.family !== batchFilter;

    // Row progress wash
    const isRunning = item.status === 'running';
    const isIndet = isRunning && typeof item.percent !== 'number';
    li.classList.toggle('is-indeterminate', isIndet);
    li.style.setProperty('--row-progress', isRunning && typeof item.percent === 'number'
      ? `${Math.max(0, Math.min(100, item.percent))}%`
      : '0%');

    const sub = li.querySelector('.batch-item-sub');
    const deltaEl = li.querySelector('.batch-delta');
    if (sub) {
      if (item.status === 'done') {
        sub.textContent = `${item.outputName} · ${formatBytes(item.outputSize)}`;
        sub.title = item.outputName;
      } else if (item.status === 'failed') {
        sub.textContent = item.error || 'Conversion failed';
        sub.title = item.error || 'Conversion failed';
      } else {
        const meta = formatMetaLine(item.probe);
        sub.textContent = `${formatBytes(item.probe.size)} · ${meta}`;
        sub.title = sub.textContent;
      }
    }
    if (deltaEl) {
      const delta = item.status === 'done' ? formatSizeDelta(item.probe.size, item.outputSize) : null;
      deltaEl.hidden = !delta;
      if (delta) {
        deltaEl.textContent = delta.text;
        deltaEl.classList.toggle('is-smaller', delta.smaller);
      }
    }

    const fmtSelect = li.querySelector('.batch-fmt-select');
    if (fmtSelect) {
      const targetVal = `${item.category}:${item.format}`;
      if (fmtSelect.value !== targetVal) fmtSelect.value = targetVal;
      fmtSelect.disabled = isRunning;
    }

    const presetBtn = li.querySelector('.batch-preset-btn');
    if (presetBtn) {
      const hasOpts = itemHasExtraOptions(item);
      presetBtn.hidden = !hasOpts;
      presetBtn.disabled = isRunning;
      if (hasOpts) presetBtn.textContent = presetChipLabel(item);
    }

    const badge = li.querySelector('.batch-status-badge');
    if (badge) {
      badge.dataset.state = item.status;
      badge.textContent = batchBadgeText(item);
    }

    const openBtn = li.querySelector('.batch-open-btn');
    const folderBtn = li.querySelector('.batch-folder-btn');
    const copyBtn = li.querySelector('.batch-copy-btn');
    const retryBtn = li.querySelector('.batch-retry-btn');
    const cancelBtn = li.querySelector('.batch-cancel-btn');
    const removeBtn = li.querySelector('.batch-remove-btn');

    if (openBtn) openBtn.hidden = item.status !== 'done';
    if (folderBtn) folderBtn.hidden = item.status !== 'done';
    if (copyBtn) copyBtn.hidden = item.status !== 'done';
    if (retryBtn) retryBtn.hidden = item.status !== 'failed' || batchRunning;
    if (cancelBtn) cancelBtn.hidden = !isRunning;
    if (removeBtn) removeBtn.hidden = isRunning;

    renderRowOptionsDrawer(li, item);
  }

  function renderBatchList() {
    els.batchList.replaceChildren(...batchItems.map((item) => {
      const li = document.createElement('li');
      li.className = 'batch-item';
      li.dataset.uid = item.uid;
      li.dataset.status = item.status;

      li.addEventListener('mouseenter', () => {
        setConvertPipelineState(item.probe.ext, item.category);
      });

      const fill = document.createElement('span');
      fill.className = 'batch-row-fill';
      fill.setAttribute('aria-hidden', 'true');

      const mainRow = document.createElement('div');
      mainRow.className = 'batch-item-main';

      const badge = document.createElement('div');
      badge.className = 'batch-badge';
      badge.dataset.family = item.family;
      if (item.probe.previewUrl) {
        badge.classList.add('has-thumb');
        const img = document.createElement('img');
        img.className = 'batch-thumb';
        img.src = item.probe.previewUrl;
        img.alt = '';
        const extTag = document.createElement('span');
        extTag.className = 'batch-thumb-ext';
        extTag.textContent = item.probe.ext.slice(0, 4);
        badge.append(img, extTag);
      } else {
        badge.textContent = item.probe.ext.slice(0, 4);
      }

      const meta = document.createElement('div');
      meta.className = 'batch-item-meta';
      const nameEl = document.createElement('p');
      nameEl.className = 'batch-item-name';
      nameEl.textContent = item.probe.name;
      nameEl.title = item.probe.name;

      const subRow = document.createElement('div');
      subRow.className = 'batch-item-sub-row';
      const subEl = document.createElement('p');
      subEl.className = 'batch-item-sub';
      const deltaEl = document.createElement('span');
      deltaEl.className = 'batch-delta';
      deltaEl.hidden = true;
      subRow.append(subEl, deltaEl);
      meta.append(nameEl, subRow);

      // Per-file inline target selector: → [ TARGET ▾ ] [ Preset ]
      const targetWrap = document.createElement('div');
      targetWrap.className = 'batch-item-target';

      const arrow = document.createElement('span');
      arrow.className = 'batch-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';

      const fmtSelect = document.createElement('select');
      fmtSelect.className = 'batch-select batch-fmt-select';
      fmtSelect.setAttribute('aria-label', `Output format for ${item.probe.name}`);
      populateFormatSelectOptions(fmtSelect, {
        family: item.family,
        hasVideo: item.probe.hasVideo,
        hasAudio: item.probe.hasAudio,
        srcExt: item.probe.ext,
      });
      fmtSelect.value = `${item.category}:${item.format}`;
      fmtSelect.addEventListener('change', () => {
        if (item.status === 'running') return;
        const [nextCat, nextFmt] = fmtSelect.value.split(':');
        if (!nextCat || !nextFmt) return;
        const spec = formatSpecFor(nextCat, nextFmt, item.probe.ext);
        item.category = nextCat;
        item.format = spec.value;
        item.quality = spec.def;
        if (!supportsImageResize(nextCat, spec.value)) item.maxSize = 0;
        if (item.status !== 'pending') resetItemToPending(item);
        if (expandedBatchUid === item.uid && !itemHasExtraOptions(item)) {
          expandedBatchUid = null;
        }
        updateBatchRowDom(item);
        renderBatchHeader();
        renderBatchToolbar();
        updateBatchActionState();
        setConvertPipelineState(item.probe.ext, item.category);
      });

      const presetBtn = document.createElement('button');
      presetBtn.type = 'button';
      presetBtn.className = 'batch-preset-btn';
      presetBtn.setAttribute('aria-expanded', 'false');
      presetBtn.title = 'Customize quality, bitrate, or resize for this file';
      presetBtn.addEventListener('click', () => {
        if (item.status === 'running') return;
        const prevUid = expandedBatchUid;
        expandedBatchUid = prevUid === item.uid ? null : item.uid;
        if (prevUid && prevUid !== item.uid) {
          const prevItem = batchItems.find((it) => it.uid === prevUid);
          if (prevItem) updateBatchRowDom(prevItem);
        }
        updateBatchRowDom(item);
      });

      targetWrap.append(arrow, fmtSelect, presetBtn);

      const right = document.createElement('div');
      right.className = 'batch-item-right';

      const statusBadge = document.createElement('span');
      statusBadge.className = 'batch-status-badge';
      statusBadge.dataset.state = item.status;

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'batch-icon-btn batch-open-btn';
      openBtn.setAttribute('aria-label', `Open ${item.probe.name}`);
      openBtn.title = 'Open converted file';
      openBtn.hidden = true;
      openBtn.append(makeRowIcon([
        { d: 'M5.5 3.5 12 8l-6.5 4.5v-9Z', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linejoin': 'round' },
      ]));
      openBtn.addEventListener('click', () => item.savedId && api.openFile(item.savedId));

      const folderBtn = document.createElement('button');
      folderBtn.type = 'button';
      folderBtn.className = 'batch-icon-btn batch-folder-btn';
      folderBtn.setAttribute('aria-label', `Show ${item.probe.name} in folder`);
      folderBtn.title = 'Show in folder';
      folderBtn.hidden = true;
      folderBtn.append(makeRowIcon([
        { d: 'M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.5h5A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7Z', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linejoin': 'round' },
      ]));
      folderBtn.addEventListener('click', () => item.savedId && api.openFolder(item.savedId));

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'batch-icon-btn batch-copy-btn';
      copyBtn.setAttribute('aria-label', `Copy ${item.probe.name} to clipboard`);
      copyBtn.title = 'Copy file';
      copyBtn.hidden = true;
      copyBtn.append(
        makeRowIcon([
          { tag: 'rect', x: '5.5', y: '5.5', width: '8', height: '8', rx: '1.5', stroke: 'currentColor', 'stroke-width': '1.4' },
          { d: 'M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round' },
        ], 'copy-icon'),
        makeRowIcon([
          { d: 'M3.5 8.5 6.5 11.5 12.5 4.5', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
        ], 'check-icon'),
      );
      copyBtn.querySelector('.check-icon').hidden = true;
      copyBtn.addEventListener('click', () => handleCopyFile(copyBtn, item.savedId, (msg) => setConvertMessage(msg, true)));

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'batch-icon-btn batch-retry-btn';
      retryBtn.setAttribute('aria-label', `Retry ${item.probe.name}`);
      retryBtn.title = 'Retry conversion';
      retryBtn.hidden = true;
      retryBtn.append(makeRowIcon([
        { d: 'M13 8a5 5 0 1 1-1.35-3.4M13 3.2v2.4h-2.4', stroke: 'currentColor', 'stroke-width': '1.45', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      ]));
      retryBtn.addEventListener('click', () => retrySingleBatchItem(item.uid));

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'batch-icon-btn batch-cancel-btn';
      cancelBtn.setAttribute('aria-label', `Cancel ${item.probe.name}`);
      cancelBtn.title = 'Stop converting this file';
      cancelBtn.hidden = true;
      cancelBtn.append(makeRowIcon([
        { d: 'M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' },
      ]));
      cancelBtn.addEventListener('click', () => cancelSingleBatchItem(item.uid));

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'batch-icon-btn batch-remove-btn';
      removeBtn.setAttribute('aria-label', `Remove ${item.probe.name}`);
      removeBtn.title = 'Remove from queue';
      removeBtn.append(makeRowIcon([
        { d: 'M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' },
      ]));
      removeBtn.addEventListener('click', () => removeBatchItem(item.uid));

      right.append(statusBadge, openBtn, folderBtn, copyBtn, retryBtn, cancelBtn, removeBtn);
      mainRow.append(badge, meta, targetWrap, right);

      const optionsDrawer = document.createElement('div');
      optionsDrawer.className = 'batch-item-options';
      optionsDrawer.hidden = true;

      li.append(fill, mainRow, optionsDrawer);
      return li;
    }));
    for (const item of batchItems) updateBatchRowDom(item);
  }

  function getActiveBulkFamily() {
    const families = batchFamilies();
    if (!families.length) return null;
    if (families.length === 1) return families[0];
    return batchFilter !== 'all' && families.includes(batchFilter) ? batchFilter : null;
  }

  function renderBatchToolbar() {
    const families = batchFamilies();
    if (!families.length) return;
    if (batchFilter !== 'all' && !families.includes(batchFilter)) {
      batchFilter = 'all';
    }

    // Family filter pills when mixed types are in queue
    const showFilters = families.length > 1;
    els.batchFilterPills.hidden = !showFilters;
    if (showFilters) {
      const counts = {};
      for (const it of batchItems) counts[it.family] = (counts[it.family] || 0) + 1;
      const pillDefs = [
        { value: 'all', label: `All (${batchItems.length})` },
        ...families.map((f) => ({ value: f, label: `${FAMILY_TAB_LABELS[f]} (${counts[f]})` })),
      ];
      els.batchFilterPills.replaceChildren(...pillDefs.map((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'batch-filter-pill';
        btn.setAttribute('role', 'tab');
        const active = batchFilter === p.value;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
        btn.textContent = p.label;
        btn.addEventListener('click', () => {
          if (batchFilter === p.value) return;
          batchFilter = p.value;
          for (const it of batchItems) updateBatchRowDom(it);
          renderBatchToolbar();
        });
        return btn;
      }));
    }

    const bulkFamily = getActiveBulkFamily();
    if (!bulkFamily) {
      els.batchBulkBar.hidden = true;
      setConvertPipelineState(`${batchItems.length} files`, null);
      return;
    }

    els.batchBulkBar.hidden = false;
    els.batchBulkLabel.textContent = `Set all ${FAMILY_TAB_LABELS[bulkFamily]} to`;

    const familyItems = batchItems.filter((it) => it.family === bulkFamily);
    const pendingItems = familyItems.filter((it) => it.status !== 'done' && it.status !== 'running');
    const inspect = pendingItems.length ? pendingItems : familyItems;
    const allRunning = familyItems.every((it) => it.status === 'running');

    const allowVideo = bulkFamily === 'media' && familyItems.some((it) => it.probe.hasVideo);
    const allowAudio = bulkFamily === 'media' && familyItems.some((it) => it.probe.hasAudio);
    const allPdf = bulkFamily === 'document' && familyItems.every((it) => it.probe.ext.toLowerCase() === 'pdf');

    const formatKeys = new Set(inspect.map((it) => `${it.category}:${it.format}`));
    const unifiedFormat = formatKeys.size === 1 ? [...formatKeys][0] : '__mixed__';

    populateFormatSelectOptions(els.batchBulkFormat, {
      family: bulkFamily,
      hasVideo: allowVideo,
      hasAudio: allowAudio,
      srcExt: allPdf ? 'pdf' : '',
      includeMixed: unifiedFormat === '__mixed__',
    });
    els.batchBulkFormat.value = unifiedFormat;
    els.batchBulkFormat.classList.toggle('is-mixed', unifiedFormat === '__mixed__');
    els.batchBulkFormat.disabled = allRunning;

    // Bulk quality select (shown only when all items share one format that has >1 tier)
    if (unifiedFormat !== '__mixed__') {
      const [cat, fmt] = unifiedFormat.split(':');
      const spec = formatSpecFor(cat, fmt, allPdf ? 'pdf' : '');
      const hasMultiTiers = spec.tiers && spec.tiers.length > 1;
      els.batchBulkQuality.hidden = !hasMultiTiers;
      if (hasMultiTiers) {
        const quals = new Set(inspect.map((it) => it.quality));
        const unifiedQual = quals.size === 1 ? [...quals][0] : '__mixed__';
        els.batchBulkQuality.replaceChildren();
        if (unifiedQual === '__mixed__') {
          const m = document.createElement('option');
          m.value = '__mixed__';
          m.textContent = 'Mixed';
          m.disabled = true;
          els.batchBulkQuality.append(m);
        }
        for (const t of spec.tiers) {
          const opt = document.createElement('option');
          opt.value = t.value;
          opt.textContent = t.label;
          els.batchBulkQuality.append(opt);
        }
        els.batchBulkQuality.value = unifiedQual;
        els.batchBulkQuality.classList.toggle('is-mixed', unifiedQual === '__mixed__');
        els.batchBulkQuality.disabled = allRunning;
      }

      const showResize = supportsImageResize(cat, fmt);
      els.batchBulkResize.hidden = !showResize;
      if (showResize) {
        const sizes = new Set(inspect.map((it) => String(it.maxSize || 0)));
        const unifiedSize = sizes.size === 1 ? [...sizes][0] : '__mixed__';
        els.batchBulkResize.replaceChildren();
        if (unifiedSize === '__mixed__') {
          const m = document.createElement('option');
          m.value = '__mixed__';
          m.textContent = 'Mixed size';
          m.disabled = true;
          els.batchBulkResize.append(m);
        }
        for (const opt of IMAGE_RESIZE_TIERS) {
          const el = document.createElement('option');
          el.value = opt.value;
          el.textContent = opt.value === '0' ? 'Original size' : `Max ${opt.label}`;
          els.batchBulkResize.append(el);
        }
        els.batchBulkResize.value = unifiedSize;
        els.batchBulkResize.classList.toggle('is-mixed', unifiedSize === '__mixed__');
        els.batchBulkResize.disabled = allRunning;
      }
      setConvertPipelineState(`${batchItems.length} files`, cat);
    } else {
      els.batchBulkQuality.hidden = true;
      els.batchBulkResize.hidden = true;
      setConvertPipelineState(`${batchItems.length} files`, bulkFamily === 'media' ? 'video' : bulkFamily);
    }
  }

  function updateBatchActionState() {
    const actionable = batchItems.filter((it) => it.status === 'pending' || it.status === 'cancelled');
    const failed = batchItems.filter((it) => it.status === 'failed');
    const done = batchItems.filter((it) => it.status === 'done');

    els.batchCancel.hidden = !batchRunning;
    els.batchAfter.hidden = done.length === 0 && failed.length === 0;
    els.batchOpenDir.hidden = done.length === 0;
    if (els.batchCopyAll) {
      els.batchCopyAll.hidden = done.length === 0;
      if (done.length > 0 && !els.batchCopyAll.classList.contains('is-copied')) {
        const copyLabel = done.length === 1 ? 'Copy saved file' : `Copy all ${done.length} saved`;
        els.batchCopyAll.dataset.defaultLabel = copyLabel;
        const lbl = els.batchCopyAll.querySelector('.btn-label');
        if (lbl) lbl.textContent = copyLabel;
      }
    }
    els.batchRetry.hidden = failed.length === 0 || batchRunning;

    if (batchRunning) {
      const total = batchItems.length;
      const finished = done.length + failed.length;
      const activeItems = batchItems.filter((it) => it.status === 'running');
      const allDeterminate = activeItems.length > 0 && activeItems.every((it) => typeof it.percent === 'number');
      if (allDeterminate) {
        const sumPct = done.length * 100 + failed.length * 100 + activeItems.reduce((s, it) => s + it.percent, 0);
        const pct = Math.round(sumPct / Math.max(1, total));
        setButtonWorkingState(els.batchStart, els.batchStartLabel, {
          working: true,
          indeterminate: false,
          progress: pct,
          label: `Converting ${Math.min(total, finished + 1)}/${total} · ${pct}%`,
        });
        setWindowStatus('working', `Converting ${finished}/${total} · ${pct}%`, 'converter');
      } else {
        setButtonWorkingState(els.batchStart, els.batchStartLabel, {
          working: true,
          indeterminate: true,
          label: `Converting ${Math.min(total, finished + 1)} of ${total}...`,
        });
        setWindowStatus('working', `Converting ${Math.min(total, finished + 1)} of ${total}...`, 'converter');
      }
      return;
    }

    const label = actionable.length > 0
      ? `Convert ${actionable.length} ${actionable.length === 1 ? 'file' : 'files'}`
      : `All ${batchItems.length} files converted`;
    setButtonWorkingState(els.batchStart, els.batchStartLabel, { working: false, label });
    els.batchStart.disabled = actionable.length === 0;
  }

  function loadBatchProbes(probes, append = false) {
    stopConvertJob();
    if (!append) {
      stopBatchJobs();
      batchFilter = 'all';
      expandedBatchUid = null;
    }
    fileInfo = null;
    convertRecent = null;
    els.convertCard.hidden = true;
    els.convertDropzone.hidden = true;
    els.convertBatchCard.hidden = false;
    els.convertBody.classList.add('has-result');

    const baseList = append ? [...batchItems] : [];
    const existingPaths = new Set(baseList.map((it) => it.probe.path));

    // If every existing item of a family shares the same target format, inherit it for newly appended items
    const inheritedByFamily = {};
    if (append) {
      for (const fam of ['image', 'media', 'document', 'data']) {
        const peers = baseList.filter((it) => it.family === fam);
        if (!peers.length) continue;
        const first = peers[0];
        if (peers.every((p) => p.category === first.category && p.format === first.format)) {
          inheritedByFamily[fam] = {
            category: first.category,
            format: first.format,
            quality: first.quality,
            maxSize: first.maxSize,
          };
        }
      }
    }

    for (const probe of probes) {
      if (existingPaths.has(probe.path)) continue;
      existingPaths.add(probe.path);
      const tgt = inheritedByFamily[probe.family || 'media'] || null;
      baseList.push(createBatchItem(probe, tgt));
    }
    batchItems = baseList;

    renderBatchHeader();
    renderBatchList();
    renderBatchToolbar();
    updateBatchActionState();
    setWindowStatus('ready', `${batchItems.length} files ready`, 'converter');
  }

  function removeBatchItem(uid) {
    const idx = batchItems.findIndex((it) => it.uid === uid);
    if (idx === -1 || batchItems[idx].status === 'running') return;
    if (expandedBatchUid === uid) expandedBatchUid = null;
    batchItems.splice(idx, 1);

    if (batchItems.length === 0) {
      clearFile();
      return;
    }
    if (batchItems.length === 1 && !batchRunning && batchItems[0].status === 'pending') {
      const remaining = batchItems[0];
      loadProbedFile(remaining.probe);
      convertCategory = remaining.category;
      convertFormat = remaining.format;
      convertQuality = remaining.quality;
      convertMaxSize = remaining.maxSize;
      syncCategoryRadios();
      renderConvertFormats();
      renderConvertQuality();
      renderConvertResize();
      updateConvertSpec();
      return;
    }
    renderBatchHeader();
    renderBatchList();
    renderBatchToolbar();
    updateBatchActionState();
  }

  function clearSavedBatchItems() {
    if (batchRunning) return;
    batchItems = batchItems.filter((it) => it.status !== 'done');
    if (expandedBatchUid && !batchItems.some((it) => it.uid === expandedBatchUid)) {
      expandedBatchUid = null;
    }
    if (batchItems.length === 0) {
      clearFile();
      return;
    }
    if (batchItems.length === 1 && batchItems[0].status === 'pending') {
      loadProbedFile(batchItems[0].probe);
      return;
    }
    renderBatchHeader();
    renderBatchList();
    renderBatchToolbar();
    updateBatchActionState();
  }

  function cancelSingleBatchItem(uid) {
    const item = batchItems.find((it) => it.uid === uid);
    if (!item || item.status !== 'running') return;
    if (item.jobId) {
      api.cancelConvert(item.jobId);
      batchJobsById.delete(item.jobId);
      item.jobId = null;
    }
    item.status = 'cancelled';
    item.percent = null;
    item.phase = '';
    updateBatchRowDom(item);
    renderBatchHeader();
    updateBatchActionState();
    pumpBatch();
  }

  function retrySingleBatchItem(uid) {
    if (batchRunning) return;
    const item = batchItems.find((it) => it.uid === uid);
    if (!item || item.status === 'running') return;
    resetItemToPending(item);
    updateBatchRowDom(item);
    startBatch();
  }

  function stopBatchJobs() {
    batchRunning = false;
    setConvertPipelineConverting(false);
    for (const [jid, item] of [...batchJobsById.entries()]) {
      api.cancelConvert(jid);
      batchJobsById.delete(jid);
      item.jobId = null;
      item.percent = null;
      item.status = 'cancelled';
      updateBatchRowDom(item);
    }
    for (const item of batchItems) {
      if (item.status === 'running' || item.status === 'cancelled') {
        item.jobId = null;
        item.percent = null;
        item.status = 'pending';
        updateBatchRowDom(item);
      }
    }
    if (batchItems.length) {
      renderBatchHeader();
      renderBatchToolbar();
      updateBatchActionState();
      setWindowStatus('ready', 'Cancelled', 'converter');
    }
  }

  function finishBatchRunIfDone() {
    if (!batchRunning) return;
    const anyActive = batchItems.some((it) => it.status === 'running' || it.status === 'pending');
    if (anyActive) return;

    batchRunning = false;
    setConvertPipelineConverting(false);
    const done = batchItems.filter((it) => it.status === 'done');
    const failed = batchItems.filter((it) => it.status === 'failed');
    const totalOut = done.reduce((s, it) => s + (it.outputSize || 0), 0);

    for (const item of batchItems) updateBatchRowDom(item);
    renderBatchHeader();
    renderBatchToolbar();
    updateBatchActionState();

    if (failed.length === 0 && done.length > 0) {
      setWindowStatus('saved', `Saved ${done.length} ${done.length === 1 ? 'file' : 'files'}`, 'converter');
      setConvertMessage(`Saved ${done.length} ${done.length === 1 ? 'file' : 'files'} (${formatBytes(totalOut)})`);
    } else if (done.length > 0) {
      setWindowStatus('saved', `${done.length} saved · ${failed.length} failed`, 'converter');
      setConvertMessage(`Saved ${done.length} files (${formatBytes(totalOut)}), ${failed.length} failed`, true);
    } else {
      setWindowStatus('error', 'Batch failed', 'converter');
      setConvertMessage('All queued conversions failed.', true);
    }
  }

  async function pumpBatch() {
    if (!batchRunning) return;
    while (batchRunning) {
      const activeCount = batchItems.filter((it) => it.status === 'running').length;
      if (activeCount >= BATCH_CONCURRENCY) break;
      const next = batchItems.find((it) => it.status === 'pending');
      if (!next) break;

      if (expandedBatchUid === next.uid) expandedBatchUid = null;
      next.status = 'running';
      next.percent = null;
      next.phase = 'preparing';
      next.error = '';
      updateBatchRowDom(next);
      renderBatchHeader();
      updateBatchActionState();

      startingBatchCount += 1;
      try {
        const jid = await api.startConvert({
          filePath: next.probe.path,
          category: next.category,
          format: next.format,
          quality: next.quality,
          maxSize: next.maxSize,
        });
        startingBatchCount = Math.max(0, startingBatchCount - 1);
        if (!batchRunning || next.status !== 'running') {
          pendingConvertEvents.delete(jid);
          api.cancelConvert(jid);
          break;
        }
        next.jobId = jid;
        batchJobsById.set(jid, next);
        const queued = pendingConvertEvents.get(jid);
        if (queued) {
          pendingConvertEvents.delete(jid);
          for (const evt of queued) handleConvertEvent(evt.type, evt.data);
        }
      } catch (err) {
        startingBatchCount = Math.max(0, startingBatchCount - 1);
        const msg = errorText(err);
        const hasOtherBatchRunning = batchItems.some((it) => it !== next && it.status === 'running');
        if (/already running/i.test(msg) && hasOtherBatchRunning) {
          next.status = 'pending';
          updateBatchRowDom(next);
          renderBatchHeader();
          updateBatchActionState();
          break;
        }
        next.status = 'failed';
        next.error = msg;
        updateBatchRowDom(next);
        renderBatchHeader();
        updateBatchActionState();
      }
    }
    finishBatchRunIfDone();
  }

  function startBatch() {
    if (batchRunning || !batchItems.length) return;
    for (const item of batchItems) {
      if (item.status === 'cancelled') item.status = 'pending';
    }
    const hasPending = batchItems.some((it) => it.status === 'pending');
    if (!hasPending) return;

    setConvertMessage('');
    expandedBatchUid = null;
    batchRunning = true;
    setConvertPipelineConverting(true);
    for (const item of batchItems) updateBatchRowDom(item);
    renderBatchToolbar();
    updateBatchActionState();
    pumpBatch();
  }

  function retryFailedBatch() {
    if (batchRunning) return;
    for (const item of batchItems) {
      if (item.status === 'failed' || item.status === 'cancelled') {
        resetItemToPending(item);
        updateBatchRowDom(item);
      }
    }
    startBatch();
  }

  function handleProbedSelection(items, skipped = [], { append = false, capped = false } = {}) {
    const notes = [];
    if (skipped.length > 0) {
      const names = skipped.slice(0, 2).map((s) => s.name).join(', ');
      const suffix = skipped.length > 2 ? ` +${skipped.length - 2} more` : '';
      notes.push(`Skipped ${skipped.length} unsupported ${skipped.length === 1 ? 'item' : 'items'} (${names}${suffix})`);
    }
    if (capped) {
      notes.push('Capped at 500 files per import.');
    }
    setConvertMessage(notes.join(' · '), items.length === 0 && skipped.length > 0);

    if (!items.length) {
      if (!fileInfo && !batchItems.length) {
        setWindowStatus('idle', 'converter', 'converter');
        if (!notes.length) setConvertMessage('No supported files found in that folder.', true);
      } else if (fileInfo) {
        setWindowStatus('ready', 'Ready to convert', 'converter');
      } else {
        setWindowStatus('ready', `${batchItems.length} files ready`, 'converter');
      }
      return;
    }

    if (append) {
      if (batchItems.length > 0) {
        loadBatchProbes(items, true);
        return;
      }
      if (fileInfo && !convertJobId && !startingConvertJob) {
        const carried = createBatchItem(fileInfo, {
          category: convertCategory,
          format: convertFormat,
          quality: convertQuality,
          maxSize: convertMaxSize,
        });
        batchItems = [carried];
        loadBatchProbes(items, true);
        return;
      }
    }

    if (items.length === 1) {
      loadProbedFile(items[0]);
    } else {
      loadBatchProbes(items, false);
    }
  }

  function clearFile() {
    stopConvertJob();
    stopBatchJobs();
    fileInfo = null;
    convertRecent = null;
    batchItems = [];
    batchFilter = 'all';
    expandedBatchUid = null;
    els.convertCard.hidden = true;
    els.convertBatchCard.hidden = true;
    els.convertDropzone.hidden = false;
    els.convertBody.classList.remove('has-result');
    setConvertMessage('');
    setConvertPipelineState('', null);
    setWindowStatus('idle', 'converter', 'converter');
  }

  function restoreConverterIdleStatus() {
    if (!fileInfo && !batchItems.length) setWindowStatus('idle', 'converter', 'converter');
    else if (fileInfo) setWindowStatus('ready', 'Ready to convert', 'converter');
    else setWindowStatus('ready', `${batchItems.length} files ready`, 'converter');
  }

  async function chooseFiles(append = false) {
    setConvertMessage('');
    setWindowStatus('working', 'Reading files...', 'converter');
    try {
      let res;
      if (api.chooseConvertFiles) {
        res = await api.chooseConvertFiles();
      } else {
        const single = await api.chooseConvertFile();
        res = single ? { items: [single], skipped: [] } : null;
      }
      if (!res) {
        restoreConverterIdleStatus();
        return;
      }
      const items = Array.isArray(res) ? res : (res.items || []);
      const skipped = Array.isArray(res) ? [] : (res.skipped || []);
      handleProbedSelection(items, skipped, { append, capped: Boolean(res.capped) });
    } catch (err) {
      setWindowStatus('error', 'Could not read files', 'converter');
      setConvertMessage(errorText(err), true);
    }
  }

  async function chooseFolder(append = false) {
    if (!api.chooseConvertFolder) return chooseFiles(append);
    setConvertMessage('');
    setWindowStatus('working', 'Scanning folder...', 'converter');
    try {
      const res = await api.chooseConvertFolder();
      if (!res) {
        restoreConverterIdleStatus();
        return;
      }
      handleProbedSelection(res.items || [], res.skipped || [], { append, capped: Boolean(res.capped) });
    } catch (err) {
      setWindowStatus('error', 'Could not read folder', 'converter');
      setConvertMessage(errorText(err), true);
    }
  }

  async function probeDroppedPaths(filePaths, append = false) {
    setConvertMessage('');
    setWindowStatus('working', filePaths.length > 1 ? `Reading ${filePaths.length} items...` : 'Reading file...', 'converter');
    try {
      if (api.probeFiles) {
        const res = await api.probeFiles(filePaths);
        handleProbedSelection(res.items || [], res.skipped || [], { append, capped: Boolean(res.capped) });
      } else {
        const probed = await api.probeFile(filePaths[0]);
        handleProbedSelection([probed], [], { append });
      }
    } catch (err) {
      setWindowStatus('error', 'Could not read file', 'converter');
      setConvertMessage(errorText(err), true);
    }
  }

  async function startConvert() {
    if (!fileInfo || convertJobId || startingConvertJob) return;
    startingConvertJob = true;
    convertCancelRequested = false;
    convertSavedId = null;
    convertPercent = 0;
    els.convertAfter.hidden = true;
    setConvertMessage('');
    setConvertRecentStatus('Working');
    setWindowStatus('working', 'Preparing...', 'converter');
    setButtonWorkingState(els.convertStart, els.convertStartLabel, {
      working: true,
      indeterminate: true,
      label: 'Preparing...',
    });
    setConvertPipelineConverting(true);
    els.convertCancel.hidden = false;
    try {
      const startedId = await api.startConvert({
        filePath: fileInfo.path,
        category: convertCategory,
        format: convertFormat,
        quality: convertQuality,
        maxSize: supportsImageResize(convertCategory, convertFormat) ? convertMaxSize : 0,
      });
      startingConvertJob = false;
      if (convertCancelRequested) {
        convertCancelRequested = false;
        pendingConvertEvents.delete(startedId);
        api.cancelConvert(startedId);
        return;
      }
      convertJobId = startedId;
      const queued = pendingConvertEvents.get(startedId);
      if (queued) {
        pendingConvertEvents.delete(startedId);
        for (const evt of queued) handleConvertEvent(evt.type, evt.data);
      }
    } catch (err) {
      startingConvertJob = false;
      if (convertCancelRequested) {
        convertCancelRequested = false;
        return;
      }
      setConvertPipelineConverting(false);
      setConvertRecentStatus('Failed');
      setWindowStatus('error', 'Conversion failed', 'converter');
      setConvertMessage(errorText(err), true);
      resetConvertButton();
    }
  }

  selectConverterOutput = () => {
    els.appWindow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    chooseFiles(false);
  };

  els.convertPipelineInput?.addEventListener('click', () => {
    els.appWindow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    chooseFiles(false);
  });

  els.convertDropzone.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    chooseFiles(false);
  });
  els.convertChoose.addEventListener('click', () => chooseFiles(false));
  els.convertChooseFolder?.addEventListener('click', () => chooseFolder(false));
  els.convertChange.addEventListener('click', () => chooseFiles(false));
  els.convertAddMore?.addEventListener('click', () => chooseFiles(true));
  els.convertClear.addEventListener('click', clearFile);

  document.querySelectorAll('input[name="convert-kind"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!fileInfo) return;
      stopConvertJob();
      convertCategory = radio.value;
      convertFormat = pickDefaultFormat(convertCategory, fileInfo.ext);
      convertQuality = formatSpecFor(convertCategory, convertFormat, fileInfo.ext).def;
      renderConvertFormats();
      renderConvertQuality();
      renderConvertResize();
      updateConvertSpec();
    });
  });

  els.convertStart.addEventListener('click', startConvert);
  els.convertCancel.addEventListener('click', () => {
    if (!convertJobId && !startingConvertJob) return;
    stopConvertJob();
    setConvertRecentStatus('Ready');
  });
  els.convertOpenFile.addEventListener('click', () => convertSavedId && api.openFile(convertSavedId));
  els.convertOpenFolder.addEventListener('click', () => convertSavedId && api.openFolder(convertSavedId));
  els.convertCopyFile?.addEventListener('click', () => handleCopyFile(els.convertCopyFile, convertSavedId, (msg) => setConvertMessage(msg, true)));

  els.batchAdd?.addEventListener('click', () => chooseFiles(true));
  els.batchAddFolder?.addEventListener('click', () => chooseFolder(true));
  els.batchDropStrip?.addEventListener('click', () => chooseFiles(true));
  els.batchClearDone?.addEventListener('click', clearSavedBatchItems);
  els.batchClear?.addEventListener('click', clearFile);
  els.batchStart?.addEventListener('click', startBatch);
  els.batchCancel?.addEventListener('click', stopBatchJobs);
  els.batchOpenDir?.addEventListener('click', () => api.openDownloadDir?.());
  els.batchCopyAll?.addEventListener('click', () => {
    const savedIds = batchItems.filter((it) => it.status === 'done' && it.savedId).map((it) => it.savedId);
    handleCopyManyFiles(els.batchCopyAll, savedIds, (msg) => setConvertMessage(msg, true));
  });
  els.batchRetry?.addEventListener('click', retryFailedBatch);

  els.batchBulkFormat?.addEventListener('change', () => {
    const fam = getActiveBulkFamily();
    if (!fam || !els.batchBulkFormat.value || els.batchBulkFormat.value === '__mixed__') return;
    const [cat, fmt] = els.batchBulkFormat.value.split(':');
    if (!cat || !fmt) return;
    const spec = formatSpecFor(cat, fmt);
    const keepSize = supportsImageResize(cat, spec.value) ? Number(els.batchBulkResize?.value || 0) : 0;
    applySettingsToFamily(fam, { category: cat, format: spec.value, quality: spec.def, maxSize: keepSize });
  });

  els.batchBulkQuality?.addEventListener('change', () => {
    const fam = getActiveBulkFamily();
    if (!fam || !els.batchBulkFormat.value || els.batchBulkFormat.value === '__mixed__') return;
    if (!els.batchBulkQuality.value || els.batchBulkQuality.value === '__mixed__') return;
    const [cat, fmt] = els.batchBulkFormat.value.split(':');
    const keepSize = supportsImageResize(cat, fmt) ? Number(els.batchBulkResize?.value || 0) : 0;
    applySettingsToFamily(fam, { category: cat, format: fmt, quality: els.batchBulkQuality.value, maxSize: keepSize });
  });

  els.batchBulkResize?.addEventListener('change', () => {
    const fam = getActiveBulkFamily();
    if (!fam || !els.batchBulkFormat.value || els.batchBulkFormat.value === '__mixed__') return;
    if (els.batchBulkResize.value === '__mixed__') return;
    const [cat, fmt] = els.batchBulkFormat.value.split(':');
    const qual = els.batchBulkQuality && !els.batchBulkQuality.hidden && els.batchBulkQuality.value !== '__mixed__'
      ? els.batchBulkQuality.value
      : formatSpecFor(cat, fmt).def;
    applySettingsToFamily(fam, { category: cat, format: fmt, quality: qual, maxSize: Number(els.batchBulkResize.value) || 0 });
  });

  api.on('convert:probe-progress', ({ done, total }) => {
    if (!total) return;
    setWindowStatus('working', `Reading ${done} / ${total} files...`, 'converter');
  });

  /* Drag-and-drop support (safe in Electron 33 via webUtils.getPathForFile) */
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());

  let dragDepth = 0;
  const setDragOver = (active) => {
    els.convertDropzone.classList.toggle('is-dragover', active);
    els.convertBody.classList.toggle('is-dragover', active);
  };
  els.convertBody.addEventListener('dragenter', (e) => {
    e.preventDefault();
    dragDepth += 1;
    setDragOver(true);
  });
  els.convertBody.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  });
  els.convertBody.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) setDragOver(false);
  });
  els.convertBody.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    setDragOver(false);
    const files = Array.from(e.dataTransfer?.files || []);
    if (!files.length) return;
    const paths = files
      .map((f) => (api.getPathForFile ? api.getPathForFile(f) : f.path))
      .filter(Boolean);
    if (paths.length) {
      probeDroppedPaths(paths, batchItems.length > 0);
    }
  });

  function formatConvertLabels(phase, whole, speed, targetFmt = convertFormat) {
    const fmt = String(targetFmt || convertFormat).toUpperCase();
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

  function handleConvertEvent(type, data) {
    const id = data?.id;
    if (!id) return;

    const batchItem = batchJobsById.get(id);
    if (batchItem) {
      if (type === 'progress') {
        const { percent, phase } = data;
        batchItem.phase = phase || '';
        if (typeof percent === 'number' && Number.isFinite(percent)) {
          batchItem.percent = Math.max(batchItem.percent || 0, Math.min(100, percent));
        } else {
          batchItem.percent = null;
        }
        updateBatchRowDom(batchItem);
        updateBatchActionState();
      } else if (type === 'done') {
        const { name, size } = data;
        batchJobsById.delete(id);
        batchItem.jobId = null;
        batchItem.savedId = id;
        batchItem.status = 'done';
        batchItem.percent = 100;
        batchItem.outputName = name;
        batchItem.outputSize = size;
        updateBatchRowDom(batchItem);
        renderBatchHeader();
        updateBatchActionState();
        pushRecentItem({
          title: batchItem.probe.name,
          duration: batchItem.probe.duration || 0,
          meta: batchItem.probe.duration ? '' : batchItem.probe.ext,
          status: 'Saved',
        });
        pumpBatch();
      } else if (type === 'failed') {
        const { message } = data;
        batchJobsById.delete(id);
        batchItem.jobId = null;
        batchItem.status = 'failed';
        batchItem.error = message || 'Conversion failed';
        updateBatchRowDom(batchItem);
        renderBatchHeader();
        updateBatchActionState();
        pushRecentItem({
          title: batchItem.probe.name,
          duration: batchItem.probe.duration || 0,
          meta: batchItem.probe.duration ? '' : batchItem.probe.ext,
          status: 'Failed',
        });
        pumpBatch();
      }
      return;
    }

    if (id !== convertJobId) {
      if (startingConvertJob || startingBatchCount > 0) {
        if (!pendingConvertEvents.has(id)) pendingConvertEvents.set(id, []);
        pendingConvertEvents.get(id).push({ type, data });
      }
      return;
    }

    if (type === 'progress') {
      const { percent, speed, phase } = data;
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
    } else if (type === 'done') {
      const { name, size } = data;
      convertJobId = null;
      convertSavedId = id;
      setConvertPipelineConverting(false);
      resetConvertButton('Convert again');
      resetCopyButton(els.convertCopyFile);
      els.convertAfter.hidden = false;
      setWindowStatus('saved', 'Saved', 'converter');
      setConvertRecentStatus('Saved');
      setConvertMessage(`Saved ${name} (${formatBytes(size)})`);
    } else if (type === 'failed') {
      const { message } = data;
      convertJobId = null;
      setConvertPipelineConverting(false);
      resetConvertButton();
      setWindowStatus('error', 'Conversion failed', 'converter');
      setConvertRecentStatus('Failed');
      setConvertMessage(message, true);
    }
  }

  api.on('convert:progress', (data) => handleConvertEvent('progress', data));
  api.on('convert:done', (data) => handleConvertEvent('done', data));
  api.on('convert:failed', (data) => handleConvertEvent('failed', data));
})();

/* Other Tab — Local File Compressor (Video, Images & Audio) */
(function initCompressor() {
  if (!els.otherBody) return;

  const LEVELS = [
    { value: 'light', label: 'Light' },
    { value: 'balanced', label: 'Balanced' },
    { value: 'strong', label: 'Strong' },
    { value: 'target', label: 'Target size' },
  ];
  const FORMAT_MODES = [
    { value: 'same', label: 'Keep format' },
    { value: 'smallest', label: 'Smallest (MP4/WEBP/MP3)' },
  ];
  const TARGET_PRESETS = [
    { value: 8, label: '8 MB · Discord' },
    { value: 25, label: '25 MB · Email' },
    { value: 50, label: '50 MB' },
    { value: 100, label: '100 MB' },
  ];
  const MAX_DIMS = [
    { value: '0', label: 'Original' },
    { value: '1080', label: '1080p' },
    { value: '720', label: '720p' },
    { value: '480', label: '480p' },
  ];
  const CODECS = [
    { value: 'h264', label: 'H.264' },
    { value: 'h265', label: 'H.265 · Smaller' },
  ];

  let items = []; // { uid, probe, status: 'ready'|'running'|'done'|'failed', jobId, savedId, percent, phase, speed, outSize, outName, outExt, alreadyOptimized, alreadyUnderTarget, error }
  let uidSeq = 0;
  let running = false;
  let selectedLevel = 'balanced';
  let selectedFormatMode = 'same';
  let selectedMaxDim = '0';
  let selectedCodec = 'h264';
  let stripMetadata = true;
  let cap30Fps = false;
  let removeAudio = false;
  let targetSizeMb = 25;
  let settingsDirty = false;
  let startingCount = 0;
  let retryTimer = null;
  const jobsById = new Map();
  const pendingCompressEvents = new Map(); // id -> Array<{ type, data }>
  const CONCURRENCY = 2;

  function estimateItemBytes(probe) {
    const orig = probe.size || 0;
    if (!orig) return 0;

    if (selectedLevel === 'target') {
      const targetBytes = Math.max(20 * 1024, (Number(targetSizeMb) || 25) * 1024 * 1024);
      return Math.min(orig, Math.round(targetBytes * 0.96));
    }

    const dim = Number(selectedMaxDim) || 0;

    if (probe.family === 'image') {
      const ext = String(probe.ext || '').toLowerCase();
      let factor = { light: 0.72, balanced: 0.48, strong: 0.30 }[selectedLevel] || 0.48;
      if (selectedFormatMode === 'smallest' && (ext === 'png' || ext === 'bmp' || ext === 'tif' || ext === 'tiff')) {
        factor *= 0.45;
      } else if (ext === 'png') {
        factor = { light: 0.58, balanced: 0.42, strong: 0.30 }[selectedLevel] || 0.42;
      }
      const imgLimit = { 1080: 1920, 720: 1280, 480: 800 }[dim] || 0;
      const maxEdge = Math.max(probe.width || 0, probe.height || 0);
      if (imgLimit > 0 && maxEdge > imgLimit) {
        const ratio = imgLimit / maxEdge;
        factor *= Math.max(0.25, ratio * ratio);
      }
      return Math.max(8 * 1024, Math.min(orig, Math.round(orig * factor)));
    }

    if (probe.hasVideo) {
      let factor = { light: 0.65, balanced: 0.44, strong: 0.28 }[selectedLevel] || 0.44;
      if (selectedCodec === 'h265') factor *= 0.72;
      const shortEdge = Math.min(probe.width || 0, probe.height || 0);
      if (dim > 0 && shortEdge > dim) {
        const ratio = dim / shortEdge;
        factor *= Math.max(0.32, ratio * ratio);
      }
      if (cap30Fps && (probe.fps || 0) > 31) factor *= 0.75;
      if (removeAudio && probe.hasAudio) factor *= 0.92;
      return Math.max(30 * 1024, Math.min(orig, Math.round(orig * factor)));
    }

    // Audio
    const kbps = { light: 192, balanced: 128, strong: 64 }[selectedLevel] || 128;
    if (probe.duration > 0) {
      const est = Math.round((kbps * 1000 * probe.duration) / 8);
      return Math.max(10 * 1024, Math.min(orig, est));
    }
    return Math.round(orig * ({ light: 0.7, balanced: 0.5, strong: 0.3 }[selectedLevel] || 0.5));
  }

  function onSettingsChanged() {
    if (items.some((i) => i.status === 'done')) settingsDirty = true;
    for (const it of items) updateRowDom(it);
    renderHeaderAndFooter();
  }

  function pushRecent(entry) {
    recentItems = [entry, ...recentItems].slice(0, 3);
    renderRecent();
  }

  function setCompressMessage(text, isError = false) {
    if (!els.compressMessage) return;
    els.compressMessage.textContent = text;
    els.compressMessage.classList.toggle('error', isError);
  }

  function setButtonState({ working = false, indeterminate = false, progress = 0, label = '' }) {
    if (label) els.compressStartLabel.textContent = label;
    els.compressStart.disabled = working;
    els.compressStart.classList.toggle('is-working', working);
    els.compressStart.classList.toggle('is-indeterminate', working && indeterminate);
    els.compressStart.style.setProperty(
      '--progress',
      `${working && !indeterminate ? Math.max(0, Math.min(100, progress)) : 0}%`,
    );
    setOtherPipelineProcessing('compress', working);
  }

  function formatPhaseBadge(phase, percent) {
    const pct = typeof percent === 'number' && Number.isFinite(percent) ? Math.round(percent) : null;
    if (phase === 'compressing-pass1') return pct != null ? `Pass 1 · ${pct}%` : 'Pass 1...';
    if (phase === 'compressing-pass2') return pct != null ? `Pass 2 · ${pct}%` : 'Pass 2...';
    if (phase === 'saving') return 'Saving';
    return pct != null ? `${pct}%` : 'Working';
  }

  function savingsPercent(orig, out) {
    if (!orig || orig <= 0 || out == null) return 0;
    return Math.round(((orig - out) / orig) * 100);
  }

  function renderPills(container, name, list, activeValue, onChange) {
    container.replaceChildren(...list.map((entry) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = entry.value;
      input.checked = entry.value === activeValue;
      input.disabled = running;
      input.addEventListener('change', () => onChange(entry.value));
      label.append(input, document.createTextNode(entry.label));
      return label;
    }));
  }

  function renderTargetPresets() {
    els.compressTargetPresets.replaceChildren(...TARGET_PRESETS.map((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'compress-preset-btn';
      btn.classList.toggle('is-active', Number(targetSizeMb) === p.value);
      btn.textContent = p.label;
      btn.disabled = running;
      btn.addEventListener('click', () => {
        targetSizeMb = p.value;
        els.compressTargetMb.value = String(p.value);
        renderTargetPresets();
        onSettingsChanged();
      });
      return btn;
    }));
  }

  function renderControls() {
    renderPills(els.compressLevel, 'compress-level', LEVELS, selectedLevel, (val) => {
      selectedLevel = val;
      els.compressTargetRow.hidden = selectedLevel !== 'target';
      onSettingsChanged();
    });
    renderPills(els.compressFormatMode, 'compress-fmt-mode', FORMAT_MODES, selectedFormatMode, (val) => {
      selectedFormatMode = val;
      onSettingsChanged();
    });
    renderPills(els.compressMaxdim, 'compress-maxdim', MAX_DIMS, selectedMaxDim, (val) => {
      selectedMaxDim = val;
      onSettingsChanged();
    });
    renderPills(els.compressCodec, 'compress-codec', CODECS, selectedCodec, (val) => {
      selectedCodec = val;
      onSettingsChanged();
    });
    renderTargetPresets();
    els.compressTargetRow.hidden = selectedLevel !== 'target';
    els.compressTargetMb.disabled = running;

    const hasVideo = items.some((it) => it.probe.hasVideo);
    const hasVideoAudio = items.some((it) => it.probe.hasVideo && it.probe.hasAudio);
    const hasVisual = hasVideo || items.some((it) => it.probe.family === 'image');
    els.compressMaxdimGroup.hidden = !hasVisual;
    els.compressCodecGroup.hidden = !hasVideo;
    els.compressCapFpsWrap.hidden = !hasVideo;
    els.compressRemoveAudioWrap.hidden = !hasVideoAudio;

    els.compressStripMeta.checked = stripMetadata;
    els.compressStripMeta.disabled = running;
    els.compressCapFps.checked = cap30Fps;
    els.compressCapFps.disabled = running;
    els.compressRemoveAudio.checked = removeAudio;
    els.compressRemoveAudio.disabled = running;
  }

  async function openImageCompare(item) {
    if (!item?.savedId || item.probe.family !== 'image' || !els.compareDialog) return;
    setCompressMessage('Loading Before / After preview...');
    try {
      const data = await api.compareCompressedImage({ id: item.savedId, originalPath: item.probe.path });
      setCompressMessage('');
      const pct = savingsPercent(data.before.size, data.after.size);
      els.compareTitle.textContent = item.probe.name;
      els.compareMeta.textContent = `${formatBytes(data.before.size)} → ${formatBytes(data.after.size)}${pct > 0 ? ` (-${pct}%)` : ''} · ${data.after.width}×${data.after.height} px`;
      els.compareBeforeImg.src = data.before.dataUrl;
      els.compareAfterImg.src = data.after.dataUrl;
      els.compareBeforeTag.textContent = `Original · ${formatBytes(data.before.size)}`;
      els.compareAfterTag.textContent = `Compressed · ${formatBytes(data.after.size)}`;
      els.compareSlider.value = '50';
      els.compareStage.style.setProperty('--split', '50%');
      els.compareDialog.showModal();
    } catch (err) {
      setCompressMessage(errorText(err), true);
    }
  }

  function createRowEl(item) {
    const li = document.createElement('li');
    li.className = 'batch-item compress-item';
    li.dataset.uid = String(item.uid);

    const fill = document.createElement('span');
    fill.className = 'batch-row-fill';
    fill.setAttribute('aria-hidden', 'true');

    const main = document.createElement('div');
    main.className = 'compress-item-main';

    const badge = document.createElement('div');
    badge.className = 'batch-badge';
    if (item.probe.family === 'image') badge.dataset.family = 'image';
    if (item.probe.previewUrl) {
      badge.classList.add('has-thumb');
      const img = document.createElement('img');
      img.src = item.probe.previewUrl;
      img.alt = '';
      img.className = 'file-thumb';
      badge.append(img);
    } else {
      badge.textContent = (item.probe.ext || 'FILE').slice(0, 5);
    }

    const metaWrap = document.createElement('div');
    metaWrap.className = 'compress-item-meta';
    const nameEl = document.createElement('div');
    nameEl.className = 'compress-item-name';
    nameEl.textContent = item.probe.name;
    nameEl.title = item.probe.path;

    const subEl = document.createElement('div');
    subEl.className = 'compress-item-sub';
    metaWrap.append(nameEl, subEl);

    const statusWrap = document.createElement('div');
    statusWrap.className = 'compress-item-right';
    const badgeEl = document.createElement('span');
    badgeEl.className = 'compress-status-chip';

    const actions = document.createElement('div');
    actions.className = 'compress-row-actions';

    const compareBtn = document.createElement('button');
    compareBtn.type = 'button';
    compareBtn.className = 'icon-action-btn';
    compareBtn.title = 'Compare before & after';
    compareBtn.setAttribute('aria-label', 'Compare original and compressed image');
    compareBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1.6" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.5v13" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
    compareBtn.addEventListener('click', () => openImageCompare(item));

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'icon-action-btn';
    openBtn.title = 'Open compressed file';
    openBtn.setAttribute('aria-label', 'Open compressed file');
    openBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5.5 3.5 12 8l-6.5 4.5v-9Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    openBtn.addEventListener('click', () => item.savedId && api.openFile(item.savedId));

    const folderBtn = document.createElement('button');
    folderBtn.type = 'button';
    folderBtn.className = 'icon-action-btn';
    folderBtn.title = 'Show in folder';
    folderBtn.setAttribute('aria-label', 'Show in folder');
    folderBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.5h5A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    folderBtn.addEventListener('click', () => item.savedId && api.openFolder(item.savedId));

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'icon-action-btn';
    copyBtn.title = 'Copy file';
    copyBtn.setAttribute('aria-label', 'Copy compressed file');
    copyBtn.innerHTML = '<svg class="copy-icon" width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg><svg class="check-icon" width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" hidden><path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    copyBtn.addEventListener('click', () => handleCopyFile(copyBtn, item.savedId, (msg) => setCompressMessage(msg, true)));

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'icon-action-btn remove-action-btn';
    removeBtn.title = 'Remove';
    removeBtn.setAttribute('aria-label', 'Remove file');
    removeBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 4.5l7 7m0-7-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    removeBtn.addEventListener('click', () => {
      if (running || item.status === 'running') return;
      items = items.filter((x) => x.uid !== item.uid);
      renderWorkspace();
    });

    actions.append(compareBtn, openBtn, folderBtn, copyBtn, removeBtn);
    statusWrap.append(badgeEl, actions);
    main.append(badge, metaWrap, statusWrap);
    li.append(fill, main);

    item._refs = { li, subEl, badgeEl, compareBtn, openBtn, folderBtn, copyBtn, removeBtn };
    updateRowDom(item);
    return li;
  }

  function updateRowDom(item) {
    const r = item._refs;
    if (!r) return;
    r.li.dataset.status = item.status;

    const isIndet = item.status === 'running' && typeof item.percent !== 'number';
    r.li.classList.toggle('is-indeterminate', isIndet);
    const pct = item.status === 'done'
      ? 100
      : (item.status === 'running' && typeof item.percent === 'number' ? item.percent : 0);
    r.li.style.setProperty('--row-progress', `${Math.max(0, Math.min(100, pct))}%`);

    const origLabel = formatBytes(item.probe.size);
    const parts = [];
    if (item.probe.family === 'image' && item.probe.width && item.probe.height) {
      parts.push(`${item.probe.width}×${item.probe.height}`);
    } else if (item.probe.hasVideo && item.probe.width && item.probe.height) {
      parts.push(`${item.probe.width}×${item.probe.height}`);
    }
    if (item.probe.duration) parts.push(formatDuration(item.probe.duration));

    if (item.status === 'done') {
      const savedPct = savingsPercent(item.probe.size, item.outSize);
      const afterLabel = formatBytes(item.outSize);
      r.subEl.textContent = `${origLabel} → ${afterLabel}${item.outExt ? ` · ${item.outExt}` : ''}`;
      r.badgeEl.dataset.state = item.alreadyOptimized || savedPct <= 0 ? 'neutral' : 'saved';
      if (item.alreadyUnderTarget) r.badgeEl.textContent = 'Under target';
      else if (item.alreadyOptimized) r.badgeEl.textContent = 'Already compact';
      else r.badgeEl.textContent = savedPct > 0 ? `-${savedPct}%` : 'Saved';
    } else if (item.status === 'failed') {
      r.subEl.textContent = item.error || 'Compression failed';
      r.badgeEl.dataset.state = 'failed';
      r.badgeEl.textContent = 'Failed';
    } else if (item.status === 'running') {
      r.subEl.textContent = [...parts, origLabel, item.speed || ''].filter(Boolean).join(' · ');
      r.badgeEl.dataset.state = 'active';
      r.badgeEl.textContent = formatPhaseBadge(item.phase, item.percent);
    } else {
      const est = estimateItemBytes(item.probe);
      const estPct = savingsPercent(item.probe.size, est);
      const sizeStr = est > 0 && est < item.probe.size
        ? `${origLabel} → ~${formatBytes(est)}`
        : origLabel;
      r.subEl.textContent = [...parts, sizeStr].filter(Boolean).join(' · ');
      r.badgeEl.dataset.state = 'ready';
      r.badgeEl.textContent = estPct > 0 ? `~-${estPct}%` : 'Ready';
    }

    const done = item.status === 'done' && Boolean(item.savedId);
    r.compareBtn.hidden = !(done && item.probe.family === 'image');
    r.openBtn.hidden = !done;
    r.folderBtn.hidden = !done;
    r.copyBtn.hidden = !done;
    r.removeBtn.hidden = running || item.status === 'running';
  }

  function renderHeaderAndFooter() {
    const total = items.length;
    const doneItems = items.filter((i) => i.status === 'done');
    const failedItems = items.filter((i) => i.status === 'failed');
    const readyItems = items.filter((i) => i.status === 'ready');
    const runningItems = items.filter((i) => i.status === 'running');

    if (running) {
      els.compressTitle.textContent = `Compressing ${doneItems.length + 1} of ${total} ${total === 1 ? 'file' : 'files'}`;
    } else if (doneItems.length === total && total > 0) {
      els.compressTitle.textContent = `${total} ${total === 1 ? 'file' : 'files'} compressed`;
    } else {
      els.compressTitle.textContent = `${total} ${total === 1 ? 'file' : 'files'} ready`;
    }

    const totalOrig = items.reduce((s, i) => s + (i.probe.size || 0), 0);
    if (doneItems.length > 0 && !settingsDirty) {
      const doneOrig = doneItems.reduce((s, i) => s + (i.probe.size || 0), 0);
      const doneOut = doneItems.reduce((s, i) => s + (i.outSize || 0), 0);
      const savedBytes = Math.max(0, doneOrig - doneOut);
      const pct = savingsPercent(doneOrig, doneOut);
      els.compressSummary.textContent = savedBytes > 0
        ? `${formatBytes(doneOrig)} → ${formatBytes(doneOut)} · Saved ${formatBytes(savedBytes)} (-${pct}%)`
        : `${formatBytes(doneOrig)} → ${formatBytes(doneOut)}`;
    } else {
      const totalEst = items.reduce((s, i) => s + estimateItemBytes(i.probe), 0);
      const estPct = savingsPercent(totalOrig, totalEst);
      els.compressSummary.textContent = estPct > 0
        ? `${formatBytes(totalOrig)} → ~${formatBytes(totalEst)} (est. -${estPct}%)`
        : `Original total: ${formatBytes(totalOrig)}`;
    }

    els.compressAdd.disabled = running;
    els.compressAddFolder.disabled = running;
    els.compressDropStrip.disabled = running;
    els.compressClear.disabled = running;
    els.compressClearDone.hidden = running || doneItems.length === 0 || doneItems.length === total;
    els.compressCancel.hidden = !running;

    if (running) {
      const doneFrac = doneItems.length + failedItems.length;
      let partial = 0;
      let hasAnyDet = doneFrac > 0;
      for (const r of runningItems) {
        if (typeof r.percent === 'number') {
          partial += r.percent / 100;
          hasAnyDet = true;
        }
      }
      const overallPct = total > 0 ? Math.min(99, ((doneFrac + partial) / total) * 100) : 0;
      const single = total === 1 ? runningItems[0] : null;
      let btnLabel = runningItems.length === 0 && readyItems.length > 0
        ? 'Waiting for slot...'
        : (hasAnyDet ? `Compressing ${Math.round(overallPct)}%` : 'Compressing...');
      if (single) {
        const whole = typeof single.percent === 'number' ? Math.round(single.percent) : null;
        const spd = single.speed ? ` · ${single.speed}` : '';
        if (single.phase === 'compressing-pass1') btnLabel = whole != null ? `Pass 1/2 · ${whole}%${spd}` : 'Pass 1/2...';
        else if (single.phase === 'compressing-pass2') btnLabel = whole != null ? `Pass 2/2 · ${whole}%${spd}` : 'Pass 2/2...';
        else if (single.phase === 'saving') btnLabel = 'Saving file...';
        else btnLabel = whole != null ? `Compressing ${whole}%${spd}` : 'Compressing...';
      }
      setButtonState({
        working: true,
        indeterminate: !hasAnyDet,
        progress: overallPct,
        label: btnLabel,
      });
      setWindowStatus('working', btnLabel, 'other', 'compress');
    } else {
      const countToRun = readyItems.length || total;
      let label;
      if (settingsDirty && doneItems.length === total && total > 0) {
        label = total === 1 ? 'Re-compress with new settings' : `Re-compress ${total} files`;
      } else if (doneItems.length === total && total > 0) {
        label = total === 1 ? 'Compress again' : `Compress ${total} files again`;
      } else {
        label = countToRun === 1 ? 'Compress file' : `Compress ${countToRun} files`;
      }
      setButtonState({ working: false, label });
    }

    const savedIds = doneItems.map((i) => i.savedId).filter(Boolean);
    els.compressAfter.hidden = running || (savedIds.length === 0 && failedItems.length === 0);
    els.compressOpenFile.hidden = savedIds.length !== 1;
    els.compressOpenDir.querySelector('.btn-label').textContent = savedIds.length === 1 ? 'Show in folder' : 'Open output folder';
    els.compressCopyAll.hidden = savedIds.length === 0;
    const copyLabel = savedIds.length > 1 ? `Copy all saved (${savedIds.length})` : 'Copy file';
    els.compressCopyAll.dataset.defaultLabel = copyLabel;
    if (!els.compressCopyAll.classList.contains('is-copied')) {
      els.compressCopyAll.querySelector('.btn-label').textContent = copyLabel;
    }
    els.compressRetry.hidden = failedItems.length === 0;
  }

  function renderWorkspace() {
    if (!items.length) {
      otherHasResult.compress = false;
      setOtherPipelineInput('compress', '');
      syncOtherBodyState();
      els.compressDropzone.hidden = false;
      els.compressCard.hidden = true;
      els.compressList.replaceChildren();
      setWindowStatus('idle', 'other', 'other', 'compress');
      return;
    }
    otherHasResult.compress = true;
    setOtherPipelineInput('compress', items.length === 1 ? `${items[0].probe.ext || '1'} file` : `${items.length} files`);
    syncOtherBodyState();
    els.compressDropzone.hidden = true;
    els.compressCard.hidden = false;
    els.compressList.replaceChildren(...items.map(createRowEl));
    renderControls();
    renderHeaderAndFooter();
    if (!running) {
      const allDone = items.every((i) => i.status === 'done');
      setWindowStatus(allDone ? 'saved' : 'ready', allDone ? 'Compressed' : 'Ready to compress', 'other', 'compress');
    }
  }

  function addProbedFiles(result) {
    if (!result) return;
    const existingPaths = new Set(items.map((i) => i.probe.path));
    let added = 0;
    for (const probe of result.items || []) {
      if (existingPaths.has(probe.path)) continue;
      existingPaths.add(probe.path);
      items.push({
        uid: ++uidSeq,
        probe,
        status: 'ready',
        jobId: null,
        savedId: null,
        percent: null,
        phase: '',
        speed: '',
        outSize: null,
        outName: '',
        outExt: '',
        alreadyOptimized: false,
        error: '',
      });
      added += 1;
    }

    const skippedCount = (result.skipped || []).length;
    if (added === 0 && skippedCount > 0) {
      setCompressMessage(result.skipped[0].reason || 'Only video, image, and audio files can be compressed.', true);
    } else if (skippedCount > 0) {
      setCompressMessage(`Added ${added} ${added === 1 ? 'file' : 'files'} (${skippedCount} unsupported skipped).`);
    } else if (added > 0) {
      setCompressMessage('');
    }
    renderWorkspace();
  }

  async function chooseFiles() {
    if (running) return;
    setCompressMessage('');
    try {
      const res = await api.chooseCompressFiles();
      if (res) addProbedFiles(res);
    } catch (err) {
      setCompressMessage(errorText(err), true);
    }
  }

  async function chooseFolder() {
    if (running) return;
    setCompressMessage('Scanning folder...');
    setWindowStatus('working', 'Scanning folder...', 'other', 'compress');
    try {
      const res = await api.chooseCompressFolder();
      if (res) addProbedFiles(res);
      else {
        setCompressMessage('');
        if (!items.length) setWindowStatus('idle', 'other', 'other', 'compress');
        else {
          const allDone = items.every((i) => i.status === 'done');
          setWindowStatus(allDone ? 'saved' : 'ready', allDone ? 'Compressed' : 'Ready to compress', 'other', 'compress');
        }
      }
    } catch (err) {
      setCompressMessage(errorText(err), true);
      setWindowStatus('error', 'Could not read folder', 'other', 'compress');
    }
  }

  async function dropFilePaths(paths) {
    if (running || !paths.length) return;
    setCompressMessage('Reading files...');
    setWindowStatus('working', 'Reading files...', 'other', 'compress');
    try {
      const res = await api.probeCompressFiles(paths);
      addProbedFiles(res);
    } catch (err) {
      setCompressMessage(errorText(err), true);
      setWindowStatus('error', 'Could not read files', 'other', 'compress');
    }
  }

  function wireDropTarget(el) {
    if (!el) return;
    let dragDepth = 0;
    el.addEventListener('dragenter', (e) => {
      e.preventDefault();
      if (running) return;
      dragDepth += 1;
      el.classList.add('is-dragover');
    });
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = running ? 'none' : 'copy';
    });
    el.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) el.classList.remove('is-dragover');
    });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      dragDepth = 0;
      el.classList.remove('is-dragover');
      if (running) return;
      const paths = [...(e.dataTransfer?.files || [])]
        .map((f) => api.getPathForFile(f))
        .filter(Boolean);
      if (paths.length) dropFilePaths(paths);
    });
  }

  wireDropTarget(els.compressDropzone);
  wireDropTarget(els.compressCard);

  els.compressChoose.addEventListener('click', chooseFiles);
  els.compressChooseFolder.addEventListener('click', chooseFolder);
  els.compressAdd.addEventListener('click', chooseFiles);
  els.compressAddFolder.addEventListener('click', chooseFolder);
  els.compressDropStrip.addEventListener('click', chooseFiles);

  els.compressStripMeta.addEventListener('change', () => {
    stripMetadata = els.compressStripMeta.checked;
    onSettingsChanged();
  });
  els.compressCapFps.addEventListener('change', () => {
    cap30Fps = els.compressCapFps.checked;
    onSettingsChanged();
  });
  els.compressRemoveAudio.addEventListener('change', () => {
    removeAudio = els.compressRemoveAudio.checked;
    onSettingsChanged();
  });

  if (els.compareSlider && els.compareStage) {
    els.compareSlider.addEventListener('input', () => {
      els.compareStage.style.setProperty('--split', `${els.compareSlider.value}%`);
    });
  }
  if (els.compareDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    els.compareDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, els.compareDialog); });
    els.compareDialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, els.compareDialog)) els.compareDialog.close(); });
  }
  els.compareDialog?.addEventListener('close', () => { els.compareDialog.returnValue = ''; });

  els.compressClear.addEventListener('click', () => {
    if (running) return;
    items = [];
    settingsDirty = false;
    setCompressMessage('');
    renderWorkspace();
  });

  els.compressClearDone.addEventListener('click', () => {
    if (running) return;
    items = items.filter((i) => i.status !== 'done');
    renderWorkspace();
  });

  els.compressTargetMb.addEventListener('input', () => {
    const val = Number.parseFloat(els.compressTargetMb.value);
    if (Number.isFinite(val) && val > 0) targetSizeMb = val;
    renderTargetPresets();
    onSettingsChanged();
  });

  function finishBatchIfIdle() {
    const anyActive = items.some((i) => i.status === 'running');
    const anyReady = items.some((i) => i.status === 'ready');
    if (anyActive || anyReady) return;
    running = false;
    renderControls();
    for (const it of items) updateRowDom(it);
    renderHeaderAndFooter();

    const doneCount = items.filter((i) => i.status === 'done').length;
    const failedCount = items.filter((i) => i.status === 'failed').length;
    if (failedCount > 0 && doneCount === 0) {
      setWindowStatus('error', 'Compression failed', 'other', 'compress');
    } else if (failedCount > 0) {
      setWindowStatus('ready', `${doneCount} saved, ${failedCount} failed`, 'other', 'compress');
    } else {
      setWindowStatus('saved', 'Compressed', 'other', 'compress');
      const doneOrig = items.reduce((s, i) => s + (i.probe.size || 0), 0);
      const doneOut = items.reduce((s, i) => s + (i.outSize || 0), 0);
      const savedBytes = Math.max(0, doneOrig - doneOut);
      const pct = savingsPercent(doneOrig, doneOut);
      setCompressMessage(savedBytes > 0
        ? `Saved ${formatBytes(savedBytes)} (-${pct}%) across ${doneCount} ${doneCount === 1 ? 'file' : 'files'}.`
        : `Compressed ${doneCount} ${doneCount === 1 ? 'file' : 'files'}.`);
    }
  }

  function pumpQueue() {
    if (!running) return;
    const activeCount = items.filter((i) => i.status === 'running').length;
    const slots = Math.max(0, CONCURRENCY - activeCount);
    const nextItems = items.filter((i) => i.status === 'ready').slice(0, slots);

    for (const item of nextItems) {
      item.status = 'running';
      item.percent = null;
      item.phase = 'compressing';
      item.speed = '';
      item.error = '';
      updateRowDom(item);
      renderHeaderAndFooter();

      startingCount += 1;
      api.startCompress({
        filePath: item.probe.path,
        level: selectedLevel,
        maxDim: Number(selectedMaxDim) || 0,
        formatMode: selectedFormatMode,
        codec: selectedCodec,
        maxFps: cap30Fps ? 30 : 0,
        removeAudio,
        stripMetadata,
        targetSizeMb: selectedLevel === 'target' ? Number(els.compressTargetMb.value || targetSizeMb) : 0,
      }).then((id) => {
        startingCount = Math.max(0, startingCount - 1);
        if (!running || item.status !== 'running') {
          pendingCompressEvents.delete(id);
          api.cancelCompress(id).catch(() => {});
          return;
        }
        item.jobId = id;
        jobsById.set(id, item);
        const queued = pendingCompressEvents.get(id);
        if (queued) {
          pendingCompressEvents.delete(id);
          for (const evt of queued) handleCompressEvent(evt.type, evt.data);
        }
      }).catch((err) => {
        startingCount = Math.max(0, startingCount - 1);
        const msg = errorText(err);
        if (running && /already running/i.test(msg)) {
          item.status = 'ready';
          item.percent = null;
          item.phase = '';
          item.speed = '';
          updateRowDom(item);
          renderHeaderAndFooter();
          if (!retryTimer) {
            retryTimer = setTimeout(() => {
              retryTimer = null;
              if (running) pumpQueue();
            }, 800);
          }
          return;
        }
        item.status = 'failed';
        item.error = msg;
        updateRowDom(item);
        renderHeaderAndFooter();
        finishBatchIfIdle();
        pumpQueue();
      });
    }

    finishBatchIfIdle();
  }

  els.compressStart.addEventListener('click', () => {
    if (running || !items.length) return;
    if (selectedLevel === 'target') {
      const mb = Number.parseFloat(els.compressTargetMb.value);
      if (!Number.isFinite(mb) || mb < 0.2 || mb > 4096) {
        setCompressMessage('Enter a target size between 0.2 MB and 4096 MB.', true);
        return;
      }
      targetSizeMb = mb;
    }

    // If every item is already done (or settings changed), re-compress with current settings
    if (items.every((i) => i.status === 'done') || settingsDirty) {
      for (const it of items) {
        if (it.status === 'done' || it.status === 'failed') {
          it.status = 'ready';
          it.savedId = null;
          it.outSize = null;
          it.percent = null;
          it.alreadyOptimized = false;
          it.alreadyUnderTarget = false;
          it.error = '';
        }
      }
    }

    settingsDirty = false;
    running = true;
    setCompressMessage('');
    resetCopyButton(els.compressCopyAll);
    renderControls();
    for (const it of items) updateRowDom(it);
    renderHeaderAndFooter();
    pumpQueue();
  });

  els.compressCancel.addEventListener('click', async () => {
    if (!running) return;
    running = false;
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    const activeIds = [];
    for (const it of items) {
      if (it.status === 'running') {
        if (it.jobId) {
          activeIds.push(it.jobId);
          jobsById.delete(it.jobId);
        }
        it.jobId = null;
        it.status = 'ready';
        it.percent = null;
        it.phase = '';
      }
    }
    await Promise.all(activeIds.map((id) => api.cancelCompress(id).catch(() => {})));
    renderControls();
    for (const it of items) updateRowDom(it);
    renderHeaderAndFooter();
    setWindowStatus('ready', 'Cancelled', 'other', 'compress');
    setCompressMessage('Compression cancelled.');
  });

  els.compressRetry.addEventListener('click', () => {
    if (running) return;
    for (const it of items) {
      if (it.status === 'failed') {
        it.status = 'ready';
        it.error = '';
        it.percent = null;
      }
    }
    els.compressStart.click();
  });

  els.compressOpenFile.addEventListener('click', () => {
    const first = items.find((i) => i.status === 'done' && i.savedId);
    if (first) api.openFile(first.savedId);
  });

  els.compressOpenDir.addEventListener('click', () => {
    const done = items.filter((i) => i.status === 'done' && i.savedId);
    if (done.length === 1) api.openFolder(done[0].savedId);
    else api.openDownloadDir();
  });

  els.compressCopyAll.addEventListener('click', async () => {
    const ids = items.filter((i) => i.status === 'done' && i.savedId).map((i) => i.savedId);
    if (!ids.length) return;
    if (ids.length === 1) {
      handleCopyFile(els.compressCopyAll, ids[0], (msg) => setCompressMessage(msg, true));
      return;
    }
    const res = await api.copyFiles(ids).catch(() => ({ ok: false, error: 'Could not copy files.' }));
    if (!res?.ok) {
      setCompressMessage(res?.error || 'Could not copy files.', true);
      return;
    }
    const btn = els.compressCopyAll;
    if (btn._copyTimer) clearTimeout(btn._copyTimer);
    btn.classList.add('is-copied');
    const copyIcon = btn.querySelector('.copy-icon');
    const checkIcon = btn.querySelector('.check-icon');
    const label = btn.querySelector('.btn-label');
    if (copyIcon) copyIcon.hidden = true;
    if (checkIcon) checkIcon.hidden = false;
    if (label) label.textContent = `Copied ${ids.length} files`;
    btn._copyTimer = setTimeout(() => resetCopyButton(btn), 2000);
  });

  function handleCompressEvent(type, data) {
    const id = data?.id;
    if (!id) return;
    const item = jobsById.get(id);
    if (!item) {
      if (startingCount > 0) {
        if (!pendingCompressEvents.has(id)) pendingCompressEvents.set(id, []);
        pendingCompressEvents.get(id).push({ type, data });
      }
      return;
    }

    if (type === 'progress') {
      const { percent, speed, phase } = data;
      item.percent = typeof percent === 'number' && Number.isFinite(percent) ? percent : null;
      item.phase = phase || 'compressing';
      item.speed = speed || '';
      updateRowDom(item);
      renderHeaderAndFooter();
    } else if (type === 'done') {
      const { name, size, outExt, alreadyOptimized, alreadyUnderTarget } = data;
      jobsById.delete(id);
      item.jobId = null;
      item.savedId = id;
      item.status = 'done';
      item.percent = 100;
      item.outName = name;
      item.outSize = size;
      item.outExt = outExt;
      item.alreadyOptimized = Boolean(alreadyOptimized);
      item.alreadyUnderTarget = Boolean(alreadyUnderTarget);
      updateRowDom(item);
      const savedPct = savingsPercent(item.probe.size, size);
      pushRecent({
        title: name,
        duration: item.probe.duration || 0,
        meta: savedPct > 0 ? `-${savedPct}%` : outExt,
        status: 'Saved',
      });
      renderHeaderAndFooter();
      pumpQueue();
    } else if (type === 'failed') {
      const { message } = data;
      jobsById.delete(id);
      item.jobId = null;
      item.status = 'failed';
      item.error = message || 'Compression failed.';
      updateRowDom(item);
      pushRecent({
        title: item.probe.name,
        duration: item.probe.duration || 0,
        meta: item.probe.ext,
        status: 'Failed',
      });
      renderHeaderAndFooter();
      pumpQueue();
    }
  }

  api.on('compress:progress', (data) => handleCompressEvent('progress', data));
  api.on('compress:done', (data) => handleCompressEvent('done', data));
  api.on('compress:failed', (data) => handleCompressEvent('failed', data));

  renderControls();
})();

/* Other Tab — Tool Switcher (File Compressor | Media Trimmer | PDF Toolkit) */
(function initOtherToolsTabs() {
  const tabs = [els.otherTabCompress, els.otherTabTrimmer, els.otherTabPdf].filter(Boolean);
  const panels = {
    compress: els.otherPanelCompress,
    trimmer: els.otherPanelTrimmer,
    pdf: els.otherPanelPdf,
  };
  if (tabs.length < 2) return;

  function selectTool(tool, moveFocus = false) {
    if (!panels[tool]) return;
    if (tool !== 'trimmer') pauseTrimmerPreview();
    activeOtherTool = tool;
    for (const tab of tabs) {
      const selected = tab.dataset.tool === tool;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    }
    for (const [key, panel] of Object.entries(panels)) {
      if (!panel) continue;
      if (key === tool) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', 'until-found');
    }
    syncOtherBodyState();
    modeStatus.other = otherToolStatus[activeOtherTool] || { state: 'idle', text: 'other' };
    if (activeMode === 'other') renderWindowStatus();
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => selectTool(tab.dataset.tool));
  }

  selectOtherToolFromPipeline = (tool) => selectTool(tool);

  els.otherToolsTabs?.addEventListener('keydown', (e) => {
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next !== -1) {
      e.preventDefault();
      selectTool(tabs[next].dataset.tool, true);
    }
  });

  panels.compress?.addEventListener('beforematch', () => selectTool('compress'));
  panels.trimmer?.addEventListener('beforematch', () => selectTool('trimmer'));
  panels.pdf?.addEventListener('beforematch', () => selectTool('pdf'));
})();

/* Other Tab — Media Trimmer (Video & Audio Trim + Live dB Volume Preview) */
(function initTrimmer() {
  if (!els.otherPanelTrimmer) return;

  const DB_PRESETS = [
    { value: -12, label: '-12 dB' },
    { value: -6, label: '-6 dB' },
    { value: 0, label: '0 dB' },
    { value: 6, label: '+6 dB' },
    { value: 12, label: '+12 dB' },
    { value: 18, label: '+18 dB' },
  ];
  const CUT_MODES = [
    { value: 'fast', label: 'Fast (Lossless video)' },
    { value: 'accurate', label: 'Accurate (Re-encode)' },
  ];
  const ALL_FORMATS = [
    { value: 'same', label: 'Keep original' },
    { value: 'mp4', label: 'MP4' },
    { value: 'mp3', label: 'MP3' },
    { value: 'wav', label: 'WAV' },
    { value: 'm4a', label: 'M4A' },
  ];
  const AUDIO_ONLY_FORMATS = new Set(['mp3', 'wav', 'm4a']);

  let media = null;
  let startSec = 0;
  let endSec = 0;
  let volumeDb = 0;
  let mute = false;
  let normalize = false;
  let fadeInSec = 0;
  let fadeOutSec = 0;
  let cutMode = 'fast';
  let outputFormat = 'same';
  let activeJobId = null;
  let startingJob = false;
  let cancelRequested = false;
  let lastSavedId = null;
  const isTrimBusy = () => Boolean(activeJobId || (startingJob && !cancelRequested));
  let playingSelection = false;
  let loopSelection = false;
  let playbackSpeed = 1;
  let waveformPeaks = null;
  let waveformSeq = 0;
  let audioCtx = null;
  let meterRaf = 0;
  const audioGraphs = new WeakMap();
  const pendingTrimEvents = new Map();

  function drawWaveform() {
    const canvas = els.trimWaveform;
    if (!canvas || !els.trimTrackWrap) return;
    const rect = (canvas.parentElement || els.trimTrackWrap).getBoundingClientRect();
    const w = Math.max(100, Math.round(rect.width));
    const h = Math.max(36, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (!waveformPeaks || !waveformPeaks.length || !media) return;
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#4b5cff';
    const subtle = styles.getPropertyValue('--subtle').trim() || '#8e95a3';
    const warn = '#f59e0b';

    const dur = Math.max(0.1, media.duration);
    const startFrac = startSec / dur;
    const endFrac = endSec / dur;
    const isMuted = mute && media.hasVideo;
    const gainMult = isMuted ? 0 : Math.pow(10, volumeDb / 20);

    const n = waveformPeaks.length;
    const step = w / n;
    const barW = Math.max(1.5, step - 1.2);
    const midY = h / 2;
    const maxHalfH = h * 0.44;

    for (let i = 0; i < n; i++) {
      const frac = (i + 0.5) / n;
      const inRange = frac >= startFrac && frac <= endFrac;
      const scaled = waveformPeaks[i] * gainMult;
      const clipped = scaled > 0.98 && !isMuted;
      const visual = scaled > 0 ? Math.pow(Math.min(1, scaled), 0.72) : 0;
      const barHalf = Math.max(1.5, visual * maxHalfH);
      ctx.fillStyle = inRange ? (clipped ? warn : accent) : subtle;
      ctx.globalAlpha = inRange ? (isMuted ? 0.22 : 0.82) : 0.25;
      ctx.fillRect(i * step + 0.5, midY - barHalf, barW, barHalf * 2);
    }
    ctx.globalAlpha = 1;
  }

  if (typeof ResizeObserver !== 'undefined' && els.trimTrackWrap) {
    new ResizeObserver(() => drawWaveform()).observe(els.trimTrackWrap);
  }

  function stopMeterLoop() {
    if (meterRaf) {
      cancelAnimationFrame(meterRaf);
      meterRaf = 0;
    }
    if (els.trimMeterFill) els.trimMeterFill.style.width = '0%';
  }

  function startMeterLoop(analyser) {
    if (!analyser || !els.trimMeterFill) return;
    stopMeterLoop();
    const buf = new Float32Array(analyser.fftSize);
    const tick = () => {
      const el = activeMediaEl();
      if (!el || el.paused || el.ended) {
        stopMeterLoop();
        return;
      }
      analyser.getFloatTimeDomainData(buf);
      let peak = 0;
      for (let i = 0; i < buf.length; i++) {
        const a = Math.abs(buf[i]);
        if (a > peak) peak = a;
      }
      const db = peak > 1e-4 ? 20 * Math.log10(peak) : -60;
      const pct = Math.max(0, Math.min(100, ((db + 54) / 54) * 100));
      els.trimMeterFill.style.width = `${pct.toFixed(1)}%`;
      meterRaf = requestAnimationFrame(tick);
    };
    meterRaf = requestAnimationFrame(tick);
  }

  function formatTimePrecise(seconds) {
    const s = Math.max(0, Number(seconds) || 0);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 10);
    const secStr = `${String(whole).padStart(2, '0')}.${tenths}`;
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${secStr}` : `${m}:${secStr}`;
  }

  function parseTimeInput(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    if (/^\d+(?:\.\d+)?$/.test(text)) return Number.parseFloat(text);
    const parts = text.split(':').map((p) => Number.parseFloat(p));
    if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return null;
  }

  function activeMediaEl() {
    if (!media) return null;
    return media.hasVideo ? els.trimVideo : els.trimAudio;
  }

  function ensureAudioGraph(el) {
    if (!el) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      let graph = audioGraphs.get(el);
      if (!graph) {
        const source = audioCtx.createMediaElementSource(el);
        const gain = audioCtx.createGain();
        const limiter = audioCtx.createDynamicsCompressor();
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        limiter.threshold.value = -1.5;
        limiter.knee.value = 6;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.005;
        limiter.release.value = 0.05;
        source.connect(gain);
        gain.connect(limiter);
        limiter.connect(analyser);
        analyser.connect(audioCtx.destination);
        graph = { source, gain, limiter, analyser };
        audioGraphs.set(el, graph);
      }
      return graph;
    } catch {
      return null;
    }
  }

  function applyLiveVolumePreview() {
    const el = activeMediaEl();
    if (!el) return;
    const isMuted = mute && media?.hasVideo;
    const linear = isMuted ? 0 : Math.pow(10, volumeDb / 20);
    const graph = audioGraphs.get(el) || (volumeDb !== 0 || isMuted ? ensureAudioGraph(el) : null);
    if (graph) {
      el.muted = false;
      el.volume = 1;
      graph.gain.gain.setTargetAtTime(linear, audioCtx.currentTime, 0.015);
    } else {
      el.muted = isMuted;
      el.volume = Math.max(0, Math.min(1, linear));
    }
  }

  pauseTrimmerPreview = () => {
    playingSelection = false;
    stopMeterLoop();
    els.trimPlaySelection?.classList.remove('is-playing');
    const lbl = els.trimPlaySelection?.querySelector('.btn-label');
    if (lbl) lbl.textContent = 'Play selection';
    try { els.trimVideo?.pause(); } catch {}
    try { els.trimAudio?.pause(); } catch {}
  };

  function setTrimMessage(text, isError = false) {
    if (!els.trimMessage) return;
    els.trimMessage.textContent = text;
    els.trimMessage.classList.toggle('error', isError);
  }

  function setTrimButtonState({ working = false, indeterminate = false, progress = 0, label = '' }) {
    if (label) els.trimStartLabel.textContent = label;
    els.trimStart.disabled = working;
    els.trimStart.classList.toggle('is-working', working);
    els.trimStart.classList.toggle('is-indeterminate', working && indeterminate);
    els.trimStart.style.setProperty(
      '--progress',
      `${working && !indeterminate ? Math.max(0, Math.min(100, progress)) : 0}%`,
    );
    setOtherPipelineProcessing('trimmer', working);
  }

  function renderPills(container, name, list, activeVal, onChange) {
    container.replaceChildren(...list.map((entry) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = entry.value;
      input.checked = entry.value === activeVal;
      input.disabled = isTrimBusy();
      input.addEventListener('change', () => onChange(entry.value));
      label.append(input, document.createTextNode(entry.label));
      return label;
    }));
  }

  function syncVolumeUI() {
    const slider = els.trimDbSlider;
    const isMuted = mute && Boolean(media?.hasVideo);
    slider.value = String(volumeDb);
    slider.disabled = isTrimBusy() || isMuted;
    slider.style.setProperty('--attr-min', slider.min);
    slider.style.setProperty('--attr-max', slider.max);
    slider.style.setProperty('--control-value', String(volumeDb));

    const pct = isMuted ? 0 : Math.round(Math.pow(10, volumeDb / 20) * 100);
    const sign = volumeDb > 0 ? '+' : '';
    const dbText = `${sign}${volumeDb.toFixed(1)} dB`;
    if (isMuted) {
      els.trimDbReadout.textContent = 'Muted · 0%';
      els.trimDbReadout.dataset.state = 'muted';
      slider.setAttribute('aria-valuetext', 'Muted');
    } else if (volumeDb > 0) {
      els.trimDbReadout.textContent = `${dbText} · ${pct}%`;
      els.trimDbReadout.dataset.state = 'boost';
      slider.setAttribute('aria-valuetext', `${dbText}, ${pct} percent`);
    } else if (volumeDb < 0) {
      els.trimDbReadout.textContent = `${dbText} · ${pct}%`;
      els.trimDbReadout.dataset.state = 'cut';
      slider.setAttribute('aria-valuetext', `${dbText}, ${pct} percent`);
    } else {
      els.trimDbReadout.textContent = '0.0 dB · 100%';
      els.trimDbReadout.dataset.state = 'neutral';
      slider.setAttribute('aria-valuetext', '0 dB, original volume');
    }
    els.trimDbReset.hidden = isMuted || volumeDb === 0;

    els.trimDbPresets.replaceChildren(...DB_PRESETS.map((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'compress-preset-btn';
      btn.classList.toggle('is-active', !isMuted && volumeDb === p.value);
      btn.textContent = p.label;
      btn.disabled = isTrimBusy() || isMuted;
      btn.addEventListener('click', () => {
        volumeDb = p.value;
        syncVolumeUI();
        applyLiveVolumePreview();
        updateClipSpec();
        drawWaveform();
      });
      return btn;
    }));
  }

  function syncTimelineUI() {
    if (!media) return;
    const dur = Math.max(0.1, media.duration);
    startSec = Math.max(0, Math.min(startSec, dur - 0.1));
    endSec = Math.max(startSec + 0.1, Math.min(endSec, dur));

    els.trimStartRange.min = '0';
    els.trimStartRange.max = String(dur);
    els.trimStartRange.step = '0.1';
    els.trimStartRange.value = String(startSec);
    els.trimStartRange.setAttribute('aria-valuetext', formatTimePrecise(startSec));

    els.trimEndRange.min = '0';
    els.trimEndRange.max = String(dur);
    els.trimEndRange.step = '0.1';
    els.trimEndRange.value = String(endSec);
    els.trimEndRange.setAttribute('aria-valuetext', formatTimePrecise(endSec));

    els.trimStartInput.value = formatTimePrecise(startSec);
    els.trimEndInput.value = formatTimePrecise(endSec);

    const startPct = (startSec / dur) * 100;
    const endPct = (endSec / dur) * 100;
    els.trimTrackWrap.style.setProperty('--range-start', `${startPct}%`);
    els.trimTrackWrap.style.setProperty('--range-end', `${endPct}%`);
    // Prevent right-edge thumb deadlock when start approaches end at 100%
    els.trimStartRange.style.zIndex = startPct > 85 ? '4' : '2';
    els.trimEndRange.style.zIndex = '3';

    const clipDur = Math.max(0.1, endSec - startSec);
    els.trimRangeSummary.textContent = `${formatTimePrecise(startSec)} → ${formatTimePrecise(endSec)} · Clip ${formatTimePrecise(clipDur)}`;
    updateClipSpec();
    drawWaveform();
  }

  function updateClipSpec() {
    if (!media) return;
    const clipDur = Math.max(0.1, endSec - startSec);
    const estBytes = media.duration > 0 ? Math.max(1024, Math.round((clipDur / media.duration) * media.size)) : 0;
    const volPart = mute && media.hasVideo
      ? 'Muted'
      : (volumeDb === 0 ? (normalize ? 'Normalized' : '0 dB') : `${volumeDb > 0 ? '+' : ''}${volumeDb.toFixed(1)} dB`);
    const fmtLabel = outputFormat === 'same' ? media.ext : outputFormat.toUpperCase();
    const estPart = outputFormat === 'same' && estBytes > 0 ? `~${formatBytes(estBytes)}` : '';
    els.trimClipSpec.textContent = [formatTimePrecise(clipDur), estPart, volPart, fmtLabel].filter(Boolean).join(' · ');
  }

  function renderTrimOptions() {
    const working = isTrimBusy();
    renderPills(els.trimMode, 'trim-mode', CUT_MODES, cutMode, (val) => { cutMode = val; });
    let fmts = media?.hasVideo ? ALL_FORMATS : ALL_FORMATS.filter((f) => f.value !== 'mp4');
    if (!media?.hasAudio) {
      fmts = fmts.filter((f) => !AUDIO_ONLY_FORMATS.has(f.value));
    }
    if (!fmts.some((f) => f.value === outputFormat)) outputFormat = 'same';
    renderPills(els.trimFormat, 'trim-format', fmts, outputFormat, (val) => {
      outputFormat = val;
      updateClipSpec();
    });

    const hasAudio = Boolean(media?.hasAudio);
    els.trimVolumeBox.hidden = !hasAudio;
    els.trimMuteWrap.hidden = !(media?.hasVideo && hasAudio);
    els.trimNormalize.checked = normalize;
    els.trimNormalize.disabled = working || (mute && Boolean(media?.hasVideo));
    els.trimMute.checked = mute;
    els.trimMute.disabled = working;
    els.trimFadeIn.value = String(fadeInSec);
    els.trimFadeIn.disabled = working || (mute && Boolean(media?.hasVideo));
    els.trimFadeOut.value = String(fadeOutSec);
    els.trimFadeOut.disabled = working || (mute && Boolean(media?.hasVideo));
    els.trimStartRange.disabled = working;
    els.trimEndRange.disabled = working;
    els.trimStartInput.disabled = working;
    els.trimEndInput.disabled = working;
    els.trimMarkStart.disabled = working;
    els.trimMarkEnd.disabled = working;
    els.trimChange.disabled = working;
    els.trimClear.disabled = working;
    syncVolumeUI();
  }

  function wireMediaPreviewEvents(el) {
    if (!el) return;
    el.addEventListener('play', () => {
      el.playbackRate = playbackSpeed;
      const graph = ensureAudioGraph(el);
      applyLiveVolumePreview();
      if (graph?.analyser) startMeterLoop(graph.analyser);
    });
    const resetSelectionPlaybackUI = () => {
      stopMeterLoop();
      if (playingSelection) {
        playingSelection = false;
        els.trimPlaySelection?.classList.remove('is-playing');
        const lbl = els.trimPlaySelection?.querySelector('.btn-label');
        if (lbl) lbl.textContent = 'Play selection';
      }
    };
    el.addEventListener('pause', resetSelectionPlaybackUI);
    el.addEventListener('ended', resetSelectionPlaybackUI);
    el.addEventListener('timeupdate', () => {
      if (!media || el !== activeMediaEl()) return;
      const pct = Math.max(0, Math.min(100, (el.currentTime / Math.max(0.1, media.duration)) * 100));
      els.trimTrackWrap.style.setProperty('--playhead', `${pct}%`);
      if (playingSelection && el.currentTime >= endSec) {
        if (loopSelection) {
          el.currentTime = startSec;
          el.play().catch(() => pauseTrimmerPreview());
        } else {
          el.pause();
          el.currentTime = startSec;
          playingSelection = false;
          els.trimPlaySelection.classList.remove('is-playing');
          els.trimPlaySelection.querySelector('.btn-label').textContent = 'Play selection';
        }
      }
    });
    el.addEventListener('error', () => {
      if (!media || el !== activeMediaEl()) return;
      el.hidden = true;
      els.trimPreviewNote.textContent = `Preview unavailable for ${media.ext} in browser — trim range & dB volume export still work normally.`;
      els.trimPreviewNote.hidden = false;
    });
  }

  wireMediaPreviewEvents(els.trimVideo);
  wireMediaPreviewEvents(els.trimAudio);

  function loadProbedMedia(probe) {
    pauseTrimmerPreview();
    media = probe;
    startSec = 0;
    endSec = probe.duration;
    volumeDb = 0;
    mute = false;
    normalize = false;
    fadeInSec = 0;
    fadeOutSec = 0;
    outputFormat = 'same';
    lastSavedId = null;

    for (const mediaEl of [els.trimVideo, els.trimAudio]) {
      if (!mediaEl) continue;
      const graph = audioGraphs.get(mediaEl);
      if (graph && audioCtx) {
        graph.gain.gain.cancelScheduledValues(audioCtx.currentTime);
        graph.gain.gain.setValueAtTime(1, audioCtx.currentTime);
      }
      mediaEl.muted = false;
      mediaEl.volume = 1;
    }

    otherHasResult.trimmer = true;
    setOtherPipelineInput('trimmer', `${(probe.ext || 'MEDIA').slice(0, 5)} · ${formatDuration(probe.duration)}`);
    syncOtherBodyState();
    els.trimDropzone.hidden = true;
    els.trimCard.hidden = false;
    els.trimAfter.hidden = true;
    resetCopyButton(els.trimCopyFile);

    els.trimExt.textContent = (probe.ext || 'MEDIA').slice(0, 5);
    els.trimKindLabel.textContent = probe.hasVideo ? 'Video Trimmer' : 'Audio Trimmer';
    els.trimName.textContent = probe.name;
    const parts = [formatDuration(probe.duration)];
    if (probe.hasVideo && probe.width && probe.height) parts.push(`${probe.width}×${probe.height}`);
    if (probe.acodec) parts.push(probe.acodec);
    if (probe.sampleRate) parts.push(`${(probe.sampleRate / 1000).toFixed(1).replace(/\.0$/, '')} kHz`);
    els.trimMeta.textContent = parts.join(' · ');
    els.trimSize.textContent = formatBytes(probe.size);

    els.trimPreviewNote.hidden = true;
    els.trimTrackWrap.style.setProperty('--playhead', '0%');
    if (probe.hasVideo) {
      els.trimAudio.hidden = true;
      els.trimAudio.removeAttribute('src');
      els.trimVideo.hidden = false;
      els.trimVideo.src = probe.previewFileUrl;
      els.trimVideo.load();
    } else {
      els.trimVideo.hidden = true;
      els.trimVideo.removeAttribute('src');
      els.trimAudio.hidden = false;
      els.trimAudio.src = probe.previewFileUrl;
      els.trimAudio.load();
    }

    renderTrimOptions();
    syncTimelineUI();
    setTrimButtonState({ working: false, label: 'Export trimmed clip' });
    els.trimCancel.hidden = true;
    setTrimMessage('');
    setWindowStatus('ready', 'Ready to trim', 'other', 'trimmer');

    // Load waveform & loudness analysis in the background
    waveformPeaks = null;
    els.trimLoudnessHint.hidden = true;
    drawWaveform();
    if (probe.hasAudio) {
      const seq = ++waveformSeq;
      api.getTrimWaveform({ filePath: probe.path, duration: probe.duration }).then((wf) => {
        if (seq !== waveformSeq || !wf || !media || media.path !== probe.path) return;
        waveformPeaks = wf.peaks;
        drawWaveform();
        let tip = '';
        if (wf.meanDb <= -24) tip = ' · Quiet audio (try +6 to +12 dB or Normalize)';
        else if (wf.peakDb >= -1.0) tip = ' · Near max loudness (limiter protects boosts)';
        els.trimLoudnessHint.textContent = `Source level: ${wf.meanDb} dB avg · ${wf.peakDb} dB peak${tip}`;
        els.trimLoudnessHint.hidden = false;
      }).catch(() => {});
    }
  }

  function clearMedia() {
    if (isTrimBusy()) return;
    pauseTrimmerPreview();
    waveformSeq += 1;
    waveformPeaks = null;
    media = null;
    lastSavedId = null;
    els.trimVideo.removeAttribute('src');
    els.trimAudio.removeAttribute('src');
    els.trimLoudnessHint.hidden = true;
    drawWaveform();
    otherHasResult.trimmer = false;
    setOtherPipelineInput('trimmer', '');
    syncOtherBodyState();
    els.trimCard.hidden = true;
    els.trimDropzone.hidden = false;
    els.trimAfter.hidden = true;
    setTrimMessage('');
    setWindowStatus('idle', 'other', 'other', 'trimmer');
  }

  async function chooseFile() {
    if (isTrimBusy()) return;
    setTrimMessage('');
    try {
      const probe = await api.chooseTrimFile();
      if (probe) loadProbedMedia(probe);
    } catch (err) {
      setTrimMessage(errorText(err), true);
    }
  }

  async function loadFromPath(filePath) {
    if (isTrimBusy()) return;
    setTrimMessage('Reading media...');
    try {
      const probe = await api.probeTrimFile(filePath);
      loadProbedMedia(probe);
    } catch (err) {
      setTrimMessage(errorText(err), true);
    }
  }

  function wireDrop(el) {
    if (!el) return;
    let depth = 0;
    el.addEventListener('dragenter', (e) => {
      e.preventDefault();
      if (isTrimBusy()) return;
      depth += 1;
      el.classList.add('is-dragover');
    });
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = isTrimBusy() ? 'none' : 'copy';
    });
    el.addEventListener('dragleave', () => {
      depth = Math.max(0, depth - 1);
      if (depth === 0) el.classList.remove('is-dragover');
    });
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      depth = 0;
      el.classList.remove('is-dragover');
      if (isTrimBusy()) return;
      const file = [...(e.dataTransfer?.files || [])][0];
      if (!file) return;
      const p = api.getPathForFile(file);
      if (p) loadFromPath(p);
    });
  }

  wireDrop(els.trimDropzone);
  wireDrop(els.trimCard);

  els.trimChoose.addEventListener('click', chooseFile);
  els.trimChange.addEventListener('click', chooseFile);
  els.trimClear.addEventListener('click', clearMedia);

  els.trimStartRange.addEventListener('input', () => {
    if (!media) return;
    const v = Number.parseFloat(els.trimStartRange.value);
    startSec = Math.min(v, Math.max(0, endSec - 0.1));
    syncTimelineUI();
    const el = activeMediaEl();
    if (el && !el.hidden) {
      try { el.currentTime = startSec; } catch {}
    }
  });

  els.trimEndRange.addEventListener('input', () => {
    if (!media) return;
    const v = Number.parseFloat(els.trimEndRange.value);
    endSec = Math.max(v, Math.min(media.duration, startSec + 0.1));
    syncTimelineUI();
  });

  els.trimStartInput.addEventListener('change', () => {
    if (!media) return;
    const parsed = parseTimeInput(els.trimStartInput.value);
    if (parsed != null) {
      startSec = Math.max(0, Math.min(parsed, endSec - 0.1));
    }
    syncTimelineUI();
  });

  els.trimEndInput.addEventListener('change', () => {
    if (!media) return;
    const parsed = parseTimeInput(els.trimEndInput.value);
    if (parsed != null) {
      endSec = Math.min(media.duration, Math.max(parsed, startSec + 0.1));
    }
    syncTimelineUI();
  });

  els.trimMarkStart.addEventListener('click', () => {
    const el = activeMediaEl();
    if (!media || !el) return;
    startSec = Math.max(0, Math.min(el.currentTime || 0, endSec - 0.1));
    syncTimelineUI();
  });

  els.trimMarkEnd.addEventListener('click', () => {
    const el = activeMediaEl();
    if (!media || !el) return;
    const cur = el.currentTime || media.duration;
    endSec = Math.min(media.duration, Math.max(cur, startSec + 0.1));
    syncTimelineUI();
  });

  els.trimPlaySelection.addEventListener('click', () => {
    const el = activeMediaEl();
    if (!media || !el || el.hidden) return;
    if (playingSelection && !el.paused) {
      pauseTrimmerPreview();
      return;
    }
    ensureAudioGraph(el);
    applyLiveVolumePreview();
    playingSelection = true;
    els.trimPlaySelection.classList.add('is-playing');
    els.trimPlaySelection.querySelector('.btn-label').textContent = 'Stop preview';
    try { el.currentTime = startSec; } catch {}
    el.play().catch(() => pauseTrimmerPreview());
  });

  els.trimDbSlider.addEventListener('input', () => {
    volumeDb = Number.parseFloat(els.trimDbSlider.value) || 0;
    syncVolumeUI();
    applyLiveVolumePreview();
    updateClipSpec();
    drawWaveform();
  });

  els.trimDbReset.addEventListener('click', () => {
    volumeDb = 0;
    syncVolumeUI();
    applyLiveVolumePreview();
    updateClipSpec();
    drawWaveform();
  });

  els.trimNormalize.addEventListener('change', () => {
    normalize = els.trimNormalize.checked;
    updateClipSpec();
  });

  els.trimMute.addEventListener('change', () => {
    mute = els.trimMute.checked;
    renderTrimOptions();
    applyLiveVolumePreview();
    updateClipSpec();
    drawWaveform();
  });

  els.trimLoop.addEventListener('click', () => {
    loopSelection = !loopSelection;
    els.trimLoop.setAttribute('aria-pressed', String(loopSelection));
  });

  els.trimSpeed.addEventListener('change', () => {
    playbackSpeed = Number.parseFloat(els.trimSpeed.value) || 1;
    const el = activeMediaEl();
    if (el) el.playbackRate = playbackSpeed;
  });

  // Click anywhere on waveform timeline to seek playback
  els.trimTrackWrap.addEventListener('click', (e) => {
    if (!media || e.target === els.trimStartRange || e.target === els.trimEndRange) return;
    const inner = els.trimWaveform?.parentElement || els.trimTrackWrap;
    const rect = inner.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const targetSec = frac * media.duration;
    const el = activeMediaEl();
    if (el && !el.hidden) {
      try { el.currentTime = targetSec; } catch {}
    }
    els.trimTrackWrap.style.setProperty('--playhead', `${frac * 100}%`);
  });

  // Editor keyboard shortcuts (Space, I, O, ArrowLeft/ArrowRight)
  document.addEventListener('keydown', (e) => {
    if (activeMode !== 'other' || activeOtherTool !== 'trimmer' || !media || isTrimBusy()) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) return;
    const el = activeMediaEl();
    if (!el || el.hidden) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (el.paused) {
        ensureAudioGraph(el);
        applyLiveVolumePreview();
        el.play().catch(() => {});
      } else {
        pauseTrimmerPreview();
      }
    } else if (e.key === 'i' || e.key === 'I') {
      e.preventDefault();
      startSec = Math.max(0, Math.min(el.currentTime || 0, endSec - 0.1));
      syncTimelineUI();
    } else if (e.key === 'o' || e.key === 'O') {
      e.preventDefault();
      endSec = Math.min(media.duration, Math.max(el.currentTime || media.duration, startSec + 0.1));
      syncTimelineUI();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const step = (e.shiftKey ? 5 : 1) * (e.key === 'ArrowRight' ? 1 : -1);
      try {
        el.currentTime = Math.max(0, Math.min(media.duration, (el.currentTime || 0) + step));
      } catch {}
    }
  });

  els.trimFadeIn.addEventListener('change', () => { fadeInSec = Number(els.trimFadeIn.value) || 0; });
  els.trimFadeOut.addEventListener('change', () => { fadeOutSec = Number(els.trimFadeOut.value) || 0; });

  function handleTrimEvent(type, data) {
    const { id } = data || {};
    if (!id) return;
    if (startingJob && !activeJobId) {
      if (!pendingTrimEvents.has(id)) pendingTrimEvents.set(id, []);
      pendingTrimEvents.get(id).push({ type, data });
      return;
    }
    if (id !== activeJobId) return;

    if (type === 'progress') {
      const { percent, speed, phase } = data;
      const isDet = typeof percent === 'number' && Number.isFinite(percent);
      const whole = isDet ? Math.round(percent) : null;
      const spd = speed ? ` · ${speed}` : '';
      const label = phase === 'saving'
        ? 'Saving clip...'
        : (isDet ? `Exporting ${whole}%${spd}` : 'Exporting clip...');
      setTrimButtonState({ working: true, indeterminate: !isDet, progress: isDet ? percent : 0, label });
      setWindowStatus('working', isDet ? `Exporting ${whole}%` : 'Exporting...', 'other', 'trimmer');
      return;
    }

    if (type === 'done') {
      const { name, size, duration } = data;
      activeJobId = null;
      lastSavedId = id;
      els.trimCancel.hidden = true;
      setTrimButtonState({ working: false, label: 'Export again' });
      renderTrimOptions();
      resetCopyButton(els.trimCopyFile);
      els.trimAfter.hidden = false;
      setWindowStatus('saved', 'Clip saved', 'other', 'trimmer');
      setTrimMessage(`Saved ${name} (${formatBytes(size)})`);
      recentItems = [{
        title: name,
        duration: duration || 0,
        meta: volumeDb !== 0 ? `${volumeDb > 0 ? '+' : ''}${volumeDb.toFixed(1)} dB` : formatDuration(duration),
        status: 'Saved',
      }, ...recentItems].slice(0, 3);
      renderRecent();
      return;
    }

    if (type === 'failed') {
      activeJobId = null;
      els.trimCancel.hidden = true;
      setTrimButtonState({ working: false, label: 'Export trimmed clip' });
      renderTrimOptions();
      setWindowStatus('error', 'Trim failed', 'other', 'trimmer');
      setTrimMessage(data.message || 'Trimming failed.', true);
    }
  }

  els.trimStart.addEventListener('click', async () => {
    if (!media || activeJobId || startingJob) return;
    startingJob = true;
    cancelRequested = false;
    pauseTrimmerPreview();
    setTrimMessage('');
    els.trimAfter.hidden = true;
    els.trimCancel.hidden = false;
    setTrimButtonState({ working: true, indeterminate: true, label: 'Exporting clip...' });
    renderTrimOptions();
    setWindowStatus('working', 'Trimming...', 'other', 'trimmer');

    try {
      const id = await api.startTrim({
        filePath: media.path,
        startSec,
        endSec,
        mode: cutMode,
        outputFormat,
        volumeDb,
        mute,
        normalize,
        fadeInSec,
        fadeOutSec,
      });
      startingJob = false;
      if (cancelRequested) {
        cancelRequested = false;
        pendingTrimEvents.delete(id);
        api.cancelTrim(id).catch(() => {});
        return;
      }
      activeJobId = id;
      renderTrimOptions();
      const queued = pendingTrimEvents.get(id) || [];
      pendingTrimEvents.delete(id);
      for (const evt of queued) handleTrimEvent(evt.type, evt.data);
    } catch (err) {
      startingJob = false;
      if (cancelRequested) {
        cancelRequested = false;
        return;
      }
      activeJobId = null;
      els.trimCancel.hidden = true;
      setTrimButtonState({ working: false, label: 'Export trimmed clip' });
      renderTrimOptions();
      setTrimMessage(errorText(err), true);
      setWindowStatus('error', 'Trim failed', 'other', 'trimmer');
    }
  });

  els.trimCancel.addEventListener('click', async () => {
    if (!activeJobId && !startingJob) return;
    const id = activeJobId;
    activeJobId = null;
    if (startingJob) cancelRequested = true;
    if (id) await api.cancelTrim(id).catch(() => {});
    els.trimCancel.hidden = true;
    setTrimButtonState({ working: false, label: 'Export trimmed clip' });
    renderTrimOptions();
    setWindowStatus('ready', 'Cancelled', 'other', 'trimmer');
    setTrimMessage('Export cancelled.');
  });

  els.trimOpenFile.addEventListener('click', () => lastSavedId && api.openFile(lastSavedId));
  els.trimOpenFolder.addEventListener('click', () => lastSavedId && api.openFolder(lastSavedId));
  els.trimCopyFile.addEventListener('click', () => handleCopyFile(els.trimCopyFile, lastSavedId, (msg) => setTrimMessage(msg, true)));

  api.on('trim:progress', (data) => handleTrimEvent('progress', data));
  api.on('trim:done', (data) => handleTrimEvent('done', data));
  api.on('trim:failed', (data) => handleTrimEvent('failed', data));
})();

/* Other Tab — PDF Toolkit (Merge, Split, Rotate/Remove, Images -> PDF) */
(function initPdfToolkit() {
  if (!els.otherPanelPdf) return;

  const OPS = [
    { value: 'merge', label: 'Merge PDFs', dropTitle: 'Drop PDF files here to merge', dropSub: 'Combine multiple PDFs in any order', choose: 'Choose PDF files' },
    { value: 'split', label: 'Split / Extract', dropTitle: 'Drop a PDF to split or extract pages', dropSub: 'Extract specific ranges (e.g. 1-3, 5) or split every N pages', choose: 'Choose a PDF file' },
    { value: 'organize', label: 'Rotate & Remove', dropTitle: 'Drop a PDF to rotate or remove pages', dropSub: 'Rotate selected pages (90°/180°/270°) or remove unwanted pages', choose: 'Choose a PDF file' },
    { value: 'images-to-pdf', label: 'Images → PDF', dropTitle: 'Drop images to pack into a PDF', dropSub: 'Supports PNG, JPG, WEBP, AVIF, BMP, GIF, TIFF in any order', choose: 'Choose images' },
  ];
  const SPLIT_MODES = [
    { value: 'extract', label: 'Extract range' },
    { value: 'every-n', label: 'Split every N pages' },
  ];
  const ROTATE_OPTIONS = [
    { value: '0', label: 'No rotation' },
    { value: '90', label: '90° CW' },
    { value: '180', label: '180°' },
    { value: '270', label: '270° CCW' },
  ];
  const IMG_PAGE_SIZES = [
    { value: 'a4', label: 'A4' },
    { value: 'letter', label: 'Letter' },
    { value: 'fit', label: 'Fit image' },
  ];
  const IMG_MARGINS = [
    { value: 'none', label: 'None' },
    { value: 'small', label: 'Small' },
    { value: 'normal', label: 'Normal' },
  ];

  let op = 'merge';
  let files = []; // { uid, probe }
  let uidSeq = 0;
  let splitMode = 'extract';
  let rotateDeg = '0';
  let imgPageSize = 'a4';
  let imgMargin = 'small';
  let activeJobId = null;
  let startingJob = false;
  let lastSavedId = null;
  let lastSavedCount = 1;
  let selectedExtractPages = new Set(); // 1-based page numbers for Split/Extract
  let lastClickedPage = null;
  let pageRotations = new Map(); // 0-based page index -> delta degrees (90|180|270)
  let removedPages = new Set(); // 1-based page numbers for Organize
  let dragFromIdx = -1;
  const pendingPdfEvents = new Map();

  function pagesToRangeString(setOfOneBased) {
    const sorted = [...setOfOneBased].filter((n) => Number.isInteger(n) && n >= 1).sort((a, b) => a - b);
    if (!sorted.length) return '';
    const parts = [];
    let runStart = sorted[0];
    let runEnd = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === runEnd + 1) {
        runEnd = sorted[i];
      } else {
        parts.push(runStart === runEnd ? `${runStart}` : `${runStart}-${runEnd}`);
        runStart = sorted[i];
        runEnd = sorted[i];
      }
    }
    parts.push(runStart === runEnd ? `${runStart}` : `${runStart}-${runEnd}`);
    return parts.join(', ');
  }

  function parseRangeTextToSet(raw, maxPages) {
    const out = new Set();
    for (const token of String(raw || '').split(/[,;]+/).map((s) => s.trim()).filter(Boolean)) {
      const m = /^(\d+)\s*-\s*(\d+)$/.exec(token);
      if (m) {
        const a = Math.max(1, Math.min(maxPages, Number.parseInt(m[1], 10)));
        const b = Math.max(1, Math.min(maxPages, Number.parseInt(m[2], 10)));
        for (let p = Math.min(a, b); p <= Math.max(a, b); p++) out.add(p);
      } else if (/^\d+$/.test(token)) {
        const p = Number.parseInt(token, 10);
        if (p >= 1 && p <= maxPages) out.add(p);
      }
    }
    return out;
  }

  function resetPageEdits() {
    selectedExtractPages.clear();
    lastClickedPage = null;
    rotateDeg = '0';
    pageRotations.clear();
    removedPages.clear();
    els.pdfSplitRanges.value = '';
    els.pdfRemoveRanges.value = '';
    els.pdfRotateRanges.value = '';
  }

  function renderPageGrid() {
    const doc = files[0]?.probe;
    const showGrid = Boolean(
      doc
      && doc.family === 'pdf'
      && doc.pageCount > 0
      && ((op === 'split' && splitMode === 'extract') || op === 'organize')
    );
    els.pdfPageGridWrap.hidden = !showGrid;
    if (!showGrid) return;

    const total = doc.pageCount;
    const pagesMeta = Array.isArray(doc.pages) && doc.pages.length === total
      ? doc.pages
      : Array.from({ length: total }, (_, i) => ({ index: i, pageNum: i + 1, landscape: false, rotation: 0 }));

    const makeActionBtn = (label, onClick) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inline-btn';
      btn.textContent = label;
      btn.disabled = Boolean(activeJobId || startingJob);
      btn.addEventListener('click', () => {
        if (activeJobId || startingJob) return;
        onClick();
      });
      return btn;
    };

    if (op === 'split') {
      els.pdfPageGridStatus.textContent = selectedExtractPages.size
        ? `${selectedExtractPages.size} of ${total} pages selected (Shift+click for range)`
        : `Click pages to extract (${total} pages · Shift+click for range)`;
      els.pdfPageGridActions.replaceChildren(
        makeActionBtn('All', () => {
          selectedExtractPages = new Set(Array.from({ length: total }, (_, i) => i + 1));
          els.pdfSplitRanges.value = pagesToRangeString(selectedExtractPages);
          renderPageGrid();
        }),
        makeActionBtn('Odd', () => {
          selectedExtractPages = new Set(Array.from({ length: total }, (_, i) => i + 1).filter((n) => n % 2 === 1));
          els.pdfSplitRanges.value = pagesToRangeString(selectedExtractPages);
          renderPageGrid();
        }),
        makeActionBtn('Even', () => {
          selectedExtractPages = new Set(Array.from({ length: total }, (_, i) => i + 1).filter((n) => n % 2 === 0));
          els.pdfSplitRanges.value = pagesToRangeString(selectedExtractPages);
          renderPageGrid();
        }),
        makeActionBtn('Clear', () => {
          selectedExtractPages.clear();
          els.pdfSplitRanges.value = '';
          renderPageGrid();
        }),
      );
    } else {
      const rotCount = pageRotations.size;
      const remCount = removedPages.size;
      els.pdfPageGridStatus.textContent = (rotCount || remCount)
        ? `Click page to rotate +90° · ${rotCount} rotated, ${remCount} removed`
        : 'Click any page to rotate +90°, or × to remove';
      els.pdfPageGridActions.replaceChildren(
        makeActionBtn('Rotate all +90°', () => {
          for (let i = 0; i < total; i++) {
            const next = ((pageRotations.get(i) || 0) + 90) % 360;
            if (next === 0) pageRotations.delete(i);
            else pageRotations.set(i, next);
          }
          rotateDeg = '0';
          renderOptions();
          renderPageGrid();
        }),
        makeActionBtn('Reset edits', () => {
          pageRotations.clear();
          removedPages.clear();
          els.pdfRemoveRanges.value = '';
          renderPageGrid();
        }),
      );
    }

    els.pdfPageGrid.replaceChildren(...pagesMeta.map((pg) => {
      const tile = document.createElement('div');
      tile.className = 'pdf-page-tile';
      tile.setAttribute('role', 'button');
      tile.tabIndex = 0;

      const sheet = document.createElement('span');
      sheet.className = 'pdf-page-sheet';
      if (pg.landscape) sheet.classList.add('is-landscape');

      const num = document.createElement('span');
      num.className = 'pdf-page-num';
      num.textContent = String(pg.pageNum);

      if (op === 'split') {
        const selected = selectedExtractPages.has(pg.pageNum);
        tile.classList.toggle('is-selected', selected);
        tile.setAttribute('aria-pressed', String(selected));
        tile.title = `Page ${pg.pageNum} — click to toggle (Shift+click for range)`;

        const toggleSelect = (shiftKey) => {
          if (activeJobId || startingJob) return;
          if (shiftKey && lastClickedPage != null) {
            const lo = Math.min(lastClickedPage, pg.pageNum);
            const hi = Math.max(lastClickedPage, pg.pageNum);
            for (let p = lo; p <= hi; p++) selectedExtractPages.add(p);
          } else if (selectedExtractPages.has(pg.pageNum)) {
            selectedExtractPages.delete(pg.pageNum);
          } else {
            selectedExtractPages.add(pg.pageNum);
          }
          lastClickedPage = pg.pageNum;
          els.pdfSplitRanges.value = pagesToRangeString(selectedExtractPages);
          renderPageGrid();
        };

        tile.addEventListener('click', (e) => toggleSelect(e.shiftKey));
        tile.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleSelect(e.shiftKey);
          }
        });
        tile.append(sheet, num);
      } else {
        const deltaRot = pageRotations.get(pg.index) || 0;
        const removed = removedPages.has(pg.pageNum);
        tile.classList.toggle('is-rotated', deltaRot !== 0 && !removed);
        tile.classList.toggle('is-removed', removed);
        if (deltaRot) sheet.style.transform = `rotate(${deltaRot}deg)`;
        tile.title = removed
          ? `Page ${pg.pageNum} marked for removal — click × to restore`
          : `Page ${pg.pageNum} — click to rotate +90°`;

        if (deltaRot && !removed) {
          const rotBadge = document.createElement('span');
          rotBadge.className = 'pdf-page-rot-badge';
          rotBadge.textContent = `${deltaRot}°`;
          tile.append(rotBadge);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'pdf-page-del-btn';
        delBtn.disabled = Boolean(activeJobId || startingJob);
        delBtn.title = removed ? `Restore page ${pg.pageNum}` : `Remove page ${pg.pageNum}`;
        delBtn.setAttribute('aria-label', delBtn.title);
        delBtn.innerHTML = '<svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8m0-8-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (activeJobId || startingJob) return;
          if (removedPages.has(pg.pageNum)) removedPages.delete(pg.pageNum);
          else removedPages.add(pg.pageNum);
          els.pdfRemoveRanges.value = pagesToRangeString(removedPages);
          renderPageGrid();
        });

        const rotateOne = () => {
          if (activeJobId || startingJob || removedPages.has(pg.pageNum)) return;
          const next = (deltaRot + 90) % 360;
          if (next === 0) pageRotations.delete(pg.index);
          else pageRotations.set(pg.index, next);
          rotateDeg = '0';
          renderOptions();
          renderPageGrid();
        };

        tile.addEventListener('click', rotateOne);
        tile.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            rotateOne();
          }
        });
        tile.append(delBtn, sheet, num);
      }

      return tile;
    }));
  }

  function setPdfMessage(text, isError = false) {
    if (!els.pdfMessage) return;
    els.pdfMessage.textContent = text;
    els.pdfMessage.classList.toggle('error', isError);
  }

  function setPdfButton({ working = false, indeterminate = false, progress = 0, label = '' }) {
    if (label) els.pdfStartLabel.textContent = label;
    els.pdfStart.disabled = working;
    els.pdfStart.classList.toggle('is-working', working);
    els.pdfStart.classList.toggle('is-indeterminate', working && indeterminate);
    els.pdfStart.style.setProperty(
      '--progress',
      `${working && !indeterminate ? Math.max(0, Math.min(100, progress)) : 0}%`,
    );
    setOtherPipelineProcessing('pdf', working);
  }

  function renderPills(container, name, list, activeVal, onChange) {
    container.replaceChildren(...list.map((entry) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = entry.value;
      input.checked = entry.value === activeVal;
      input.disabled = Boolean(activeJobId || startingJob);
      input.addEventListener('change', () => onChange(entry.value));
      label.append(input, document.createTextNode(entry.label));
      return label;
    }));
  }

  function defaultActionLabel() {
    if (op === 'merge') return `Merge ${files.length} PDFs`;
    if (op === 'split') return splitMode === 'extract' ? 'Extract pages' : 'Split PDF';
    if (op === 'organize') return 'Save edited PDF';
    return `Create PDF (${files.length} ${files.length === 1 ? 'image' : 'images'})`;
  }

  function renderOpsBar() {
    els.pdfOpsBar.replaceChildren(...OPS.map((item) => {
      const label = document.createElement('label');
      label.className = 'pdf-op-pill';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'pdf-op';
      input.value = item.value;
      input.checked = item.value === op;
      input.disabled = Boolean(activeJobId || startingJob);
      input.addEventListener('change', () => {
        if (activeJobId || startingJob || item.value === op) return;
        const wasImages = op === 'images-to-pdf';
        const nowImages = item.value === 'images-to-pdf';
        op = item.value;
        lastSavedId = null;
        els.pdfAfter.hidden = true;
        setPdfMessage('');
        // Keep PDF if switching between PDF ops (truncate to 1 for single-PDF ops), clear if switching PDF <-> Images
        if (wasImages !== nowImages) {
          files = [];
        } else if ((op === 'split' || op === 'organize') && files.length > 1) {
          files = [files[0]];
        }
        resetPageEdits();
        renderWorkspace();
      });
      label.append(input, document.createTextNode(item.label));
      return label;
    }));
  }

  function renderOptions() {
    els.pdfOptSplit.hidden = op !== 'split';
    els.pdfOptOrganize.hidden = op !== 'organize';
    els.pdfOptImages.hidden = op !== 'images-to-pdf';

    renderPills(els.pdfSplitMode, 'pdf-split-mode', SPLIT_MODES, splitMode, (val) => {
      splitMode = val;
      els.pdfSplitRangeGroup.hidden = splitMode !== 'extract';
      els.pdfSplitEveryGroup.hidden = splitMode !== 'every-n';
      renderPageGrid();
      if (!activeJobId) els.pdfStartLabel.textContent = defaultActionLabel();
    });
    els.pdfSplitRangeGroup.hidden = splitMode !== 'extract';
    els.pdfSplitEveryGroup.hidden = splitMode !== 'every-n';

    renderPills(els.pdfRotateDeg, 'pdf-rot-deg', ROTATE_OPTIONS, rotateDeg, (val) => {
      rotateDeg = val;
      if (rotateDeg !== '0') pageRotations.clear();
      els.pdfRotateRangesGroup.hidden = rotateDeg === '0';
      renderPageGrid();
    });
    els.pdfRotateRangesGroup.hidden = rotateDeg === '0';

    renderPills(els.pdfImgPagesize, 'pdf-img-size', IMG_PAGE_SIZES, imgPageSize, (val) => { imgPageSize = val; });
    renderPills(els.pdfImgMargin, 'pdf-img-margin', IMG_MARGINS, imgMargin, (val) => { imgMargin = val; });

    const disabled = Boolean(activeJobId || startingJob);
    els.pdfSplitRanges.disabled = disabled;
    els.pdfSplitEvery.disabled = disabled;
    els.pdfRotateRanges.disabled = disabled;
    els.pdfRemoveRanges.disabled = disabled;
    els.pdfOutputName.disabled = disabled;
    els.pdfNameRow.hidden = op === 'split';
    els.pdfAdd.disabled = disabled;
    els.pdfClear.disabled = disabled;
    els.pdfSort.disabled = disabled;
    els.pdfReverse.disabled = disabled;
    els.pdfDropStrip.disabled = disabled;
  }

  function renderList() {
    const canReorder = op === 'merge' || op === 'images-to-pdf';
    const busy = Boolean(activeJobId || startingJob);
    els.pdfList.replaceChildren(...files.map((item, idx) => {
      const li = document.createElement('li');
      li.className = 'batch-item compress-item';
      if (canReorder && files.length > 1) {
        li.classList.add('pdf-drag-item');
        li.draggable = !busy;
        li.addEventListener('dragstart', (e) => {
          if (activeJobId || startingJob) { e.preventDefault(); return; }
          dragFromIdx = idx;
          li.classList.add('is-dragging');
          if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        });
        li.addEventListener('dragend', () => {
          dragFromIdx = -1;
          li.classList.remove('is-dragging');
          els.pdfCard.classList.remove('is-dragover');
          els.pdfDropzone.classList.remove('is-dragover');
          for (const el of els.pdfList.querySelectorAll('.is-drop-target')) el.classList.remove('is-drop-target');
        });
        li.addEventListener('dragover', (e) => {
          if (dragFromIdx === -1 || dragFromIdx === idx) return;
          e.preventDefault();
          e.stopPropagation();
          li.classList.add('is-drop-target');
        });
        li.addEventListener('dragleave', () => li.classList.remove('is-drop-target'));
        li.addEventListener('drop', (e) => {
          if (dragFromIdx === -1 || dragFromIdx === idx) return;
          e.preventDefault();
          e.stopPropagation();
          const [moved] = files.splice(dragFromIdx, 1);
          files.splice(idx, 0, moved);
          dragFromIdx = -1;
          els.pdfCard.classList.remove('is-dragover');
          renderList();
        });
      }

      const main = document.createElement('div');
      main.className = 'compress-item-main';

      if (canReorder && files.length > 1) {
        const grip = document.createElement('span');
        grip.className = 'pdf-drag-grip';
        grip.setAttribute('aria-hidden', 'true');
        grip.innerHTML = '<svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor"><circle cx="3.5" cy="3" r="1.2"/><circle cx="8.5" cy="3" r="1.2"/><circle cx="3.5" cy="7" r="1.2"/><circle cx="8.5" cy="7" r="1.2"/><circle cx="3.5" cy="11" r="1.2"/><circle cx="8.5" cy="11" r="1.2"/></svg>';
        main.append(grip);
      }

      const badge = document.createElement('div');
      badge.className = 'batch-badge';
      if (item.probe.family === 'image') badge.dataset.family = 'image';
      else badge.dataset.family = 'document';

      if (item.probe.previewUrl) {
        badge.classList.add('has-thumb');
        const img = document.createElement('img');
        img.src = item.probe.previewUrl;
        img.alt = '';
        img.className = 'file-thumb';
        badge.append(img);
      } else {
        badge.textContent = item.probe.ext || 'PDF';
      }

      const meta = document.createElement('div');
      meta.className = 'compress-item-meta';
      const nameEl = document.createElement('div');
      nameEl.className = 'compress-item-name';
      nameEl.textContent = item.probe.name;
      nameEl.title = item.probe.path;

      const subEl = document.createElement('div');
      subEl.className = 'compress-item-sub';
      if (item.probe.family === 'pdf') {
        const pg = `${item.probe.pageCount} ${item.probe.pageCount === 1 ? 'page' : 'pages'}`;
        subEl.textContent = [pg, item.probe.pageSizeLabel, formatBytes(item.probe.size)].filter(Boolean).join(' · ');
      } else {
        const dims = item.probe.width && item.probe.height ? `${item.probe.width}×${item.probe.height}` : '';
        subEl.textContent = [dims, item.probe.ext, formatBytes(item.probe.size)].filter(Boolean).join(' · ');
      }
      meta.append(nameEl, subEl);

      const right = document.createElement('div');
      right.className = 'compress-item-right';

      if (canReorder && files.length > 1) {
        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'icon-action-btn';
        upBtn.title = 'Move up';
        upBtn.setAttribute('aria-label', 'Move item up');
        upBtn.disabled = busy || idx === 0;
        upBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 9.5 8 6l3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        upBtn.addEventListener('click', () => {
          if (idx === 0 || activeJobId || startingJob) return;
          [files[idx - 1], files[idx]] = [files[idx], files[idx - 1]];
          renderList();
        });

        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'icon-action-btn';
        downBtn.title = 'Move down';
        downBtn.setAttribute('aria-label', 'Move item down');
        downBtn.disabled = busy || idx === files.length - 1;
        downBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 6.5 8 10l3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        downBtn.addEventListener('click', () => {
          if (idx >= files.length - 1 || activeJobId || startingJob) return;
          [files[idx + 1], files[idx]] = [files[idx], files[idx + 1]];
          renderList();
        });

        right.append(upBtn, downBtn);
      }

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'icon-action-btn remove-action-btn';
      removeBtn.title = 'Remove';
      removeBtn.setAttribute('aria-label', 'Remove item');
      removeBtn.disabled = busy;
      removeBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 4.5l7 7m0-7-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
      removeBtn.addEventListener('click', () => {
        if (activeJobId || startingJob) return;
        files = files.filter((f) => f.uid !== item.uid);
        renderWorkspace();
      });

      right.append(removeBtn);
      main.append(badge, meta, right);
      li.append(main);
      return li;
    }));
  }

  function renderWorkspace() {
    const spec = OPS.find((o) => o.value === op) || OPS[0];
    els.pdfDropTitle.textContent = spec.dropTitle;
    els.pdfDropSub.textContent = spec.dropSub;
    els.pdfChooseLabel.textContent = spec.choose;
    renderOpsBar();

    if (!files.length) {
      otherHasResult.pdf = false;
      setOtherPipelineInput('pdf', '');
      syncOtherBodyState();
      els.pdfDropzone.hidden = false;
      els.pdfCard.hidden = true;
      els.pdfList.replaceChildren();
      setWindowStatus('idle', 'other', 'other', 'pdf');
      return;
    }

    otherHasResult.pdf = true;
    const pdfInputLabel = op === 'images-to-pdf'
      ? `${files.length} image${files.length === 1 ? '' : 's'}`
      : (files.length === 1 ? `PDF · ${files[0].probe.pageCount || 1}p` : `${files.length} PDFs`);
    setOtherPipelineInput('pdf', pdfInputLabel);
    syncOtherBodyState();
    els.pdfDropzone.hidden = true;
    els.pdfCard.hidden = false;

    const multi = op === 'merge' || op === 'images-to-pdf';
    els.pdfCardKicker.textContent = `PDF Toolkit · ${spec.label}`;
    els.pdfAdd.textContent = multi ? '+ Add files' : 'Change PDF';
    els.pdfSort.hidden = !(multi && files.length >= 2);
    els.pdfReverse.hidden = !(multi && files.length >= 2);
    els.pdfDropStrip.hidden = !multi;

    if (op === 'images-to-pdf') {
      const totalBytes = files.reduce((s, f) => s + (f.probe.size || 0), 0);
      els.pdfCardTitle.textContent = `${files.length} ${files.length === 1 ? 'image' : 'images'} ready`;
      els.pdfCardSummary.textContent = `Total: ${formatBytes(totalBytes)} · Drag rows to reorder pages`;
    } else {
      const totalPages = files.reduce((s, f) => s + (f.probe.pageCount || 0), 0);
      const totalBytes = files.reduce((s, f) => s + (f.probe.size || 0), 0);
      els.pdfCardTitle.textContent = multi
        ? `${files.length} ${files.length === 1 ? 'PDF' : 'PDFs'} · ${totalPages} pages`
        : `${files[0].probe.name}`;
      els.pdfCardSummary.textContent = multi
        ? `Combined total: ${totalPages} pages · ${formatBytes(totalBytes)} · Drag rows to reorder`
        : `${totalPages} ${totalPages === 1 ? 'page' : 'pages'} · ${formatBytes(totalBytes)}`;
      if (op === 'split' && !els.pdfSplitRanges.value && totalPages > 0) {
        els.pdfSplitRanges.placeholder = `e.g. 1-${Math.min(3, totalPages)}${totalPages > 4 ? `, ${totalPages}` : ''}`;
      }
    }

    renderList();
    renderPageGrid();
    renderOptions();
    if (!activeJobId && !startingJob) {
      setPdfButton({ working: false, label: defaultActionLabel() });
      els.pdfStart.disabled = op === 'merge' && files.length < 2;
      setWindowStatus('ready', 'PDF ready', 'other', 'pdf');
    }
  }

  function addProbed(res) {
    if (!res) return;
    const multi = op === 'merge' || op === 'images-to-pdf';
    const incoming = res.items || [];
    if (incoming.length) {
      if (!multi) {
        files = [{ uid: ++uidSeq, probe: incoming[0] }];
        resetPageEdits();
      } else {
        for (const probe of incoming) {
          files.push({ uid: ++uidSeq, probe });
        }
      }
      lastSavedId = null;
      els.pdfAfter.hidden = true;
    }

    const skipped = res.skipped || [];
    if (!incoming.length && skipped.length) {
      setPdfMessage(skipped[0].reason || 'Unsupported file.', true);
    } else if (skipped.length) {
      setPdfMessage(`Added ${incoming.length} file(s); ${skipped.length} unsupported skipped.`);
    } else if (incoming.length) {
      setPdfMessage('');
    }
    renderWorkspace();
  }

  async function chooseFiles() {
    if (activeJobId || startingJob) return;
    setPdfMessage('');
    try {
      const res = await api.choosePdfFiles({ mode: op });
      if (res) addProbed(res);
    } catch (err) {
      setPdfMessage(errorText(err), true);
    }
  }

  async function dropPaths(paths) {
    if (activeJobId || startingJob || !paths.length) return;
    setPdfMessage('Reading files...');
    try {
      const res = await api.probePdfFiles({ filePaths: paths, mode: op });
      addProbed(res);
    } catch (err) {
      setPdfMessage(errorText(err), true);
    }
  }

  function wireDrop(el) {
    if (!el) return;
    let depth = 0;
    el.addEventListener('dragenter', (e) => {
      if (dragFromIdx !== -1) return;
      e.preventDefault();
      if (activeJobId || startingJob) return;
      depth += 1;
      el.classList.add('is-dragover');
    });
    el.addEventListener('dragover', (e) => {
      if (dragFromIdx !== -1) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = (activeJobId || startingJob) ? 'none' : 'copy';
    });
    el.addEventListener('dragleave', () => {
      if (dragFromIdx !== -1) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) el.classList.remove('is-dragover');
    });
    el.addEventListener('drop', (e) => {
      depth = 0;
      el.classList.remove('is-dragover');
      if (dragFromIdx !== -1) return;
      e.preventDefault();
      if (activeJobId || startingJob) return;
      const paths = [...(e.dataTransfer?.files || [])].map((f) => api.getPathForFile(f)).filter(Boolean);
      if (paths.length) dropPaths(paths);
    });
  }

  wireDrop(els.pdfDropzone);
  wireDrop(els.pdfCard);

  els.pdfChoose.addEventListener('click', chooseFiles);
  els.pdfAdd.addEventListener('click', chooseFiles);
  els.pdfDropStrip.addEventListener('click', chooseFiles);
  els.pdfSort.addEventListener('click', () => {
    if (activeJobId || startingJob || files.length < 2) return;
    files.sort((a, b) => a.probe.name.localeCompare(b.probe.name, undefined, { numeric: true, sensitivity: 'base' }));
    renderList();
  });
  els.pdfReverse.addEventListener('click', () => {
    if (activeJobId || startingJob || files.length < 2) return;
    files.reverse();
    renderList();
  });
  els.pdfSplitRanges.addEventListener('input', () => {
    const total = files[0]?.probe?.pageCount || 0;
    if (!total) return;
    selectedExtractPages = parseRangeTextToSet(els.pdfSplitRanges.value, total);
    renderPageGrid();
  });
  els.pdfRemoveRanges.addEventListener('input', () => {
    const total = files[0]?.probe?.pageCount || 0;
    if (!total) return;
    removedPages = parseRangeTextToSet(els.pdfRemoveRanges.value, total);
    renderPageGrid();
  });
  els.pdfClear.addEventListener('click', () => {
    if (activeJobId || startingJob) return;
    files = [];
    lastSavedId = null;
    resetPageEdits();
    els.pdfOutputName.value = '';
    els.pdfAfter.hidden = true;
    setPdfMessage('');
    renderWorkspace();
  });

  function handlePdfEvent(type, data) {
    const { id } = data || {};
    if (!id) return;
    if (startingJob && !activeJobId) {
      if (!pendingPdfEvents.has(id)) pendingPdfEvents.set(id, []);
      pendingPdfEvents.get(id).push({ type, data });
      return;
    }
    if (id !== activeJobId) return;

    if (type === 'progress') {
      const { percent, phase } = data;
      const isDet = typeof percent === 'number' && Number.isFinite(percent);
      const whole = isDet ? Math.round(percent) : null;
      const label = phase === 'saving'
        ? 'Saving PDF...'
        : (isDet ? `Processing PDF ${whole}%` : 'Processing PDF...');
      setPdfButton({ working: true, indeterminate: !isDet, progress: isDet ? percent : 0, label });
      setWindowStatus('working', label, 'other', 'pdf');
      return;
    }

    if (type === 'done') {
      const { name, size, count, pageCount } = data;
      activeJobId = null;
      lastSavedId = id;
      lastSavedCount = count || 1;
      setPdfButton({ working: false, label: defaultActionLabel() });
      renderOptions();
      renderOpsBar();
      renderList();
      renderPageGrid();
      els.pdfOpenFile.hidden = lastSavedCount > 1;
      els.pdfCopyFile.dataset.defaultLabel = lastSavedCount > 1 ? `Copy ${lastSavedCount} PDFs` : 'Copy file';
      resetCopyButton(els.pdfCopyFile);
      els.pdfAfter.hidden = false;
      setWindowStatus('saved', 'PDF saved', 'other', 'pdf');
      setPdfMessage(`Saved ${name} (${pageCount} ${pageCount === 1 ? 'page' : 'pages'} · ${formatBytes(size)})`);
      recentItems = [{
        title: name,
        duration: 0,
        meta: `${pageCount}p PDF`,
        status: 'Saved',
      }, ...recentItems].slice(0, 3);
      renderRecent();
      return;
    }

    if (type === 'failed') {
      activeJobId = null;
      setPdfButton({ working: false, label: defaultActionLabel() });
      renderOptions();
      renderOpsBar();
      renderList();
      renderPageGrid();
      setWindowStatus('error', 'PDF failed', 'other', 'pdf');
      setPdfMessage(data.message || 'PDF processing failed.', true);
    }
  }

  els.pdfStart.addEventListener('click', async () => {
    if (activeJobId || startingJob || !files.length) return;
    if (op === 'merge' && files.length < 2) {
      setPdfMessage('Add at least 2 PDF files to merge.', true);
      return;
    }

    startingJob = true;
    setPdfMessage('');
    els.pdfAfter.hidden = true;
    setPdfButton({ working: true, indeterminate: true, label: 'Working...' });
    renderOptions();
    renderOpsBar();
    renderList();
    renderPageGrid();
    setWindowStatus('working', 'Processing PDF...', 'other', 'pdf');

    try {
      const perPageRotObj = pageRotations.size > 0 ? Object.fromEntries(pageRotations.entries()) : null;
      const id = await api.runPdfTool({
        op,
        filePaths: files.map((f) => f.probe.path),
        filePath: files[0]?.probe.path || '',
        splitMode,
        ranges: els.pdfSplitRanges.value,
        pagesPerFile: Number(els.pdfSplitEvery.value) || 1,
        rotateDeg: perPageRotObj ? 0 : (Number(rotateDeg) || 0),
        rotateRanges: els.pdfRotateRanges.value,
        removeRanges: els.pdfRemoveRanges.value,
        pageRotations: perPageRotObj,
        pageSize: imgPageSize,
        margin: imgMargin,
        outputName: els.pdfOutputName.value.trim(),
      });
      activeJobId = id;
      startingJob = false;
      renderOptions();
      renderOpsBar();
      renderList();
      renderPageGrid();
      const queued = pendingPdfEvents.get(id) || [];
      pendingPdfEvents.delete(id);
      for (const evt of queued) handlePdfEvent(evt.type, evt.data);
    } catch (err) {
      startingJob = false;
      activeJobId = null;
      setPdfButton({ working: false, label: defaultActionLabel() });
      renderOptions();
      renderOpsBar();
      renderList();
      renderPageGrid();
      setPdfMessage(errorText(err), true);
      setWindowStatus('error', 'PDF failed', 'other', 'pdf');
    }
  });

  els.pdfOpenFile.addEventListener('click', () => lastSavedId && api.openFile(lastSavedId));
  els.pdfOpenFolder.addEventListener('click', () => lastSavedId && api.openFolder(lastSavedId));
  els.pdfCopyFile.addEventListener('click', () => handleCopyFile(els.pdfCopyFile, lastSavedId, (msg) => setPdfMessage(msg, true)));

  api.on('pdf:progress', (data) => handlePdfEvent('progress', data));
  api.on('pdf:done', (data) => handlePdfEvent('done', data));
  api.on('pdf:failed', (data) => handlePdfEvent('failed', data));

  renderWorkspace();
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

  let rafId = null;

  function shouldAnimate() {
    return !reducedMotion.matches && document.visibilityState !== 'hidden';
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function loop(now) {
    rafId = null;
    if (!shouldAnimate()) return;
    if (now - lastDraw >= 50) {
      lastDraw = now;
      draw(now);
    }
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (!shouldAnimate()) return;
    if (rafId === null) {
      rafId = requestAnimationFrame(loop);
    }
  }

  resize();
  draw(0);
  window.addEventListener('resize', () => {
    resize();
    if (!shouldAnimate()) draw(0);
  });
  document.addEventListener('visibilitychange', () => {
    if (shouldAnimate()) startLoop();
    else stopLoop();
  });
  reducedMotion.addEventListener('change', () => {
    if (shouldAnimate()) startLoop();
    else {
      stopLoop();
      draw(0);
    }
  });
  startLoop();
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
  const portFractions = nodes.map((_, i) =>
    nodes.length <= 1 ? 0.5 : 0.14 + (0.72 * i) / (nodes.length - 1)
  );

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

  /* Synchronized WAAPI pulse + receive-breathing engine across all platform nodes */
  const order = nodes.length === 7
    ? [0, 3, 1, 5, 2, 6, 4] // YouTube -> Pinterest -> X -> Instagram -> Threads -> Facebook -> TikTok
    : nodes.map((_, i) => i);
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

/* Animated SVG Pipeline Diagram for Other Tab (Your files -> Mainframe Toolkit -> Compressor / Trimmer / PDF) */
(function initOtherPipeline() {
  const stage = els.otherPipelineStage;
  const svg = els.otherPipelineWires;
  if (!stage || !svg) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const outNodes = [...stage.querySelectorAll('[data-other-tool]')];
  const hubBadge = els.otherPipelineHub?.querySelector('.hub-badge');
  const portFractions = [0.24, 0.50, 0.76];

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

  els.otherWireTracks.append(inTrack, inArrow);
  els.otherWireBeams.append(inGlow, inBeam);
  els.otherWirePorts.append(inPort);

  const outWires = outNodes.map((node, i) => {
    const tool = node.dataset.otherTool;
    const track = makeSvg('path', { class: 'wire-track out-fan-track', 'data-other-wire': tool, pathLength: 100 });
    const glow = makeSvg('path', { class: 'wire-glow in-beam', 'data-other-wire': tool, pathLength: 100 });
    const beam = makeSvg('path', { class: 'wire-beam in-beam', 'data-other-wire': tool, pathLength: 100 });
    const hubPort = makeSvg('circle', { class: 'wire-port', r: 1.8 });
    const dstPort = makeSvg('circle', { class: 'wire-port', r: 2 });

    els.otherWireTracks.append(track);
    els.otherWireBeams.append(glow, beam);
    els.otherWirePorts.append(hubPort, dstPort);
    return { tool, node, track, glow, beam, hubPort, dstPort, frac: portFractions[i] ?? 0.5 };
  });

  const blurFilter = svg.querySelector('#other-beam-blur');

  function layout() {
    if (els.otherPipeline.hidden) return;
    const sRect = stage.getBoundingClientRect();
    if (!sRect.width || !sRect.height) return;
    const iRect = els.otherPipelineInput.getBoundingClientRect();
    const hRect = els.otherPipelineHub.getBoundingClientRect();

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

  refreshOtherPipeline = () => {
    syncOtherPipelineState();
    layout();
    if (!reducedMotion.matches) scheduleNext();
  };

  let loopTimer = null;

  function runAnim(el, keyframes, options) {
    if (!el || reducedMotion.matches || els.otherPipeline.hidden) return null;
    return el.animate(keyframes, options);
  }

  function after(ms, fn) {
    setTimeout(() => {
      if (!reducedMotion.matches && !els.otherPipeline.hidden && document.visibilityState !== 'hidden') fn();
    }, ms);
  }

  function breatheHub() {
    runAnim(els.otherPipelineHub, [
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

    runAnim(els.otherHubGlow, [
      { transform: 'scale(0.95)', opacity: 0.62 },
      { transform: 'scale(1.2)', opacity: 1, offset: 0.4 },
      { transform: 'scale(0.95)', opacity: 0.62 },
    ], { duration: 1600, easing: 'ease-in-out' });

    runAnim(els.otherHubWave, [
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
    const wire = outWires.find((w) => w.tool === activeOtherTool) || outWires[0];
    if (!wire) return;
    const processing = els.otherPipeline.classList.contains('is-processing');
    const dur = processing ? 1150 : 1700;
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
    if (reducedMotion.matches || els.otherPipeline.hidden || document.visibilityState === 'hidden') return;
    const processing = els.otherPipeline.classList.contains('is-processing');
    const inDur = processing ? 850 : 1180;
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
    if (reducedMotion.matches || els.otherPipeline.hidden) return;
    const gap = els.otherPipeline.classList.contains('is-processing') ? 1900 : 3400;
    loopTimer = setTimeout(() => {
      launchWave();
      scheduleNext();
    }, gap);
  }

  els.otherPipelineInput?.addEventListener('click', () => {
    if (activeOtherTool === 'trimmer') els.trimChoose?.click();
    else if (activeOtherTool === 'pdf') els.pdfChoose?.click();
    else els.compressChoose?.click();
  });

  for (const node of outNodes) {
    node.addEventListener('click', () => {
      const tool = node.dataset.otherTool;
      if (tool && selectOtherToolFromPipeline) {
        selectOtherToolFromPipeline(tool);
        launchWave();
      }
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !els.otherPipeline.hidden && !reducedMotion.matches) {
      scheduleNext();
    } else {
      clearTimeout(loopTimer);
    }
  });

  const ro = new ResizeObserver(layout);
  ro.observe(stage);
  document.fonts?.ready?.then(layout);
  syncOtherPipelineState();
})();

/* Animated WebGL2 liquid-metal chrome shader filling the bottom Mainframe logo */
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

      // Upward-bouncing cobalt reflection from the rising bottom glow beneath Mainframe logo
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

      // Smooth transparent gradient fade from the bottom up through the lower legs of the arch
      float glyphY = clamp((vUv.y - uGlyphY.x) / max(uGlyphY.y - uGlyphY.x, 0.001), 0.0, 1.0);
      float bottomFade = pow(smoothstep(0.08, 0.56, glyphY), 1.3);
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
  const MAINFRAME_LOGO_PATH = new Path2D('M2.5 21.5V12a9.5 9.5 0 0 1 19 0v9.5h-6V12a3.5 3.5 0 0 0-7 0v9.5z');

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

    const drawSize = Math.min(rect.width, rect.height);
    const scale = drawSize / 19;
    const offsetX = CANVAS_PAD + (rect.width - drawSize) * 0.5;
    const offsetY = CANVAS_PAD + (rect.height - drawSize) * 0.5;

    sharpCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sharpCtx.clearRect(0, 0, totalW, totalH);
    sharpCtx.save();
    sharpCtx.translate(offsetX - 2.5 * scale, offsetY - 2.5 * scale);
    sharpCtx.scale(scale, scale);
    sharpCtx.fillStyle = '#ffffff';
    sharpCtx.fill(MAINFRAME_LOGO_PATH);
    sharpCtx.restore();

    glyphTopUv = 1 - offsetY / totalH;
    glyphBottomUv = 1 - (offsetY + drawSize) / totalH;

    const blurPx = Math.max(4, Math.min(13, drawSize * 0.068)) * dpr;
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
