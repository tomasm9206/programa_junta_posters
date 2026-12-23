/* Postais Cervães — processo principal (Electron) */
const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, Menu, powerSaveBlocker } = require('electron');
const path = require('path');
const fs = require('fs');

// calendário, datas e corretor em português de Portugal
app.commandLine.appendSwitch('lang', 'pt-PT');

let autoUpdater = null;
try { ({ autoUpdater } = require('electron-updater')); } catch (e) { /* sem atualizações */ }

let janela;
const jobs = new Map(); // webContents.id -> { job, resolve }

function criarJanela() {
  janela = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 680,
    title: 'Postais Cervães — Junta de Freguesia de Cervães',
    icon: path.join(__dirname, 'src', 'assets', 'icon-64.png'),
    backgroundColor: '#eef0f4',
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false },
  });
  janela.removeMenu();
  janela.once('ready-to-show', () => { janela.maximize(); janela.show(); });
  janela.loadFile(path.join(__dirname, 'src', 'index.html'));
  // links externos abrem no navegador
  janela.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  // corretor ortográfico em português
  try { janela.webContents.session.setSpellCheckerLanguages(['pt-PT']); } catch (e) { /* Windows usa o corretor do sistema */ }
  janela.webContents.on('context-menu', (_e, p) => menuContexto(p));
}

/* Menu do botão direito do rato, em português, com sugestões do corretor */
function menuContexto(p) {
  const itens = [];
  if (p.misspelledWord) {
    (p.dictionarySuggestions || []).slice(0, 6).forEach(sug =>
      itens.push({ label: sug, click: () => janela.webContents.replaceMisspelling(sug) }));
    if (!itens.length) itens.push({ label: '(sem sugestões)', enabled: false });
    itens.push({ label: 'Adicionar ao dicionário', click: () => janela.webContents.session.addWordToSpellCheckerDictionary(p.misspelledWord) });
    itens.push({ type: 'separator' });
  }
  const ef = p.editFlags || {};
  if (p.isEditable) {
    itens.push({ label: 'Desfazer', role: 'undo', enabled: ef.canUndo });
    itens.push({ type: 'separator' });
    itens.push({ label: 'Cortar', role: 'cut', enabled: ef.canCut });
    itens.push({ label: 'Copiar', role: 'copy', enabled: ef.canCopy });
    itens.push({ label: 'Colar', role: 'paste', enabled: ef.canPaste });
    itens.push({ type: 'separator' });
    itens.push({ label: 'Selecionar tudo', role: 'selectAll' });
  } else if (p.selectionText) {
    itens.push({ label: 'Copiar', role: 'copy' });
  }
  if (itens.length) Menu.buildFromTemplate(itens).popup({ window: janela });
}

ipcMain.handle('impressoras', async () => {
  try {
    const lista = await janela.webContents.getPrintersAsync();
    return lista.map(p => ({ nome: p.name, mostrar: p.displayName || p.name }));
  } catch (e) { return []; }
});

/* Cria uma janela invisível que desenha o cartaz no tamanho real */
async function janelaRender(job) {
  const mm2px = mm => Math.round(mm / 25.4 * 96);
  let width, height;
  if (job.modo === 'png') {
    const longo = job.longo || 2400; // píxeis no lado maior: ótimo para redes sociais e impressão em casa
    const r = job.formato.w / job.formato.h;
    width = r >= 1 ? longo : Math.round(longo * r);
    height = r >= 1 ? Math.round(longo / r) : longo;
  } else {
    const pagina = job.folha && job.formato.folha ? job.formato.folha : job.formato;
    width = mm2px(pagina.w); height = mm2px(pagina.h);
  }
  const win = new BrowserWindow({
    show: false, width, height, useContentSize: true, enableLargerThanScreen: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload-render.js'), contextIsolation: true,
      offscreen: job.modo === 'png', backgroundThrottling: false,
    },
  });
  if (job.modo === 'png') win.setContentSize(width, height);
  const pronto = new Promise((resolve, reject) => {
    jobs.set(win.webContents.id, { job, resolve });
    setTimeout(() => reject(new Error('o desenho demorou demasiado')), 30000);
  });
  await win.loadFile(path.join(__dirname, 'src', 'render.html'));
  await pronto;
  return { win, width, height };
}

