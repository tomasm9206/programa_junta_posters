/* Lógica da interface */
(function () {
  'use strict';
  const { OCASIOES, GRUPOS, PALETAS, FORMATOS, FONTES } = window.DADOS;
  const DADOS = window.DADOS;
  const { LAYOUTS } = window.POSTER;
  const $ = s => document.querySelector(s);
  const api = window.api; // disponível quando corre dentro do programa (Electron)

  const GUARDAR = 'postais-cervaes:estado';
  const GUARDAR_LOGO = 'postais-cervaes:logo';
  const GUARDAR_FICHA = 'postais-cervaes:ficha';

  /* ---------- Dados da Junta ---------- */
  const CAMPOS_FICHA = ['presidente', 'presidenteAssembleia', 'telefone', 'email', 'morada', 'site', 'horario'];
  let ficha = {};
  try { ficha = JSON.parse(localStorage.getItem(GUARDAR_FICHA) || '{}'); } catch (e) { ficha = {}; }

  /* ---------- estado ---------- */
  function estadoInicial(ocId) {
    const o = OCASIOES.find(x => x.id === ocId) || OCASIOES[0];
    const fr = o.frases[0];
    return {
      ocasiao: o.id, layout: o.layout, frase: 0,
      formato: 'a4v', modo: 'cor', paleta: 'auto', fonte: 'auto', escala: 100, variacao: 0,
      mostrarLogo: true, margem: true, folha: true,
      campos: { data: '', dataFim: '', hora: '', horaFim: '', local: '' },
      qr: { ativo: false, texto: ficha.site || '', legenda: 'Siga-nos no Facebook' },
      fotoId: null, fotoY: 50,
      textos: { titulo: fr.titulo, subtitulo: fr.subtitulo, mensagem: fr.mensagem, assinatura: o.assinatura, info: o.info },
    };
  }
  let state;
  try { state = Object.assign(estadoInicial('natal'), JSON.parse(localStorage.getItem(GUARDAR) || '{}')); }
  catch (e) { state = estadoInicial('natal'); }
  if (!OCASIOES.some(o => o.id === state.ocasiao)) state = estadoInicial('natal');
  state.logo = localStorage.getItem(GUARDAR_LOGO) || null;
  state.ficha = ficha;
  state.foto = null; // URL da fotografia para a pré-visualização

  const occ = () => OCASIOES.find(o => o.id === state.ocasiao);
  const fmt = () => FORMATOS.find(f => f.id === state.formato) || FORMATOS[0];

  function persist() {
    const copy = Object.assign({}, state);
    delete copy.logo; delete copy.foto; delete copy.ficha;
    try { localStorage.setItem(GUARDAR, JSON.stringify(copy)); } catch (e) { /* ignorar */ }
  }

  function toast(msg, ms = 2600) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms);
  }

  const isoDe = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function quandoTexto(faltam) {
    if (faltam === 0) return 'é hoje!';
    if (faltam === 1) return 'é amanhã';
    return `faltam ${faltam} dias`;
  }

  /* ---------- lista de ocasiões ---------- */
  function desenharOcasioes() {
    const filtro = $('#procura').value.trim().toLowerCase();
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const nav = $('#ocasioes');
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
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
        let dt = o.data || 'aviso', badge = '';
        if (o.quando) {
          const d = DADOS.dataOcasiao(o, hoje), faltam = Math.round((d - hoje) / 86400000);
          dt = DADOS.dataExtenso(d);
          if (faltam <= 30) badge = `<em class="badge${faltam <= 7 ? ' hot' : ''}">${quandoTexto(faltam)}</em>`;
        }
        b.innerHTML = `<span class="ic" style="--c1:${o.paleta.c1};--c2:${o.paleta.c2};--c3:${o.paleta.c3};--paper:#fff;--ink:#333;--c1-deep:${o.paleta.dark};--ic-bg:${o.paleta.bg};--e1:${o.paleta.c1};--e2:#1f5fa8;--e3:#2e8b3e;--e4:#e6a700;--ek:#222">${ic}</span>
          <span class="nm">${o.nome}<span class="dt">${dt}${badge}</span></span>`;
        b.onclick = () => escolherOcasiao(o.id);
        div.appendChild(b);
      });
      nav.appendChild(div);
    });
  }

  function escolherOcasiao(id, frase = 0) {
    const novo = estadoInicial(id);
    // manter as preferências gerais e os dados já escritos
    ['formato', 'modo', 'escala', 'mostrarLogo', 'margem', 'folha', 'logo', 'ficha', 'campos', 'qr', 'fotoId', 'foto', 'fotoY'].forEach(k => { novo[k] = state[k]; });
    state = novo;
    if (frase) aplicarFrase(frase, true);
    sincronizarCampos();
    desenharOcasioes();
    atualizar(true);
  }

  /* ---------- lembretes do calendário ---------- */
  let lembretesFechados = false;
  function desenharLembretes() {
    const box = $('#lembretes');
    box.innerHTML = '';
    if (lembretesFechados) return;
    const lista = DADOS.proximas(21).slice(0, 2);
    lista.forEach(({ o, data, faltam }) => {
      const el = document.createElement('div');
      el.className = 'lembrete';
      const quando = faltam === 0 ? `Hoje é ${o.nome}!` : faltam === 1 ? `Amanhã é ${o.nome}` : `Faltam <b>${faltam} dias</b> para ${o.nome}`;
      el.innerHTML = `<span class="lb-ic">🗓️</span><span class="lb-t">${quando} <small>· ${DADOS.dataExtenso(data, { semana: true })}</small></span>
        <button class="btn mini primary" data-a="postal">Fazer postal</button>
        ${o.feriado ? '<button class="btn mini" data-a="aviso" title="Prepara o aviso de serviços encerrados com a data do feriado">Aviso de fecho</button>' : ''}
        <button class="lb-x" title="Esconder" data-a="fechar">×</button>`;
      el.onclick = e => {
        const a = e.target.dataset.a;
        if (a === 'postal') escolherOcasiao(o.id);
        if (a === 'aviso') avisoEncerramento(o);
        if (a === 'fechar') { lembretesFechados = true; desenharLembretes(); }
      };
      box.appendChild(el);
    });
  }
  function avisoEncerramento(o) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    let d = DADOS.dataOcasiao(o, hoje);
    if (o.feriadoData) { // p.ex. Passagem de Ano: o feriado é a 1 de janeiro
      const [mm, dd] = o.feriadoData.split('-').map(Number);
      d = new Date(d.getFullYear() + (mm < d.getMonth() + 1 ? 1 : 0), mm - 1, dd);
    }
    escolherOcasiao('encerrado');
    state.campos = Object.assign({}, state.campos, { data: isoDe(d), dataFim: '' });
    const nome = o.nome.split(' — ').pop();
    state.textos.subtitulo = `Feriado · ${nome}`;
    sincronizarCampos(); atualizar(true);
    toast('Aviso preparado com a data do feriado ✔');
  }

  /* ---------- campos ---------- */
  function preencherSelects() {
    $('#paleta').innerHTML = PALETAS.map(p => `<option value="${p.id}">${p.nome}</option>`).join('');
    $('#fonte').innerHTML = FONTES.map(f => `<option value="${f.id}">${f.nome}</option>`).join('');
    $('#formatos').innerHTML = FORMATOS.map(f => `<button data-f="${f.id}" title="${f.nome} (${f.w}×${f.h} mm)">${f.curto}</button>`).join('');
    const chips = ['data', 'data fim', 'hora', 'hora fim', 'local', 'telefone', 'email', 'morada', 'horário', 'presidente'];
    $('#chips').innerHTML = chips.map(c => `<button class="chip" data-t="[${c}]">[${c}]</button>`).join('');
  }

  function sincronizarCampos() {
    const o = occ();
    $('#frases').innerHTML = o.frases.map((f, i) => `<option value="${i}">${i + 1}. ${f.titulo}${f.subtitulo ? ' — ' + f.subtitulo : ''}</option>`).join('');
    $('#frases').value = String(state.frase || 0);
    document.querySelectorAll('[data-campo]').forEach(el => { el.value = state.textos[el.dataset.campo] || ''; });
    document.querySelectorAll('[data-c]').forEach(el => { el.value = (state.campos || {})[el.dataset.c] || ''; });
    $('#paleta').value = state.paleta;
    $('#fonte').value = state.fonte;
    $('#escala').value = state.escala;
    $('#escala-v').textContent = state.escala + '%';
    $('#mostrar-logo').checked = state.mostrarLogo;
    $('#margem').checked = state.margem;
    $('#folha').checked = state.folha;
    $('#qr-ativo').checked = !!state.qr.ativo;
    $('#qr-opcoes').hidden = !state.qr.ativo;
    $('#qr-texto').value = state.qr.texto || '';
    $('#qr-legenda').value = state.qr.legenda || '';
    $('#fotoY').value = state.fotoY == null ? 50 : state.fotoY;
    $('#foto-opcoes').hidden = !state.foto;
    document.querySelectorAll('#formatos button').forEach(b => b.classList.toggle('on', b.dataset.f === state.formato));
    document.querySelectorAll('#modos button').forEach(b => b.classList.toggle('on', b.dataset.modo === state.modo));
    const f = fmt();
    $('#folha-wrap').style.display = f.folha ? '' : 'none';
    if (f.folha) $('#folha-txt').textContent = `Imprimir ${f.folha.cols * f.folha.rows} postais por folha A4 (com linhas de corte)`;
    avisoFicha();
  }

  function avisoFicha() {
    const usaFicha = /\[(telefone|e-?mail|morada|hor[aá]rio|presidente)\]/i.test(Object.values(state.textos).join(' ')) || occ().aviso;
    const vazia = !ficha.telefone && !ficha.presidente;
    $('#ficha-aviso').hidden = !(usaFicha && vazia);
  }

  function aplicarFrase(i, silencioso) {
    const fr = occ().frases[i];
    if (!fr) return;
    state.frase = i;
    Object.assign(state.textos, { titulo: fr.titulo, subtitulo: fr.subtitulo, mensagem: fr.mensagem });
    if (silencioso) return;
    sincronizarCampos();
    atualizar(true);
  }

  // inserir [campo] no texto onde está o cursor
  let ultimoCampo = null;
  function inserirToken(tok) {
    const el = ultimoCampo || $('#f-mensagem');
    const ini = el.selectionStart == null ? el.value.length : el.selectionStart;
    const fim = el.selectionEnd == null ? ini : el.selectionEnd;
    el.value = el.value.slice(0, ini) + tok + el.value.slice(fim);
    el.focus();
    el.selectionStart = el.selectionEnd = ini + tok.length;
    state.textos[el.dataset.campo] = el.value;
    avisoFicha();
    atualizar(false);
  }

  /* ---------- pré-visualização ---------- */
  const preview = $('#preview');
  function tamanhoPreview() {
    const wrap = $('#preview-wrap');
    const f = fmt();
    const W = wrap.clientWidth - 20, H = wrap.clientHeight - 20;
    const s = Math.min(W / f.w, H / f.h);
    return { w: Math.max(50, Math.floor(f.w * s)), h: Math.max(50, Math.floor(f.h * s)) };
  }
  function desenharPreview() {
    const { w, h } = tamanhoPreview();
    preview.dataset.size = `width:${w}px;height:${h}px`;
    window.POSTER.build(preview, state);
    window.POSTER.whenReady(preview).then(() => window.POSTER.autoFit(preview));
  }

  function desenharModelos() {
    const box = $('#layouts');
    const f = fmt();
    const H = 120, W = Math.round(H * f.w / f.h);
    box.innerHTML = '';
    Object.entries(LAYOUTS).forEach(([id, L]) => {
      const d = document.createElement('div');
      d.className = 'lay' + (id === state.layout ? ' on' : '');
      d.dataset.id = id;
      const p = document.createElement('div');
      p.dataset.size = `width:${W}px;height:${H}px`;
      d.appendChild(p);
      d.insertAdjacentHTML('beforeend', `<span>${L.nome}</span>`);
      d.onclick = () => { state.layout = id; atualizar(true); };
      box.appendChild(d);
      window.POSTER.build(p, state, { layout: id });
    });
    const sel = box.querySelector('.lay.on');
    if (sel) box.scrollLeft = Math.max(0, sel.offsetLeft - box.clientWidth / 2 + sel.clientWidth / 2);
  }

  let tP, tM;
  function atualizar(tudo) {
    persist();
    clearTimeout(tP); clearTimeout(tM);
    tP = setTimeout(desenharPreview, 60);
    tM = setTimeout(desenharModelos, tudo ? 80 : 450);
    document.querySelectorAll('.lay').forEach(d => d.classList.toggle('on', d.dataset.id === state.layout));
  }

  /* ---------- logótipo ---------- */
  function carregarLogo(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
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

  /* ---------- fotografias ---------- */
  let fotoAtual = null; // { id, blob }
  async function selecionarFoto(id) {
    if (state.foto) URL.revokeObjectURL(state.foto);
    state.foto = null; fotoAtual = null; state.fotoId = null;
    if (id) {
      const rec = await window.FOTOS.obter(id);
      if (rec) { fotoAtual = rec; state.fotoId = id; state.foto = window.FOTOS.blobURL(rec.blob); }
    }
    $('#foto-opcoes').hidden = !state.foto;
    desenharGaleria();
    atualizar(true);
  }
  async function desenharGaleria() {
    const g = $('#galeria');
    let fotos = [];
    try { fotos = await window.FOTOS.todas(); } catch (e) { /* sem IndexedDB */ }
    g.innerHTML = '';
    const sem = document.createElement('button');
    sem.className = 'ft none' + (!state.fotoId ? ' on' : '');
    sem.innerHTML = '<span>Sem<br>fotografia</span>';
    sem.onclick = () => selecionarFoto(null);
    g.appendChild(sem);
    fotos.forEach(f => {
      const b = document.createElement('div');
      b.className = 'ft' + (f.id === state.fotoId ? ' on' : '');
      const url = window.FOTOS.blobURL(f.mini);
      b.innerHTML = `<img src="${url}" alt=""><button class="ft-x" title="Apagar esta fotografia">×</button>`;
      b.onclick = e => {
        if (e.target.classList.contains('ft-x')) {
          if (!confirm('Apagar esta fotografia da galeria?')) return;
          window.FOTOS.apagar(f.id).then(() => f.id === state.fotoId ? selecionarFoto(null) : desenharGaleria());
          return;
        }
        selecionarFoto(f.id);
      };
      g.appendChild(b);
    });
    const add = document.createElement('button');
    add.className = 'ft add';
    add.innerHTML = '<span>＋<br>Adicionar</span>';
    add.onclick = () => $('#foto-file').click();
    g.appendChild(add);
  }
  async function adicionarFotos(files) {
    let ultima = null;
    toast('A preparar a fotografia…');
    for (const file of files) {
      try { ultima = await window.FOTOS.adicionar(file); } catch (e) { toast('Não foi possível abrir ' + file.name); }
    }
    if (ultima) {
      await selecionarFoto(ultima.id);
      if (!['foto', 'moderno', 'festivo', 'noite', 'destaque', 'minimal'].includes(state.layout)) { state.layout = 'foto'; atualizar(true); }
      toast('Fotografia adicionada ✔');
    }
  }

  /* ---------- exportar ---------- */
  function nomeFicheiro(ext) {
    const titulo = window.POSTER.preencher(state.textos.titulo || '', state);
    const base = `${occ().nome} - ${titulo} - ${fmt().nome}`
      .replace(/[\\/:*?"<>|—[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
    return `${base}.${ext}`;
  }
  async function estadoParaExportar() {
    const s = Object.assign({}, state, { ficha });
    if (fotoAtual) s.foto = await window.FOTOS.blobParaDataURL(fotoAtual.blob);
    return s;
  }
  async function exportar(tipo, botao) {
    const f = fmt();
    const copiar = tipo === 'copiar';
    const modo = copiar ? 'png' : tipo;
    const txt = botao.innerHTML;
    botao.disabled = true; botao.textContent = 'A preparar…';
    try {
      const job = {
        modo, copiar, state: await estadoParaExportar(), formato: f,
        folha: modo !== 'png' && !!f.folha && state.folha,
        margem: modo === 'png' ? 0 : (state.margem ? 5 : 0),
        longo: copiar ? 1600 : 2400,
        nome: nomeFicheiro(modo === 'png' ? 'png' : 'pdf'),
        cor: state.modo === 'cor',
      };
      if (!api) { // modo de teste no navegador
        window.open('render.html#' + encodeURIComponent(JSON.stringify(job)));
        return;
      }
      const r = await api.exportar(job);
      if (r && r.ok && r.copiado) toast('Imagem copiada ✔ Agora é só colar (Ctrl+V) no WhatsApp ou Facebook.', 4500);
      else if (r && r.ok && r.caminho) toast('Guardado em: ' + r.caminho);
      else if (r && r.ok) toast('Enviado para a impressora ✔');
      else if (r && r.erro) toast('Não foi possível: ' + r.erro);
    } catch (e) {
      toast('Erro: ' + e.message);
    } finally {
      botao.disabled = false; botao.innerHTML = txt;
    }
  }

  async function guardarTrabalho() {
    const s = await estadoParaExportar();
    delete s.ficha;
    const dados = JSON.stringify({ programa: 'postais-cervaes', versao: 2, estado: s, fotoData: s.foto || null }, null, 1);
    delete s.foto;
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
  async function abrirDados(txt) {
    try {
      const d = JSON.parse(txt);
      if (!d.estado || !d.estado.textos) throw new Error('ficheiro inválido');
      const est = Object.assign({}, d.estado); delete est.foto; delete est.ficha;
      state = Object.assign(estadoInicial(est.ocasiao), est, { ficha, foto: null, logo: state.logo });
      if (!OCASIOES.some(o => o.id === state.ocasiao)) state.ocasiao = 'livre';
      if (d.fotoData) {
        const rec = await window.FOTOS.adicionar(d.fotoData);
        await selecionarFoto(rec.id);
      } else await selecionarFoto(null);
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

  /* ---------- Dados da Junta (janela) ---------- */
  function abrirFicha() {
    CAMPOS_FICHA.forEach(k => { $('#fi-' + k).value = ficha[k] || ''; });
    $('#ficha').showModal();
  }
  function guardarFicha() {
    CAMPOS_FICHA.forEach(k => { ficha[k] = $('#fi-' + k).value.trim(); });
    localStorage.setItem(GUARDAR_FICHA, JSON.stringify(ficha));
    state.ficha = ficha;
    if (!state.qr.texto && ficha.site) { state.qr.texto = ficha.site; }
    sincronizarCampos(); atualizar(true);
    toast('Dados da Junta guardados ✔');
  }

  /* ---------- atualizações do programa ---------- */
  function ligarAtualizacoes() {
    if (!api || !api.onAtualizacao) return;
    api.versao().then(v => { if (v) $('#versao').textContent = 'v' + v; });
    api.onAtualizacao(info => {
      const el = $('#atualizacao');
      if (info.estado === 'a-descarregar') {
        el.hidden = false;
        el.innerHTML = `⬇️ A descarregar a nova versão ${info.versao}…`;
      } else if (info.estado === 'pronta') {
        el.hidden = false;
        el.innerHTML = `✅ Nova versão ${info.versao} pronta. <button class="btn mini primary" id="btn-atualizar">Reiniciar e atualizar</button> <button class="btn mini" id="btn-depois">Depois</button>`;
        $('#btn-atualizar').onclick = () => api.instalarAtualizacao();
        $('#btn-depois').onclick = () => { el.hidden = true; toast('A atualização será instalada quando fechar o programa.'); };
      }
    });
  }

  /* ---------- eventos ---------- */
  function ligar() {
    $('#procura').addEventListener('input', desenharOcasioes);
    document.querySelectorAll('[data-campo]').forEach(el => {
      el.addEventListener('focus', () => { ultimoCampo = el; });
      el.addEventListener('input', () => { state.textos[el.dataset.campo] = el.value; avisoFicha(); atualizar(false); });
    });
    document.querySelectorAll('[data-c]').forEach(el => el.addEventListener('input', () => {
      state.campos = Object.assign({}, state.campos, { [el.dataset.c]: el.value }); atualizar(false);
    }));
    $('#chips').addEventListener('mousedown', e => e.preventDefault()); // não tirar o cursor do texto
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (b) inserirToken(b.dataset.t); };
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
    $('#foto-file').onchange = e => { if (e.target.files.length) adicionarFotos([...e.target.files]); e.target.value = ''; };
    $('#fotoY').oninput = e => { state.fotoY = +e.target.value; atualizar(false); };
    $('#qr-ativo').onchange = e => {
      state.qr = Object.assign({}, state.qr, { ativo: e.target.checked });
      if (state.qr.ativo && !state.qr.texto && ficha.site) state.qr.texto = ficha.site;
      sincronizarCampos(); atualizar(true);
      if (state.qr.ativo && !state.qr.texto) $('#qr-texto').focus();
    };
    $('#qr-texto').oninput = e => { state.qr = Object.assign({}, state.qr, { texto: e.target.value }); atualizar(false); };
    $('#qr-legenda').oninput = e => { state.qr = Object.assign({}, state.qr, { legenda: e.target.value }); atualizar(false); };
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
    $('#btn-copiar').onclick = e => exportar('copiar', e.currentTarget);
    $('#btn-guardar').onclick = guardarTrabalho;
    $('#btn-abrir').onclick = abrirTrabalho;
    $('#btn-ficha').onclick = abrirFicha;
    $('#link-ficha').onclick = e => { e.preventDefault(); abrirFicha(); };
    $('#ficha').addEventListener('close', () => { if ($('#ficha').returnValue === 'guardar') guardarFicha(); });
    // redesenhar quando o espaço da pré-visualização muda (janela, lembretes, etc.)
    let ultimoTam = '';
    new ResizeObserver(() => {
      const w = $('#preview-wrap'), t = w.clientWidth + 'x' + w.clientHeight;
      if (t !== ultimoTam) { ultimoTam = t; clearTimeout(tP); tP = setTimeout(desenharPreview, 80); }
    }).observe($('#preview-wrap'));
    document.addEventListener('keydown', e => {
      if (e.ctrlKey && e.key.toLowerCase() === 'p') { e.preventDefault(); exportar('print', $('#btn-imprimir')); }
      if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); guardarTrabalho(); }
    });
  }

  preencherSelects();
  desenharOcasioes();
  desenharLembretes();
  sincronizarCampos();
  ligar();
  ligarAtualizacoes();
  // recuperar a fotografia escolhida da última vez
  (state.fotoId ? selecionarFoto(state.fotoId) : desenharGaleria()).catch(() => {});
  document.fonts.ready.then(() => atualizar(true));
  atualizar(true);
  // primeira utilização: pedir os dados da Junta
  if (!localStorage.getItem(GUARDAR_FICHA)) setTimeout(() => { toast('Dica: preencha os 🏛️ Dados da Junta para os avisos ficarem completos.', 5000); }, 1500);
})();
