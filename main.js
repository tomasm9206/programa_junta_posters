/* Postais Cervães — processo principal (Electron) */
const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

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
}

/* Cria uma janela invisível que desenha o cartaz no tamanho real */
async function janelaRender(job) {
  const mm2px = mm => Math.round(mm / 25.4 * 96);
  let width, height;
  if (job.modo === 'png') {
    const longo = 2400; // píxeis no lado maior: ótimo para redes sociais e impressão em casa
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

ipcMain.handle('render:get-job', e => (jobs.get(e.sender.id) || {}).job);
ipcMain.on('render:ready', e => { const j = jobs.get(e.sender.id); if (j) { j.resolve(); jobs.delete(e.sender.id); } });

ipcMain.handle('exportar', async (_e, job) => {
  let win;
  try {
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
      win.webContents.print({
        silent: false, printBackground: true, color: job.cor !== false,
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

ipcMain.handle('trabalho:abrir', async () => {
  const r = await dialog.showOpenDialog(janela, {
    title: 'Abrir trabalho', properties: ['openFile'],
    filters: [{ name: 'Trabalho de Postais Cervães', extensions: ['postal', 'json'] }],
  });
  if (r.canceled || !r.filePaths[0]) return null;
  return fs.readFileSync(r.filePaths[0], 'utf8');
});

app.whenReady().then(() => {
  app.setAppUserModelId('pt.cervaes.postais');
  criarJanela();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) criarJanela(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