/* Copia uma imagem para a área de transferência (API nova e antiga do Electron) */
async function copiarImagem(img) {
  if (typeof clipboard.writeImage === 'function') return clipboard.writeImage(img);
  const { ClipboardItem } = require('electron');
  await clipboard.write([new ClipboardItem({ 'image/png': new Blob([img.toPNG()], { type: 'image/png' }) })]);
}

ipcMain.handle('render:get-job', e => (jobs.get(e.sender.id) || {}).job);
ipcMain.on('render:ready', e => { const j = jobs.get(e.sender.id); if (j) { j.resolve(); jobs.delete(e.sender.id); } });

ipcMain.handle('exportar', async (_e, job) => {
  let win;
  try {
    if (job.copiar) { // copiar imagem para colar no WhatsApp / Facebook
      job.modo = 'png';
      const out = await janelaRender(job);
      win = out.win;
      await new Promise(r2 => setTimeout(r2, 400));
      await copiarImagem(await win.webContents.capturePage());
      return { ok: true, copiado: true };
    }
    if (job.devolver) { // imagem PNG devolvida ao programa (para o postal animado)
      job.modo = 'png';
      const out = await janelaRender(job);
      win = out.win;
      await new Promise(r2 => setTimeout(r2, 400));
      return { ok: true, png: (await win.webContents.capturePage()).toDataURL() };
    }
    if (job.modo === 'pdf' || job.modo === 'png') {
      const ext = job.modo;
      const r = await dialog.showSaveDialog(janela, {
        title: ext === 'pdf' ? 'Guardar PDF' : 'Guardar imagem',
        defaultPath: path.join(app.getPath('documents'), job.nome),
        filters: ext === 'pdf' ? [{ name: 'PDF', extensions: ['pdf'] }] : [{ name: 'Imagem PNG', extensions: ['png'] }],
      });
      if (r.canceled || !r.filePath) return { ok: false };
      const out = await janelaRender(job);
      win = out.win;
      let buf;
      if (ext === 'pdf') {
        buf = await win.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true, margins: { marginType: 'none' } });
      } else {
        await new Promise(r2 => setTimeout(r2, 400));
        const img = await win.webContents.capturePage();
        buf = img.toPNG();
      }
      fs.writeFileSync(r.filePath, buf);
      shell.showItemInFolder(r.filePath);
      return { ok: true, caminho: r.filePath };
    }

    // imprimir
    const out = await janelaRender(job);
    win = out.win;
    const pagina = job.folha && job.formato.folha ? job.formato.folha : job.formato;
    const resultado = await new Promise(resolve => {
      const direto = !!job.direto; // imprimir logo, sem a janela do Windows
      win.webContents.print({
        silent: direto, printBackground: true, color: job.cor !== false,
        copies: Math.max(1, Math.min(99, job.copias || 1)),
        ...(direto && job.impressora ? { deviceName: job.impressora } : {}),
        margins: { marginType: 'none' },
        landscape: pagina.w > pagina.h,
        pageSize: { width: Math.round(Math.min(pagina.w, pagina.h) * 1000), height: Math.round(Math.max(pagina.w, pagina.h) * 1000) },
      }, (ok, motivo) => resolve({ ok, erro: ok || motivo === 'cancelled' || motivo === 'Print job canceled' ? undefined : motivo }));
    });
    return resultado;
  } catch (err) {
    return { ok: false, erro: err.message };
  } finally {
    if (win && !win.isDestroyed()) setTimeout(() => win.destroy(), 500);
  }
});

