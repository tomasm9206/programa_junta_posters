const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  exportar: job => ipcRenderer.invoke('exportar', job),
  guardarTrabalho: (dados, nome) => ipcRenderer.invoke('trabalho:guardar', dados, nome),
  abrirTrabalho: () => ipcRenderer.invoke('trabalho:abrir'),
  guardarFicheiro: (tipo, nome, dados) => ipcRenderer.invoke('ficheiro:guardar', tipo, nome, dados),
  abrirFicheiro: tipo => ipcRenderer.invoke('ficheiro:abrir', tipo),
  acordado: ligar => ipcRenderer.send('montra:acordado', !!ligar),
  versao: () => ipcRenderer.invoke('app:versao'),
  impressoras: () => ipcRenderer.invoke('impressoras'),
  instalarAtualizacao: () => ipcRenderer.send('app:instalar-atualizacao'),
  onAtualizacao: cb => ipcRenderer.on('atualizacao', (_e, info) => cb(info)),
});
