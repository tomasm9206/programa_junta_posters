/* Página invisível que desenha o cartaz no tamanho real para imprimir,
   guardar em PDF ou guardar como imagem PNG. */
(async function () {
  'use strict';
  let job;
  if (window.renderApi) job = await window.renderApi.getJob();
  else job = JSON.parse(decodeURIComponent(location.hash.slice(1) || '{}')); // modo de teste no navegador

  const out = document.getElementById('out');
  const fmt = job.formato;
  const fit = { k: 1 };

  if (job.modo === 'png') {
    document.getElementById('page-style').textContent = 'html,body{width:100vw;height:100vh;overflow:hidden}';
    const p = document.createElement('div');
    p.dataset.size = 'width:100vw;height:100vh';
    out.appendChild(p);
    POSTER.build(p, job.state);
    await POSTER.whenReady(p);
    Object.assign(fit, POSTER.autoFit(p));
  } else {
    const multi = job.folha && fmt.folha;
    const page = multi ? fmt.folha : fmt;
    const m = job.margem || 0;
    document.getElementById('page-style').textContent =
      `@page{size:${page.w}mm ${page.h}mm;margin:0} .sheet{width:${page.w}mm;height:${page.h}mm}`;
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    const cols = multi ? fmt.folha.cols : 1, rows = multi ? fmt.folha.rows : 1;
    sheet.style.gridTemplateColumns = `repeat(${cols}, ${fmt.w}mm)`;
    sheet.style.gridTemplateRows = `repeat(${rows}, ${fmt.h}mm)`;
    out.appendChild(sheet);
    const posters = [];
    for (let i = 0; i < cols * rows; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell' + (multi ? ' cut' : '');
      const p = document.createElement('div');
      p.dataset.size = `left:${m}mm;top:${m}mm;width:${fmt.w - 2 * m}mm;height:${fmt.h - 2 * m}mm`;
      cell.appendChild(p);
      sheet.appendChild(cell);
      posters.push(p);
    }
    posters.forEach(p => POSTER.build(p, job.state, { noFit: true }));
    await Promise.all(posters.map(POSTER.whenReady));
    posters.forEach(p => Object.assign(fit, POSTER.autoFit(p)));
  }

  // dar tempo para o desenho final
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  document.body.dataset.ready = '1';
  if (window.renderApi) window.renderApi.ready();
})();
