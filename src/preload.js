const { contextBridge, ipcRenderer } = require('electron');

const EVENTS = ['job:progress', 'job:done', 'job:failed'];

contextBridge.exposeInMainWorld('mainframe', {
  readClipboard: () => ipcRenderer.invoke('clipboard:read'),
  getDownloadDir: () => ipcRenderer.invoke('settings:get-dir'),
  chooseDownloadDir: () => ipcRenderer.invoke('settings:choose-dir'),
  resolve: (url) => ipcRenderer.invoke('resolve', url),
  start: (opts) => ipcRenderer.invoke('job:start', opts),
  cancel: (id) => ipcRenderer.invoke('job:cancel', id),
  openFile: (id) => ipcRenderer.invoke('job:open-file', id),
  openFolder: (id) => ipcRenderer.invoke('job:open-folder', id),
  on(event, callback) {
    if (!EVENTS.includes(event)) throw new Error(`Unknown event: ${event}`);
    ipcRenderer.on(event, (_e, data) => callback(data));
  },
});
