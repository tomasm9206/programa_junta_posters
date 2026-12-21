const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('renderApi', {
  getJob: () => ipcRenderer.invoke('render:get-job'),
  ready: () => ipcRenderer.send('render:ready'),
});
