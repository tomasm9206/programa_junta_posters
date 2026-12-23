const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  exportar: job => ipcRenderer.invoke('exportar', job),
  guardarTrabalho: (dados, nome) => ipcRenderer.invoke('trabalho:guardar', dados, nome),
  abrirTrabalho: () => ipcRenderer.invoke('trabalho:abrir'),
  versao: () => ipcRenderer.invoke('app:versao'),
  instalarAtualizacao: () => ipcRenderer.send('app:instalar-atualizacao'),
  onAtualizacao: cb => ipcRenderer.on('atualizacao', (_e, info) => cb(info)),
});
