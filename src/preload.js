const { contextBridge, ipcRenderer, webUtils } = require('electron');

const EVENTS = [
  'job:progress',
  'job:done',
  'job:failed',
  'convert:progress',
  'convert:done',
  'convert:failed',
];

contextBridge.exposeInMainWorld('mainframe', {
  readClipboard: () => ipcRenderer.invoke('clipboard:read'),
  getDownloadDir: () => ipcRenderer.invoke('settings:get-dir'),
  chooseDownloadDir: () => ipcRenderer.invoke('settings:choose-dir'),
  openDownloadDir: () => ipcRenderer.invoke('settings:open-dir'),
  resolve: (url) => ipcRenderer.invoke('resolve', url),
  start: (opts) => ipcRenderer.invoke('job:start', opts),
  cancel: (id) => ipcRenderer.invoke('job:cancel', id),
  openFile: (id) => ipcRenderer.invoke('job:open-file', id),
  openFolder: (id) => ipcRenderer.invoke('job:open-folder', id),
  copyFile: (id) => ipcRenderer.invoke('job:copy-file', id),
  getPathForFile: (file) => webUtils.getPathForFile(file),
  chooseConvertFile: () => ipcRenderer.invoke('convert:choose-file'),
  chooseConvertFiles: () => ipcRenderer.invoke('convert:choose-files'),
  probeFile: (filePath) => ipcRenderer.invoke('convert:probe', filePath),
  probeFiles: (filePaths) => ipcRenderer.invoke('convert:probe-many', filePaths),
  startConvert: (opts) => ipcRenderer.invoke('convert:start', opts),
  cancelConvert: (id) => ipcRenderer.invoke('convert:cancel', id),
  on(event, callback) {
    if (!EVENTS.includes(event)) throw new Error(`Unknown event: ${event}`);
    ipcRenderer.on(event, (_e, data) => callback(data));
  },
});
