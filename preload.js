const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  exportar: job => ipcRenderer.invoke('exportar', job),
  guardarTrabalho: (dados, nome) => ipcRenderer.invoke('trabalho:guardar', dados, nome),
  abrirTrabalho: () => ipcRenderer.invoke('trabalho:abrir'),
});
