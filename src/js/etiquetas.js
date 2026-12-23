/* ETIQUETAS DE MORADA para os envelopes (folhas A4 de etiquetas autocolantes). */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);

  // medidas em mm das folhas de etiquetas mais comuns (A4)
  const TIPOS = [
    { id: '3x8', nome: '24 por folha — 70 × 37 mm (3 colunas × 8 linhas)', cols: 3, rows: 8, w: 70, h: 37, top: 0.5, left: 0, gx: 0, gy: 0 },
    { id: '3x7', nome: '21 por folha — 70 × 42,3 mm (3 colunas × 7 linhas)', cols: 3, rows: 7, w: 70, h: 42.3, top: 0.4, left: 0, gx: 0, gy: 0 },
    { id: '2x7', nome: '14 por folha — 99,1 × 38,1 mm (2 colunas × 7 linhas)', cols: 2, rows: 7, w: 99.1, h: 38.1, top: 15.15, left: 4.65, gx: 2.5, gy: 0 },
    { id: '2x8', nome: '16 por folha — 99,1 × 33,9 mm (2 colunas × 8 linhas)', cols: 2, rows: 8, w: 99.1, h: 33.9, top: 12.9, left: 4.65, gx: 2.5, gy: 0 },
  ];
  const CHAVE_TIPO = 'postais-cervaes:etiquetas-tipo';
  let origem = 'nomes';

  function itens() {
    const A = window.APP, P = window.PESSOAS;
    let lista;
    if (origem === 'nomes') {
      lista = A.listaNomes().map(l => {
        const nome = window.POSTER.pessoaDeLinha(l).nome, p = P.procurar(l);
        return { nome, morada: p ? p.morada : '' };
      });
    } else {
      const min = +$('#et-idade').value || 0;
      lista = P.comIdadeMinima(min).map(p => ({ nome: p.nome, morada: p.morada }));
    }
    return lista;
  }
  function resumo() {
    const l = itens(), sem = l.filter(x => !x.morada).length;
    const t = TIPOS.find(x => x.id === $('#et-tipo').value) || TIPOS[0];
    const inicio = Math.max(1, +$('#et-inicio').value || 1);
    const folhas = l.length ? Math.ceil((l.length + inicio - 1) / (t.cols * t.rows)) : 0;
    $('#et-resumo').innerHTML = l.length
      ? `<b>${l.length}</b> ${l.length === 1 ? 'etiqueta' : 'etiquetas'} · ${folhas} ${folhas === 1 ? 'folha' : 'folhas'}` + (sem ? `<br><span class="warn">⚠️ ${sem} sem morada na lista de pessoas: só sai o nome.</span>` : '')
      : 'Não há nomes para imprimir.';
    $('#et-inicio').max = t.cols * t.rows;
    $('#et-idade-wrap').hidden = origem !== 'todas';
    document.querySelectorAll('#etiquetas [data-origem]').forEach(b => b.classList.toggle('on', b.dataset.origem === origem));
    $('#et-origem-nomes').disabled = !window.APP.listaNomes().length;
    return { l, t, inicio };
  }
  function abrir(o) {
    origem = o || (window.APP.state.comNomes && window.APP.listaNomes().length ? 'nomes' : 'todas');
    $('#et-tipo').innerHTML = TIPOS.map(t => `<option value="${t.id}">${t.nome}</option>`).join('');
    $('#et-tipo').value = localStorage.getItem(CHAVE_TIPO) || '3x8';
    $('#et-inicio').value = 1;
    resumo();
    $('#etiquetas').showModal();
  }
  async function exportar(modo, botao) {
    const { l, t, inicio } = resumo();
    if (!l.length) return;
    localStorage.setItem(CHAVE_TIPO, t.id);
    const job = {
      modo, formato: { id: 'a4v', nome: 'Etiquetas', w: 210, h: 297 }, folha: false, margem: 0, cor: false,
      nome: 'Etiquetas de morada.pdf', state: {},
      etiquetas: { tipo: t, inicio, itens: l.map(x => [x.nome].concat(String(x.morada || '').split('\n').map(s => s.trim()).filter(Boolean))) },
    };
    const txt = botao.innerHTML; botao.disabled = true; botao.textContent = 'A preparar…';
    try {
      if (!window.api) { window.open('render.html#' + encodeURIComponent(JSON.stringify(job))); return; }
      const r = await window.api.exportar(job);
      if (r && r.ok && r.caminho) window.APP.toast('Guardado em: ' + r.caminho, 3500);
      else if (r && r.ok) window.APP.toast('Enviado para a impressora ✔');
      else if (r && r.erro) window.APP.toast('Não foi possível: ' + r.erro, 4500);
    } finally { botao.disabled = false; botao.innerHTML = txt; }
  }
  function ligar() {
    document.querySelectorAll('[data-acao=etiquetas]').forEach(b => { b.onclick = e => { e.preventDefault(); abrir(); }; });
    document.querySelectorAll('#etiquetas [data-origem]').forEach(b => { b.onclick = () => { origem = b.dataset.origem; resumo(); }; });
    ['#et-tipo', '#et-inicio', '#et-idade'].forEach(s => $(s).addEventListener('input', resumo));
    $('#et-pdf').onclick = e => exportar('pdf', e.currentTarget);
    $('#et-imprimir').onclick = e => exportar('print', e.currentTarget);
    $('#et-fechar').onclick = () => $('#etiquetas').close();
  }

  window.ETIQUETAS = { abrir, TIPOS };
  ligar();
})();
