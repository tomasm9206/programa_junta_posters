/* Página invisível que desenha o cartaz no tamanho real para imprimir,
   guardar em PDF ou guardar como imagem PNG. */
(async function () {
  'use strict';
  let job;
  if (window.renderApi) job = await window.renderApi.getJob();
  else job = JSON.parse(decodeURIComponent(location.hash.slice(1) || '{}')); // modo de teste no navegador

  const out = document.getElementById('out');
  const fmt = job.formato;
  const nomes = (job.nomes || []).map(n => String(n).trim()).filter(Boolean);

  if (job.etiquetas) {
    /* ---------- folhas de etiquetas de morada ---------- */
    const { tipo: t, itens, inicio } = job.etiquetas;
    const porFolha = t.cols * t.rows, vazias = Math.max(0, Math.min(porFolha - 1, (inicio || 1) - 1));
    document.getElementById('page-style').textContent =
      `@page{size:210mm 297mm;margin:0} .sheet{width:210mm;height:297mm;position:relative;display:block}`;
    const todas = Array(vazias).fill(null).concat(itens);
    const caixas = [];
    for (let f = 0; f * porFolha < todas.length; f++) {
      const sheet = document.createElement('div');
      sheet.className = 'sheet';
      out.appendChild(sheet);
      for (let i = 0; i < porFolha; i++) {
        const it = todas[f * porFolha + i];
        if (!it) continue;
        const c = i % t.cols, r = Math.floor(i / t.cols);
        const el = document.createElement('div');
        el.className = 'etiqueta';
        el.style.cssText = `left:${t.left + c * (t.w + t.gx)}mm;top:${t.top + r * (t.h + t.gy)}mm;width:${t.w}mm;height:${t.h}mm`;
        el.innerHTML = `<div class="et-in">${it.map((l, k) => `<div class="${k ? '' : 'et-nome'}">${POSTER.esc(l)}</div>`).join('')}</div>`;
        sheet.appendChild(el);
        caixas.push(el);
      }
    }
    await document.fonts.ready;
    // texto comprido: reduzir a letra até caber
    caixas.forEach(el => {
      const inn = el.firstElementChild;
      for (let pt = 11; pt >= 6.5 && (inn.scrollHeight > el.clientHeight || inn.scrollWidth > el.clientWidth); pt -= 0.5) inn.style.fontSize = pt + 'pt';
    });
  } else if (job.modo === 'png') {
    document.getElementById('page-style').textContent = 'html,body{width:100vw;height:100vh;overflow:hidden}';
    const p = document.createElement('div');
    p.dataset.size = 'width:100vw;height:100vh';
    out.appendChild(p);
    const st = nomes.length ? POSTER.comPessoa(job.state, nomes[0]) : job.state;
    POSTER.build(p, st, { noFit: true });
    await POSTER.whenReady(p);
    POSTER.build(p, st);
  } else {
    const multi = job.folha && fmt.folha;
    const page = multi ? fmt.folha : fmt;
    const m = job.margem || 0;
    document.getElementById('page-style').textContent =
      `@page{size:${page.w}mm ${page.h}mm;margin:0} .sheet{width:${page.w}mm;height:${page.h}mm}`;
    const cols = multi ? fmt.folha.cols : 1, rows = multi ? fmt.folha.rows : 1, porFolha = cols * rows;
    // postais com nome: um postal por pessoa; sem nomes: a folha inteira com o mesmo postal
    const estados = nomes.length
      ? nomes.map(n => POSTER.comPessoa(job.state, n))
      : Array.from({ length: porFolha }, () => job.state);
    const posters = [];
    for (let f = 0; f * porFolha < estados.length; f++) {
      const sheet = document.createElement('div');
      sheet.className = 'sheet';
      sheet.style.gridTemplateColumns = `repeat(${cols}, ${fmt.w}mm)`;
      sheet.style.gridTemplateRows = `repeat(${rows}, ${fmt.h}mm)`;
      out.appendChild(sheet);
      for (let i = 0; i < porFolha; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell' + (multi ? ' cut' : '');
        sheet.appendChild(cell);
        const st = estados[f * porFolha + i];
        if (!st) continue;
        const p = document.createElement('div');
        p.dataset.size = `left:${m}mm;top:${m}mm;width:${fmt.w - 2 * m}mm;height:${fmt.h - 2 * m}mm`;
        cell.appendChild(p);
        posters.push([p, st]);
      }
    }
    posters.forEach(([p, st]) => POSTER.build(p, st, { noFit: true }));
    await Promise.all(posters.map(([p]) => POSTER.whenReady(p)));
    posters.forEach(([p, st]) => POSTER.build(p, st));
  }

  // dar tempo para o desenho final
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  document.body.dataset.ready = '1';
  if (window.renderApi) window.renderApi.ready();
})();