ipcMain.handle('trabalho:guardar', async (_e, dados, nome) => {
  const r = await dialog.showSaveDialog(janela, {
    title: 'Guardar trabalho', defaultPath: path.join(app.getPath('documents'), nome),
    filters: [{ name: 'Trabalho de Postais Cervães', extensions: ['postal'] }],
  });
  if (r.canceled || !r.filePath) return {};
  fs.writeFileSync(r.filePath, dados, 'utf8');
  return { caminho: r.filePath };
});

/* ficheiros genéricos: cópia de segurança e vídeo */
const TIPOS_FICHEIRO = {
  copia: { titulo: 'Cópia de segurança', filtro: { name: 'Cópia de segurança dos Postais Cervães', extensions: ['postais-copia'] } },
  video: { titulo: 'Gravar postal animado', filtro: { name: 'Vídeo', extensions: ['mp4', 'webm'] } },
  csv: { titulo: 'Guardar para Excel', filtro: { name: 'Folha de cálculo (CSV)', extensions: ['csv'] } },
};

/* montra / televisão: não deixar o ecrã apagar enquanto mostra os cartazes */
let bloqueioEcra = null;
ipcMain.on('montra:acordado', (_e, ligar) => {
  if (ligar && bloqueioEcra === null) bloqueioEcra = powerSaveBlocker.start('prevent-display-sleep');
  if (!ligar && bloqueioEcra !== null) { powerSaveBlocker.stop(bloqueioEcra); bloqueioEcra = null; }
});
ipcMain.handle('ficheiro:guardar', async (_e, tipo, nome, dados) => {
  const t = TIPOS_FICHEIRO[tipo]; if (!t) return {};
  const r = await dialog.showSaveDialog(janela, { title: t.titulo, defaultPath: path.join(app.getPath('documents'), nome), filters: [t.filtro] });
  if (r.canceled || !r.filePath) return {};
  fs.writeFileSync(r.filePath, typeof dados === 'string' ? dados : Buffer.from(dados));
  shell.showItemInFolder(r.filePath);
  return { caminho: r.filePath };
});
ipcMain.handle('ficheiro:abrir', async (_e, tipo) => {
  const t = TIPOS_FICHEIRO[tipo]; if (!t) return null;
  const r = await dialog.showOpenDialog(janela, { title: t.titulo, properties: ['openFile'], filters: [t.filtro] });
  if (r.canceled || !r.filePaths[0]) return null;
  return fs.readFileSync(r.filePaths[0], 'utf8');
});

ipcMain.handle('trabalho:abrir', async () => {
  const r = await dialog.showOpenDialog(janela, {
    title: 'Abrir trabalho', properties: ['openFile'],
    filters: [{ name: 'Trabalho de Postais Cervães', extensions: ['postal', 'json'] }],
  });
  if (r.canceled || !r.filePaths[0]) return null;
  return fs.readFileSync(r.filePaths[0], 'utf8');
});

/* ---------- atualizações automáticas (GitHub Releases) ---------- */
ipcMain.handle('app:versao', () => app.getVersion());
ipcMain.on('app:instalar-atualizacao', () => { if (autoUpdater) autoUpdater.quitAndInstall(); });

function verificarAtualizacoes() {
  // só na versão instalada (a versão portátil não se atualiza sozinha)
  if (!autoUpdater || !app.isPackaged || process.env.PORTABLE_EXECUTABLE_DIR) return;
  const avisar = info => { if (janela && !janela.isDestroyed()) janela.webContents.send('atualizacao', info); };
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', i => avisar({ estado: 'a-descarregar', versao: i.version }));
  autoUpdater.on('update-downloaded', i => avisar({ estado: 'pronta', versao: i.version }));
  autoUpdater.on('error', e => console.log('Atualização não verificada:', e && e.message));
  autoUpdater.checkForUpdates().catch(() => {});
}

app.whenReady().then(() => {
  app.setAppUserModelId('pt.cervaes.postais');
  criarJanela();
  setTimeout(verificarAtualizacoes, 4000);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) criarJanela(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
