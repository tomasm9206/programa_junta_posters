/* Lógica da interface */
(function () {
  'use strict';
  const { OCASIOES, GRUPOS, PALETAS, FORMATOS, FONTES } = window.DADOS;
  const { LAYOUTS } = window.POSTER;
  const $ = s => document.querySelector(s);
  const api = window.api; // disponível quando corre dentro do programa (Electron)

  const GUARDAR = 'postais-cervaes:estado';
  const GUARDAR_LOGO = 'postais-cervaes:logo';

  /* ---------- estado ---------- */
  function estadoInicial(ocId) {
    const o = OCASIOES.find(x => x.id === ocId) || OCASIOES[0];
    const fr = o.frases[0];
    return {
      ocasiao: o.id, layout: o.layout, frase: 0,
      formato: 'a4v', modo: 'cor', paleta: 'auto', fonte: 'auto', escala: 100, variacao: 0,
      mostrarLogo: true, margem: true, folha: true,
      textos: { titulo: fr.titulo, subtitulo: fr.subtitulo, mensagem: fr.mensagem, assinatura: o.assinatura, info: o.info },
    };
  }
  let state;
  try { state = Object.assign(estadoInicial('natal'), JSON.parse(localStorage.getItem(GUARDAR) || '{}')); }
  catch (e) { state = estadoInicial('natal'); }
  if (!OCASIOES.some(o => o.id === state.ocasiao)) state = estadoInicial('natal');
  state.logo = localStorage.getItem(GUARDAR_LOGO) || null;

  const occ = () => OCASIOES.find(o => o.id === state.ocasiao);
  const fmt = () => FORMATOS.find(f => f.id === state.formato) || FORMATOS[0];

  function persist() {
    const copy = Object.assign({}, state); delete copy.logo;
    try { localStorage.setItem(GUARDAR, JSON.stringify(copy)); } catch (e) { /* ignorar */ }
  }

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- lista de ocasiões ---------- */
  function desenharOcasioes() {
    const filtro = $('#procura').value.trim().toLowerCase();
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const nav = $('#ocasioes');
    nav.innerHTML = '';
    GRUPOS.forEach(g => {
      const itens = OCASIOES.filter(o => o.grupo === g.id && (!filtro || norm(o.nome + ' ' + (o.data || '')).includes(norm(filtro))));
      if (!itens.length) return;
      const div = document.createElement('div');
      div.className = 'grupo';
      div.innerHTML = `<h4>${g.nome}</h4>`;
      itens.forEach(o => {
        const b = document.createElement('button');
        b.className = 'oc' + (o.id === state.ocasiao ? ' on' : '');
        const ic = o.hero === 'logo' ? '<img src="assets/brasao.png" alt="">' : window.DECOR.icon(o.hero);
        b.innerHTML = `<span class="ic" style="--c1:${o.paleta.c1};--c2:${o.paleta.c2};--c3:${o.paleta.c3};--paper:#fff;--ink:#333;--c1-deep:${o.paleta.dark};--ic-bg:${o.paleta.bg}">${ic}</span>
          <span class="nm">${o.nome}<span class="dt">${o.data || 'aviso'}</span></span>`;
        b.onclick = () => escolherOcasiao(o.id);
        div.appendChild(b);
      });
      nav.appendChild(div);
    });
  }

  function escolherOcasiao(id) {
    const novo = estadoInicial(id);
    // manter as preferências gerais
    ['formato', 'modo', 'escala', 'mostrarLogo', 'margem', 'folha', 'logo'].forEach(k => { novo[k] = state[k]; });
    state = novo;
    sincronizarCampos();
    desenharOcasioes();
    atualizar(true);
  }

  /* ---------- campos ---------- */
  function preencherSelects() {
    $('#paleta').innerHTML = PALETAS.map(p => `<option value="${p.id}">${p.nome}</option>`).join('');
    $('#fonte').innerHTML = FONTES.map(f => `<option value="${f.id}">${f.nome}</option>`).join('');
    $('#formatos').innerHTML = FORMATOS.map(f => `<button data-f="${f.id}" title="${f.nome} (${f.w}×${f.h} mm)">${f.curto}</button>`).join('');
  }

  function sincronizarCampos() {
    const o = occ();
    $('#frases').innerHTML = o.frases.map((f, i) => `<option value="${i}">${i + 1}. ${f.titulo}${f.subtitulo ? ' — ' + f.subtitulo : ''}</option>`).join('');
    $('#frases').value = String(state.frase || 0);
    document.querySelectorAll('[data-campo]').forEach(el => { el.value = state.textos[el.dataset.campo] || ''; });
    $('#paleta').value = state.paleta;
    $('#fonte').value = state.fonte;
    $('#escala').value = state.escala;
    $('#escala-v').textContent = state.escala + '%';
    $('#mostrar-logo').checked = state.mostrarLogo;
    $('#margem').checked = state.margem;
    $('#folha').checked = state.folha;
    document.querySelectorAll('#formatos button').forEach(b => b.classList.toggle('on', b.dataset.f === state.formato));
    document.querySelectorAll('#modos button').forEach(b => b.classList.toggle('on', b.dataset.modo === state.modo));
    const f = fmt();
    $('#folha-wrap').style.display = f.folha ? '' : 'none';
    if (f.folha) $('#folha-txt').textContent = `Imprimir ${f.folha.cols * f.folha.rows} postais por folha A4 (com linhas de corte)`;
  }

  function aplicarFrase(i) {
    const fr = occ().frases[i];
    if (!fr) return;
    state.frase = i;
    Object.assign(state.textos, { titulo: fr.titulo, subtitulo: fr.subtitulo, mensagem: fr.mensagem });
    sincronizarCampos();
    atualizar(true);
  }

  /* ---------- pré-visualização ---------- */
  const preview = $('#preview');
  function tamanhoPreview() {
    const wrap = $('#preview-wrap');
    const f = fmt();
    const W = wrap.clientWidth - 20, H = wrap.clientHeight - 20;
    const s = Math.min(W / f.w, H / f.h);
    return { w: Math.floor(f.w * s), h: Math.floor(f.h * s) };
  }
  function desenharPreview() {
    const { w, h } = tamanhoPreview();
    preview.dataset.size = `width:${w}px;height:${h}px`;
    window.POSTER.build(preview, state);
  }

  function desenharModelos() {
    const box = $('#layouts');
    const f = fmt();
    const H = 120, W = Math.round(H * f.w / f.h);
    box.innerHTML = '';
    Object.entries(LAYOUTS).forEach(([id, L]) => {
      const d = document.createElement('div');
      d.className = 'lay' + (id === state.layout ? ' on' : '');
      const p = document.createElement('div');
      p.dataset.size = `width:${W}px;height:${H}px`;
      d.appendChild(p);
      d.insertAdjacentHTML('beforeend', `<span>${L.nome}</span>`);
      d.onclick = () => { state.layout = id; atualizar(true); };
      box.appendChild(d);
      window.POSTER.build(p, state, { layout: id });
    });
  }

  let tP, tM;
  function atualizar(tudo) {
    persist();
    clearTimeout(tP); clearTimeout(tM);
    tP = setTimeout(desenharPreview, 60);
    tM = setTimeout(desenharModelos, tudo ? 80 : 450);
    document.querySelectorAll('.lay').forEach((d, i) => d.classList.toggle('on', Object.keys(LAYOUTS)[i] === state.layout));
  }

  /* ---------- logótipo ---------- */
  function carregarLogo(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // reduzir imagens muito grandes (mantém a transparência)
        const max = 1400, sc = Math.min(1, max / Math.max(img.width, img.height));
        let url = reader.result;
        if (sc < 1 || file.type !== 'image/png') {
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          url = c.toDataURL('image/png');
        }
        state.logo = url;
        try { localStorage.setItem(GUARDAR_LOGO, url); } catch (e) { toast('Logótipo muito grande para ficar guardado, mas pode usá-lo agora.'); }
        atualizar(true);
        toast('Logótipo carregado ✔');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- exportar ---------- */
  function nomeFicheiro(ext) {
    const base = `${occ().nome} - ${state.textos.titulo || ''} - ${fmt().nome}`
      .replace(/[\\/:*?"<>|—]+/g, ' ').replace(/\s+/g, ' ').trim();
    return `${base}.${ext}`;
  }
  async function exportar(tipo, botao) {
    const f = fmt();
    const job = {
      modo: tipo, state: Object.assign({}, state), formato: f,
      folha: tipo !== 'png' && !!f.folha && state.folha,
      margem: tipo === 'png' ? 0 : (state.margem ? 5 : 0),
      nome: nomeFicheiro(tipo === 'png' ? 'png' : 'pdf'),
      cor: state.modo === 'cor',
    };
    if (!api) { // modo de teste no navegador
      window.open('render.html#' + encodeURIComponent(JSON.stringify(job)));
      return;
    }
    const txt = botao.textContent;
    botao.disabled = true; botao.textContent = 'A preparar…';
    try {
      const r = await api.exportar(job);
      if (r && r.ok && r.caminho) toast('Guardado em: ' + r.caminho);
      else if (r && r.ok) toast('Enviado para a impressora ✔');
      else if (r && r.erro) toast('Não foi possível: ' + r.erro);
    } catch (e) {
      toast('Erro: ' + e.message);
    } finally {
      botao.disabled = false; botao.textContent = txt;
    }
  }

  async function guardarTrabalho() {
    const dados = JSON.stringify({ programa: 'postais-cervaes', versao: 1, estado: state }, null, 1);
    const nome = nomeFicheiro('postal.json').replace('.postal.json', '.postal');
    if (api) {
      const r = await api.guardarTrabalho(dados, nome);
      if (r && r.caminho) toast('Trabalho guardado ✔');
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([dados], { type: 'application/json' }));
      a.download = nome; a.click();
    }
  }
  function abrirDados(txt) {
    try {
      const d = JSON.parse(txt);
      if (!d.estado || !d.estado.textos) throw new Error('ficheiro inválido');
      state = Object.assign(estadoInicial(d.estado.ocasiao), d.estado);
      if (!OCASIOES.some(o => o.id === state.ocasiao)) state.ocasiao = 'livre';
      sincronizarCampos(); desenharOcasioes(); atualizar(true);
      toast('Trabalho aberto ✔');
    } catch (e) { toast('Não foi possível abrir: ' + e.message); }
  }
  async function abrirTrabalho() {
    if (api) {
      const txt = await api.abrirTrabalho();
      if (txt) abrirDados(txt);
    } else {
      const i = document.createElement('input');
      i.type = 'file'; i.accept = '.postal,.json';
      i.onchange = () => i.files[0] && i.files[0].text().then(abrirDados);
      i.click();
    }
  }

  /* ---------- eventos ---------- */
  function ligar() {
    $('#procura').addEventListener('input', desenharOcasioes);
    document.querySelectorAll('[data-campo]').forEach(el => el.addEventListener('input', () => {
      state.textos[el.dataset.campo] = el.value; atualizar(false);
    }));
    $('#frases').addEventListener('change', e => aplicarFrase(+e.target.value));
    $('#btn-proxima').onclick = () => aplicarFrase(((state.frase || 0) + 1) % occ().frases.length);
    $('#paleta').onchange = e => { state.paleta = e.target.value; atualizar(true); };
    $('#fonte').onchange = e => { state.fonte = e.target.value; atualizar(true); };
    $('#escala').oninput = e => { state.escala = +e.target.value; $('#escala-v').textContent = state.escala + '%'; atualizar(false); };
    $('#btn-baralhar').onclick = () => { state.variacao = (state.variacao || 0) + 1; atualizar(true); };
    $('#mostrar-logo').onchange = e => { state.mostrarLogo = e.target.checked; atualizar(true); };
    $('#margem').onchange = e => { state.margem = e.target.checked; persist(); };
    $('#folha').onchange = e => { state.folha = e.target.checked; persist(); };
    $('#btn-logo').onclick = () => $('#logo-file').click();
    $('#logo-file').onchange = e => { if (e.target.files[0]) carregarLogo(e.target.files[0]); e.target.value = ''; };
    $('#btn-logo-repor').onclick = () => { state.logo = null; localStorage.removeItem(GUARDAR_LOGO); atualizar(true); toast('Brasão de Cervães reposto'); };
    $('#formatos').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      state.formato = b.dataset.f; sincronizarCampos(); atualizar(true);
    };
    $('#modos').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      state.modo = b.dataset.modo; sincronizarCampos(); atualizar(true);
    };
    $('#btn-novo').onclick = () => { const s = state.frase || 0; escolherOcasiao(state.ocasiao); aplicarFrase(s); toast('Textos repostos'); };
    $('#btn-imprimir').onclick = e => exportar('print', e.currentTarget);
    $('#btn-pdf').onclick = e => exportar('pdf', e.currentTarget);
    $('#btn-png').onclick = e => exportar('png', e.currentTarget);
    $('#btn-guardar').onclick = guardarTrabalho;
    $('#btn-abrir').onclick = abrirTrabalho;
    window.addEventListener('resize', () => { clearTimeout(tP); tP = setTimeout(desenharPreview, 80); });
    document.addEventListener('keydown', e => {
      if (e.ctrlKey && e.key.toLowerCase() === 'p') { e.preventDefault(); exportar('print', $('#btn-imprimir')); }
      if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); guardarTrabalho(); }
    });
  }

  preencherSelects();
  desenharOcasioes();
  sincronizarCampos();
  ligar();
  document.fonts.ready.then(() => atualizar(true));
  atualizar(true);
})();
