/* Lógica principal do programa.
   Serve os dois modos: "simples" (assistente passo a passo, ver simples.js)
   e "completo" (editor com todas as opções). */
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
  const GUARDAR_MODO = 'postais-cervaes:modo';
  const GUARDAR_IMPRESSORA = 'postais-cervaes:impressora';
  const GUARDAR_EDITAIS = 'postais-cervaes:editais'; // último número de edital usado em cada ano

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
      mostrarLogo: true, margem: true, folha: true, copias: 1,
      campos: { data: '', dataFim: '', hora: '', horaFim: '', local: '', numero: '', pontos: '', requerente: '', cc: '', nif: '', nascimento: '', residencia: '', finalidade: '', agregado: '' },
      qr: { ativo: false, texto: ficha.site || '', legenda: 'Siga-nos no Facebook' },
      fotoId: null, fotoY: 50,
      comNomes: false, nomes: '',
      trabalhoId: null,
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
  const listaNomes = () => (state.nomes || '').split('\n').map(n => n.trim()).filter(Boolean);
  const modoSimples = () => document.body.classList.contains('modo-simples');
  const comNome = () => state.comNomes ? window.POSTER.comPessoa(state, listaNomes()[0] || '') : state;

  /* ---------- numeração (editais e atestados têm séries próprias, por ano) ---------- */
  const CHAVE_SERIE = { editais: GUARDAR_EDITAIS, atestados: 'postais-cervaes:atestados' };
  const serieDe = o => (o && o.numerado === 'atestados' ? 'atestados' : 'editais');
  const serieAtual = () => serieDe(occ());
  function editaisUsados(serie = serieAtual()) { try { return JSON.parse(localStorage.getItem(CHAVE_SERIE[serie]) || '{}'); } catch (e) { return {}; } }
  function proximoNumero(serie = serieAtual()) { const a = new Date().getFullYear(); return `${(editaisUsados(serie)[a] || 0) + 1}/${a}`; }
  function lerNumero(t) { const m = /^\s*(\d+)\s*\/\s*(\d{4})\s*$/.exec(t || ''); return m ? { n: +m[1], ano: m[2] } : null; }
  function numeroUsado(t, serie = serieAtual()) { const x = lerNumero(t); return !!x && x.n <= (editaisUsados(serie)[x.ano] || 0); }
  function registarNumero(t, serie = serieAtual()) {
    const x = lerNumero(t); if (!x) return;
    const u = editaisUsados(serie);
    if (x.n > (u[x.ano] || 0)) { u[x.ano] = x.n; localStorage.setItem(CHAVE_SERIE[serie], JSON.stringify(u)); }
  }

  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- livro de registo dos documentos emitidos ---------- */
  const GUARDAR_REGISTO = 'postais-cervaes:registo';
  function registo() { try { return JSON.parse(localStorage.getItem(GUARDAR_REGISTO) || '[]'); } catch (e) { return []; } }
  function registarDocumento() {
    const o = occ(), c = state.campos || {};
    if (!o.numerado || !lerNumero(c.numero)) return;
    const serie = serieDe(o);
    const lista = registo().filter(r => !(r.serie === serie && r.numero === c.numero.trim()));
    lista.push({
      serie, numero: c.numero.trim(), data: new Date().toISOString(),
      tipo: window.POSTER.preencher(state.textos.titulo || o.nome, state).replace(/\*\*/g, ''),
      assunto: o.documento ? (c.requerente || '').trim() : window.POSTER.preencher(state.textos.subtitulo || '', state).replace(/\*\*/g, ''),
      finalidade: o.documento ? (c.finalidade || '').trim() : '',
    });
    try { localStorage.setItem(GUARDAR_REGISTO, JSON.stringify(lista)); } catch (e) { /* ignorar */ }
  }

  /* preencher os dados do requerente a partir da lista de pessoas */
  function usarPessoa(id) {
    const p = window.PESSOAS && window.PESSOAS.todas().find(x => x.id === id);
    if (!p) return;
    state.campos = Object.assign({}, state.campos, {
      requerente: p.nome || '', nascimento: p.nascimento || '',
      residencia: (p.morada || '').split('\n').map(l => l.trim()).filter(Boolean).join(', '),
    });
    marcarTrabalho();
    sincronizarCampos(); atualizar(false);
    toast('Dados de ' + p.nome + ' preenchidos ✔');
  }
  function opcoesPessoas() {
    const ps = window.PESSOAS ? window.PESSOAS.todas() : [];
    if (!ps.length) return '<option value="">(a lista de pessoas está vazia)</option>';
    return '<option value="">Escolher da lista de pessoas…</option>' + ps.map(p => `<option value="${esc(p.id)}">${esc(p.nome)}</option>`).join('');
  }

  function persist() {
    const copy = Object.assign({}, state);
    delete copy.logo; delete copy.foto; delete copy.ficha; delete copy.nomeAtual;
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

  /* =========================================================
     DESFAZER / REFAZER
     ========================================================= */
  const historico = [];
  let posHist = -1, aRestaurar = false, tHist;
  function instantaneo() {
    const c = Object.assign({}, state);
    delete c.logo; delete c.foto; delete c.ficha; delete c.nomeAtual;
    return JSON.stringify(c);
  }
  function registarAgora() {
    const snap = instantaneo();
    if (historico[posHist] === snap) return;
    historico.splice(posHist + 1);
    historico.push(snap);
    if (historico.length > 60) historico.shift();
    posHist = historico.length - 1;
    botoesHistorico();
  }
  function registarHistorico() {
    if (aRestaurar) return;
    clearTimeout(tHist);
    tHist = setTimeout(registarAgora, 450);
  }
  function botoesHistorico() {
    document.querySelectorAll('[data-acao=desfazer]').forEach(b => { b.disabled = posHist <= 0; });
    document.querySelectorAll('[data-acao=refazer]').forEach(b => { b.disabled = posHist >= historico.length - 1; });
  }
  async function irPara(pos) {
    if (pos < 0 || pos >= historico.length) return;
    aRestaurar = true;
    posHist = pos;
    const antesFoto = state.fotoId;
    const s = JSON.parse(historico[pos]);
    state = Object.assign(s, { logo: state.logo, ficha, foto: state.foto });
    if (s.fotoId !== antesFoto) await selecionarFoto(s.fotoId, true);
    sincronizarCampos(); desenharOcasioes();
    atualizar(true);
    aRestaurar = false;
    botoesHistorico();
  }
  function desfazer() { clearTimeout(tHist); registarAgora(); irPara(posHist - 1); }
  function refazer() { clearTimeout(tHist); irPara(posHist + 1); }

  /* =========================================================
     TRABALHOS RECENTES (guardados sozinhos)
     ========================================================= */
  let tRecente;
  function marcarTrabalho() { // chamado quando o utilizador muda algo a sério
    if (!state.trabalhoId) state.trabalhoId = 't' + Date.now().toString(36);
    clearTimeout(tRecente);
    tRecente = setTimeout(guardarRecente, 1500);
  }
  function gravarJa() { // antes de mudar de trabalho, gravar o anterior
    if (tRecente) { clearTimeout(tRecente); tRecente = null; return guardarRecente(); }
    return Promise.resolve();
  }
  async function guardarRecente() {
    tRecente = null;
    if (!state.trabalhoId || !window.TRABALHOS) return;
    try { await window.TRABALHOS.guardar({ id: state.trabalhoId, state: JSON.parse(instantaneo()) }); } catch (e) { /* ignorar */ }
  }
  async function abrirRecente(rec) {
    gravarJa();
    state = Object.assign(estadoInicial(rec.state.ocasiao), rec.state, { logo: state.logo, ficha, foto: state.foto });
    if (!OCASIOES.some(o => o.id === state.ocasiao)) state.ocasiao = 'livre';
    await selecionarFoto(state.fotoId, true);
    state.nomeAtual = listaNomes()[0] || '';
    sincronizarCampos(); desenharOcasioes(); atualizar(true);
  }

  /* =========================================================
     OCASIÕES (editor completo)
     ========================================================= */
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
        const { dt, badge } = infoData(o, hoje);
        b.innerHTML = `${iconeOcasiao(o)}<span class="nm">${o.nome}<span class="dt">${dt}${badge}</span></span>`;
        b.onclick = () => escolherOcasiao(o.id);
        div.appendChild(b);
      });
      nav.appendChild(div);
    });
  }
  function infoData(o, hoje) {
    let dt = o.data || 'aviso', badge = '', faltam = null;
    if (o.quando) {
      const d = DADOS.dataOcasiao(o, hoje);
      faltam = Math.round((d - hoje) / 86400000);
      dt = DADOS.dataExtenso(d);
      if (faltam <= 30) badge = `<em class="badge${faltam <= 7 ? ' hot' : ''}">${quandoTexto(faltam)}</em>`;
    }
    return { dt, badge, faltam };
  }
  function iconeOcasiao(o, cls = 'ic') {
    const ic = o.hero === 'logo' ? '<img src="assets/brasao.png" alt="">' : window.DECOR.icon(o.hero);
    const p = o.paleta;
    return `<span class="${cls}" style="--c1:${p.c1};--c2:${p.c2};--c3:${p.c3};--paper:#fff;--ink:#333;--c1-deep:${p.dark};--ic-bg:${p.bg};--e1:${p.c1};--e2:#1f5fa8;--e3:#2e8b3e;--e4:#e6a700;--ek:#222">${ic}</span>`;
  }

  function escolherOcasiao(id, opts = {}) {
    if (opts.novo) gravarJa();
    const novo = estadoInicial(id);
    // manter as preferências gerais e os dados já escritos
    ['formato', 'modo', 'escala', 'mostrarLogo', 'margem', 'folha', 'logo', 'ficha', 'campos', 'qr', 'fotoId', 'foto', 'fotoY', 'comNomes', 'nomes', 'copias', 'trabalhoId']
      .forEach(k => { novo[k] = state[k]; });
    if (opts.novo) { // trabalho novo: começa limpo (só ficam o tamanho, as cores e o logótipo)
      novo.trabalhoId = null;
      novo.comNomes = false; novo.nomes = '';
      novo.campos = estadoInicial(id).campos;
      if (state.foto) URL.revokeObjectURL(state.foto);
      novo.foto = null; novo.fotoId = null; novo.fotoY = 50; fotoAtual = null;
      novo.qr = Object.assign({}, state.qr, { ativo: false });
    }
    const o = OCASIOES.find(x => x.id === id) || OCASIOES[0];
    novo.campos = Object.assign({}, novo.campos);
    if (o.campos) Object.entries(o.campos).forEach(([k, v]) => { if (!novo.campos[k]) novo.campos[k] = v; });
    if (o.formato && opts.novo && FORMATOS.some(f => f.id === o.formato)) novo.formato = o.formato;
    if (o.numerado) { // cada série (editais / atestados) tem a sua numeração
      const serie = serieDe(o);
      if (!novo.campos.numero || novo.campos.serie !== serie || numeroUsado(novo.campos.numero, serie)) novo.campos.numero = proximoNumero(serie);
      novo.campos.serie = serie;
    }
    state = novo;
    if (opts.novo) desenharGaleria();
    if (state.comNomes) acrescentarSaudacao();
    state.nomeAtual = listaNomes()[0] || '';
    sincronizarCampos();
    desenharOcasioes();
    atualizar(true);
  }

  /* ---------- lembretes do calendário (editor completo) ---------- */
  let lembretesFechados = false;
  function desenharLembretes() {
    const box = $('#lembretes');
    box.innerHTML = '';
    if (lembretesFechados) return;
    DADOS.proximas(21).slice(0, 2).forEach(({ o, data, faltam }) => {
      const el = document.createElement('div');
      el.className = 'lembrete';
      const quando = faltam === 0 ? `Hoje é ${o.nome}!` : faltam === 1 ? `Amanhã é ${o.nome}` : `Faltam <b>${faltam} dias</b> para ${o.nome}`;
      el.innerHTML = `<span class="lb-ic">🗓️</span><span class="lb-t">${quando} <small>· ${DADOS.dataExtenso(data, { semana: true })}</small></span>
        <button class="btn mini primary" data-a="postal">Fazer postal</button>
        ${o.feriado ? '<button class="btn mini" data-a="aviso" title="Prepara o aviso de serviços encerrados com a data do feriado">Aviso de fecho</button>' : ''}
        <button class="lb-x" title="Esconder" data-a="fechar">×</button>`;
      el.onclick = e => {
        const a = e.target.dataset.a;
        if (a === 'postal') escolherOcasiao(o.id, { novo: true });
        if (a === 'aviso') avisoEncerramento(o);
        if (a === 'fechar') { lembretesFechados = true; desenharLembretes(); }
      };
      box.appendChild(el);
    });
    lembreteAniversarios(box);
  }
  // lembrete de aniversários (lista de pessoas)
  function lembreteAniversarios(box) {
    if (!window.PESSOAS) return;
    const ans = window.PESSOAS.aniversarios(7);
    if (!ans.length) return;
    const el = document.createElement('div');
    el.className = 'lembrete aniv';
    const nomes = ans.slice(0, 3).map(a => `${a.p.nome} (${a.idade}, ${a.faltam === 0 ? 'hoje' : a.faltam === 1 ? 'amanhã' : 'daqui a ' + a.faltam + ' dias'})`).join(', ');
    el.innerHTML = `<span class="lb-ic">🎂</span><span class="lb-t">Aniversários: ${window.POSTER.esc(nomes)}${ans.length > 3 ? ` e mais ${ans.length - 3}` : ''}</span>
      <button class="btn mini primary" data-a="aniv">Fazer ${ans.length === 1 ? 'o postal' : 'os ' + ans.length + ' postais'}</button>`;
    el.querySelector('[data-a=aniv]').onclick = () => fazerAniversarios(ans);
    box.appendChild(el);
  }
  // postais de aniversário para uma lista [{ p, idade }]
  function fazerAniversarios(lista) {
    escolherOcasiao('aniversario', { novo: true });
    state.comNomes = true;
    state.nomes = lista.map(x => window.PESSOAS.linhaComIdade(x.p, x.idade)).join('\n');
    aplicarFrase(lista.every(x => x.idade >= 100) ? 2 : 1);
    state.nomeAtual = listaNomes()[0] || '';
    sincronizarCampos(); atualizar(true);
  }
  // juntar pessoas da lista aos nomes do postal
  function juntarPessoas(min) {
    if (!window.PESSOAS || !window.PESSOAS.todas().length) {
      toast('A lista de pessoas está vazia. Abra "👥 Pessoas da freguesia" para a preencher.', 4000);
      window.PESSOAS && window.PESSOAS.abrir();
      return;
    }
    const novos = window.PESSOAS.comIdadeMinima(min).map(p => p.nome);
    if (!novos.length) { toast(`Não há pessoas com ${min} anos ou mais na lista (ou falta a data de nascimento).`, 4000); return; }
    const atuais = listaNomes();
    const vistos = new Set(atuais.map(n => window.POSTER.pessoaDeLinha(n).nome.toLowerCase()));
    const junta = novos.filter(n => !vistos.has(n.toLowerCase()));
    if (!state.comNomes) ativarNomes(true);
    setNomes(atuais.concat(junta).join('\n'));
    sincronizarCampos(); atualizar(true);
    toast(`✔ ${junta.length} ${junta.length === 1 ? 'nome juntado' : 'nomes juntados'}` + (novos.length > junta.length ? ` (${novos.length - junta.length} já estavam)` : ''));
  }

  function avisoEncerramento(o) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    let d = DADOS.dataOcasiao(o, hoje);
    if (o.feriadoData) { // p.ex. Passagem de Ano: o feriado é a 1 de janeiro
      const [mm, dd] = o.feriadoData.split('-').map(Number);
      d = new Date(d.getFullYear() + (mm < d.getMonth() + 1 ? 1 : 0), mm - 1, dd);
    }
    escolherOcasiao('encerrado', { novo: true });
    state.campos = Object.assign({}, state.campos, { data: isoDe(d), dataFim: '' });
    state.textos.subtitulo = `Feriado · ${o.nome.split(' — ').pop()}`;
    marcarTrabalho();
    sincronizarCampos(); atualizar(true);
    toast('Aviso preparado com a data do feriado ✔');
  }

  /* ---------- campos (editor completo) ---------- */
  function preencherSelects() {
    $('#paleta').innerHTML = PALETAS.map(p => `<option value="${p.id}">${p.nome}</option>`).join('');
    $('#fonte').innerHTML = FONTES.map(f => `<option value="${f.id}">${f.nome}</option>`).join('');
    $('#formatos').innerHTML = FORMATOS.map(f => `<button data-f="${f.id}" title="${f.nome} (${f.w}×${f.h} mm)">${f.curto}</button>`).join('');
    const chips = ['data', 'data fim', 'hora', 'hora fim', 'local', 'número', 'pontos', 'nome', 'idade', 'requerente', 'cc', 'nif', 'nascimento', 'residência', 'finalidade', 'agregado', 'telefone', 'email', 'morada', 'horário', 'presidente', 'hoje'];
    $('#chips').innerHTML = chips.map(c => `<button class="chip" data-t="[${c}]">[${c}]</button>`).join('');
  }

  function sincronizarCampos() {
    const o = occ();
    $('#frases').innerHTML = o.frases.map((f, i) => `<option value="${i}">${i + 1}. ${f.titulo}${f.subtitulo ? ' — ' + f.subtitulo : ''}</option>`).join('');
    $('#frases').value = String(state.frase || 0);
    document.querySelectorAll('[data-campo]').forEach(el => { if (document.activeElement !== el) el.value = state.textos[el.dataset.campo] || ''; });
    document.querySelectorAll('[data-c]').forEach(el => { if (document.activeElement !== el) el.value = (state.campos || {})[el.dataset.c] || ''; });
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
    $('#nomes-ativo').checked = !!state.comNomes;
    $('#nomes-opcoes').hidden = !state.comNomes;
    if (document.activeElement !== $('#nomes')) $('#nomes').value = state.nomes || '';
    $('#nomes-conta').textContent = contaNomes();
    $('#copias').value = state.copias || 1;
    $('#copias-wrap').hidden = !!state.comNomes;
    document.querySelectorAll('#formatos button').forEach(b => b.classList.toggle('on', b.dataset.f === state.formato));
    document.querySelectorAll('#modos button').forEach(b => b.classList.toggle('on', b.dataset.modo === state.modo));
    const f = fmt();
    $('#folha-wrap').style.display = f.folha ? '' : 'none';
    if (f.folha) $('#folha-txt').textContent = `Imprimir ${f.folha.cols * f.folha.rows} postais por folha A4 (com linhas de corte)`;
    avisoFicha();
    const prox = proximoNumero();
    const qual = serieAtual() === 'atestados' ? 'atestados e declarações' : 'editais';
    document.querySelectorAll('.num-hint').forEach(h => { h.textContent = `Próximo número livre (${qual}): ${prox}. Fica registado quando imprimir ou guardar.`; });
    document.querySelectorAll('.sel-pessoa').forEach(s => { if (document.activeElement !== s) s.innerHTML = opcoesPessoas(); });
    const usa = camposUsados();
    $('#c-doc').hidden = !(usa.requerente || usa.cc || usa.nif || usa.nascimento || usa.residencia || usa.finalidade || usa.agregado);
    if (window.SIMPLES) window.SIMPLES.sincronizar();
  }
  function contaNomes() {
    const n = listaNomes().length;
    return n ? `${n} ${n === 1 ? 'postal' : 'postais'}, um para cada pessoa` : 'Ainda não escreveu nenhum nome';
  }

  function fichaEmFalta() {
    const usaFicha = /\[(telefone|e-?mail|morada|hor[aá]rio|presidente)\]/i.test(Object.values(state.textos).join(' ')) || occ().aviso;
    return !!usaFicha && !ficha.telefone && !ficha.presidente;
  }
  function avisoFicha() { $('#ficha-aviso').hidden = !fichaEmFalta(); }

  // quais perguntas (dia, hora, local) o texto precisa
  function camposUsados() {
    const t = Object.values(state.textos).join(' ').toLowerCase();
    return {
      data: t.includes('[data]'), dataFim: t.includes('[data fim]'),
      hora: t.includes('[hora]'), horaFim: t.includes('[hora fim]'),
      local: t.includes('[local]'),
      numero: /\[(número|numero|n\.º)\]/.test(t), pontos: /\[(pontos|ordem de trabalhos)\]/.test(t),
      requerente: t.includes('[requerente]'), cc: t.includes('[cc]'), nif: t.includes('[nif]'),
      nascimento: t.includes('[nascimento]'), residencia: /\[resid[eê]ncia\]/.test(t),
      finalidade: t.includes('[finalidade]'), agregado: t.includes('[agregado]'),
    };
  }

  function aplicarFrase(i) {
    const fr = occ().frases[i];
    if (!fr) return;
    state.frase = i;
    Object.assign(state.textos, { titulo: fr.titulo, subtitulo: fr.subtitulo, mensagem: fr.mensagem });
    if (state.comNomes) acrescentarSaudacao();
    marcarTrabalho();
    sincronizarCampos();
    atualizar(true);
  }
  function mudarFrase(dir) {
    const n = occ().frases.length;
    aplicarFrase(((state.frase || 0) + dir + n) % n);
  }

  /* ---------- postais com nome ---------- */
  function acrescentarSaudacao() {
    if (!/\[nome\]/i.test(Object.values(state.textos).join(' '))) state.textos.mensagem = 'Caro(a) [nome],\n' + (state.textos.mensagem || '');
  }
  function tirarSaudacao() {
    state.textos.mensagem = (state.textos.mensagem || '').replace(/^Caro\(a\) \[nome\],\n/, '');
  }
  function ativarNomes(ativo) {
    state.comNomes = ativo;
    if (ativo) acrescentarSaudacao(); else tirarSaudacao();
    state.nomeAtual = listaNomes()[0] || '';
    marcarTrabalho();
    sincronizarCampos(); atualizar(true);
  }
  function setNomes(txt) {
    state.nomes = txt;
    state.nomeAtual = listaNomes()[0] || '';
    $('#nomes-conta').textContent = contaNomes();
    if (window.SIMPLES) window.SIMPLES.sincronizar();
    marcarTrabalho();
    atualizar(false);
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
    setTexto(el.dataset.campo, el.value);
  }

  function setTexto(campo, valor) {
    state.textos[campo] = valor;
    marcarTrabalho();
    avisoFicha();
    sincronizarCampos();
    atualizar(false);
  }
  function setCampo(k, v) {
    state.campos = Object.assign({}, state.campos, { [k]: v });
    marcarTrabalho();
    if (window.SIMPLES) window.SIMPLES.sincronizar();
    atualizar(false);
  }

  /* =========================================================
     DESENHAR
     ========================================================= */
  // aviso quando a letra fica muito pequena
  function avisoTexto(r) {
    const pequeno = !!(r && r.k < 0.62);
    document.querySelectorAll('.aviso-texto').forEach(a => { a.hidden = !pequeno; });
  }
  // desenha o cartaz num elemento, cabendo em maxW × maxH
  function desenharEm(el, maxW, maxH, opts = {}) {
    const f = fmt();
    const s = Math.min(maxW / f.w, maxH / f.h);
    const w = Math.max(40, Math.floor(f.w * s)), h = Math.max(40, Math.floor(f.h * s));
    el.dataset.size = `width:${w}px;height:${h}px`;
    const r = window.POSTER.build(el, comNome(), opts);
    if (opts.principal) {
      el.classList.add('editavel');
      avisoTexto(r);
      window.POSTER.whenReady(el).then(() => avisoTexto(window.POSTER.autoFit(el)));
    }
    return r;
  }

  const preview = $('#preview');
  function desenharPreview() {
    if (aEditar) return;
    const wrap = $('#preview-wrap');
    desenharEm(preview, wrap.clientWidth - 20, wrap.clientHeight - 20, { principal: true });
  }
  // miniaturas de modelos (servem os dois modos)
  function desenharMiniaturas(box, H, aoEscolher) {
    const f = fmt();
    const W = Math.round(H * f.w / f.h);
    box.innerHTML = '';
    Object.entries(LAYOUTS).forEach(([id, L]) => {
      if (id === 'edital' && !occ().aviso && state.layout !== 'edital') return; // o edital é só para documentos oficiais
      const d = document.createElement('div');
      d.className = 'lay' + (id === state.layout ? ' on' : '');
      d.dataset.id = id;
      const p = document.createElement('div');
      p.dataset.size = `width:${W}px;height:${H}px`;
      d.appendChild(p);
      d.insertAdjacentHTML('beforeend', `<span>${L.nome}</span>`);
      d.onclick = () => { state.layout = id; marcarTrabalho(); atualizar(true); if (aoEscolher) aoEscolher(id); };
      box.appendChild(d);
      window.POSTER.build(p, comNome(), { layout: id });
    });
    const sel = box.querySelector('.lay.on');
    if (sel && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, sel.offsetLeft - box.clientWidth / 2 + sel.clientWidth / 2);
  }
  // mini-cartaz de um estado qualquer (página inicial, recentes)
  function desenharMini(el, st, H) {
    const f = FORMATOS.find(x => x.id === st.formato) || FORMATOS[0];
    el.dataset.size = `width:${Math.round(H * f.w / f.h)}px;height:${H}px`;
    const base = { logo: state.logo, ficha, mostrarLogo: true, escala: 100, paleta: 'auto', fonte: 'auto', modo: 'cor', campos: {}, qr: {} };
    const s = Object.assign(base, st);
    const s2 = s.comNomes ? window.POSTER.comPessoa(s, (s.nomes || '').split('\n').map(n => n.trim()).filter(Boolean)[0] || '') : s;
    window.POSTER.build(el, s2);
  }

  let tP, tM;
  function atualizar(tudo) {
    persist();
    registarHistorico();
    if (modoSimples()) { if (window.SIMPLES) window.SIMPLES.atualizar(tudo); return; }
    clearTimeout(tP); clearTimeout(tM);
    tP = setTimeout(desenharPreview, 60);
    tM = setTimeout(() => desenharMiniaturas($('#layouts'), 120), tudo ? 80 : 450);
    document.querySelectorAll('#layouts .lay').forEach(d => d.classList.toggle('on', d.dataset.id === state.layout));
  }

  /* =========================================================
     ESCREVER DIRETAMENTE NO CARTAZ
     ========================================================= */
  let aEditar = null;
  function serializar(no) {
    let t = '';
    no.childNodes.forEach(n => {
      if (n.nodeType === 3) t += n.textContent;
      else if (n.nodeName === 'BR') t += '\n';
      else if (n.nodeName === 'B' || n.nodeName === 'STRONG') t += '**' + serializar(n) + '**';
      else if (n.nodeName === 'DIV' || n.nodeName === 'P') t += (t && !t.endsWith('\n') ? '\n' : '') + serializar(n) + '\n';
      else t += serializar(n);
    });
    return t;
  }
  function lerTextoEditado(el, campo) {
    let t = serializar(el).replace(/\u00a0/g, ' ');
    if (campo !== 'mensagem') return t.replace(/\s*\n\s*/g, ' ').trim();
    return t.replace(/\n+$/, '').replace(/\n{3,}/g, '\n\n');
  }
  function ligarEdicao(poster, aoPedirCampo) {
    poster.addEventListener('click', e => {
      const alvo = e.target.closest('[data-edit]');
      if (!alvo || aEditar) return;
      const campo = alvo.dataset.edit;
      const bruto = state.textos[campo] || '';
      if (/\[[^\]]+\]/.test(bruto)) { // tem partes automáticas: editar na caixa
        aoPedirCampo(campo);
        toast('Este texto tem partes automáticas (data, hora, nome…). Altere-o na caixa de texto.', 3800);
        return;
      }
      aEditar = { el: alvo, campo, poster };
      alvo.contentEditable = 'true';
      alvo.spellcheck = true;
      alvo.classList.add('a-editar');
      poster.classList.add('em-edicao');
      alvo.focus();
      const r = document.caretRangeFromPoint && document.caretRangeFromPoint(e.clientX, e.clientY);
      if (r) { const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    });
    poster.addEventListener('input', () => {
      if (!aEditar) return;
      state.textos[aEditar.campo] = lerTextoEditado(aEditar.el, aEditar.campo);
      marcarTrabalho(); persist(); registarHistorico();
      document.querySelectorAll(`[data-campo="${aEditar.campo}"]`).forEach(el => { el.value = state.textos[aEditar.campo]; });
    });
    poster.addEventListener('keydown', e => {
      if (!aEditar) return;
      if (e.key === 'Escape' || (e.key === 'Enter' && aEditar.campo !== 'mensagem')) { e.preventDefault(); aEditar.el.blur(); return; }
      if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); }
    });
    poster.addEventListener('paste', e => {
      if (!aEditar) return;
      e.preventDefault();
      document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
    });
    poster.addEventListener('focusout', () => {
      if (!aEditar) return;
      aEditar.poster.classList.remove('em-edicao');
      aEditar = null;
      sincronizarCampos();
      atualizar(true);
    });
  }

  /* =========================================================
     LOGÓTIPO E FOTOGRAFIAS
     ========================================================= */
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

  let fotoAtual = null; // { id, blob }
  async function selecionarFoto(id, semDesenhar) {
    if (state.foto) URL.revokeObjectURL(state.foto);
    state.foto = null; fotoAtual = null; state.fotoId = null;
    if (id) {
      try {
        const rec = await window.FOTOS.obter(id);
        if (rec) { fotoAtual = rec; state.fotoId = id; state.foto = window.FOTOS.blobURL(rec.blob); }
      } catch (e) { /* sem fotografia */ }
    }
    $('#foto-opcoes').hidden = !state.foto;
    desenharGaleria();
    if (!semDesenhar) { marcarTrabalho(); atualizar(true); }
  }
  async function desenharGaleria() {
    const caixas = [$('#galeria'), $('#s-galeria')].filter(Boolean);
    let fotos = [];
    try { fotos = await window.FOTOS.todas(); } catch (e) { /* sem IndexedDB */ }
    caixas.forEach(g => {
      g.innerHTML = '';
      const sem = document.createElement('button');
      sem.className = 'ft none' + (!state.fotoId ? ' on' : '');
      sem.innerHTML = '<span>Sem<br>fotografia</span>';
      sem.onclick = () => selecionarFoto(null);
      g.appendChild(sem);
      fotos.forEach(f => {
        const b = document.createElement('div');
        b.className = 'ft' + (f.id === state.fotoId ? ' on' : '');
        b.innerHTML = `<img src="${window.FOTOS.blobURL(f.mini)}" alt=""><button class="ft-x" title="Apagar esta fotografia">×</button>`;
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
    });
  }
  async function adicionarFotos(files) {
    let ultima = null;
    toast('A preparar a fotografia…');
    for (const file of files) {
      try { ultima = await window.FOTOS.adicionar(file); } catch (e) { toast('Não foi possível abrir ' + file.name); }
    }
    if (ultima) {
      await selecionarFoto(ultima.id, true);
      if (!['foto', 'moderno', 'festivo', 'noite', 'destaque', 'minimal'].includes(state.layout)) state.layout = 'foto';
      marcarTrabalho(); atualizar(true);
      toast('Fotografia adicionada ✔');
    }
  }

  /* =========================================================
     EXPORTAR / IMPRIMIR
     ========================================================= */
  function nomeFicheiro(ext) {
    const titulo = window.POSTER.preencher(state.textos.titulo || '', comNome());
    const base = `${occ().nome} - ${titulo} - ${fmt().nome}`
      .replace(/[\\/:*?"<>|—[\]]+/g, ' ').replace(/\s+/g, ' ').trim();
    return `${base}.${ext}`;
  }
  async function estadoParaExportar() {
    const s = Object.assign({}, state, { ficha });
    if (fotoAtual) s.foto = await window.FOTOS.blobParaDataURL(fotoAtual.blob);
    return s;
  }
  /* tipo: print | pdf | png | copiar.  extra: { direto, impressora } */
  async function exportar(tipo, botao, extra = {}) {
    const f = fmt();
    const copiar = tipo === 'copiar';
    const modo = copiar ? 'png' : tipo;
    const nomes = state.comNomes ? listaNomes() : [];
    if (state.comNomes && !nomes.length) { toast('Escreva primeiro os nomes das pessoas (um por linha).', 3500); return; }
    const txt = botao ? botao.innerHTML : '';
    if (botao) { botao.disabled = true; botao.textContent = 'A preparar…'; }
    try {
      marcarTrabalho();
      const job = Object.assign({
        modo, copiar, state: await estadoParaExportar(), formato: f, nomes,
        folha: modo !== 'png' && !!f.folha && state.folha,
        margem: modo === 'png' ? 0 : (state.margem ? 5 : 0),
        longo: copiar ? 1600 : 2400,
        nome: nomeFicheiro(modo === 'png' ? 'png' : 'pdf'),
        cor: state.modo === 'cor',
        copias: nomes.length ? 1 : (state.copias || 1),
      }, extra);
      if (!api) { // modo de teste no navegador
        window.open('render.html#' + encodeURIComponent(JSON.stringify(job)));
        return { ok: true };
      }
      const r = await api.exportar(job);
      if (r && r.ok && occ().numerado) { registarNumero(state.campos && state.campos.numero); registarDocumento(); }
      if (r && r.ok && r.copiado) toast('Imagem copiada ✔ Agora é só colar (Ctrl+V) no WhatsApp ou Facebook.', 4500);
      else if (r && r.ok && r.caminho) toast('Guardado em: ' + r.caminho, 3500);
      else if (r && r.ok) toast('Enviado para a impressora ✔', 3000);
      else if (r && r.erro) toast('Não foi possível: ' + r.erro, 4500);
      return r;
    } catch (e) {
      toast('Erro: ' + e.message);
      return { ok: false, erro: e.message };
    } finally {
      if (botao) { botao.disabled = false; botao.innerHTML = txt; }
    }
  }
  async function listarImpressoras() {
    if (!api || !api.impressoras) return [];
    try { return await api.impressoras(); } catch (e) { return []; }
  }

  async function guardarTrabalhoFicheiro() {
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
      gravarJa();
      const est = Object.assign({}, d.estado); delete est.foto; delete est.ficha;
      state = Object.assign(estadoInicial(est.ocasiao), est, { ficha, foto: null, logo: state.logo, trabalhoId: null });
      if (!OCASIOES.some(o => o.id === state.ocasiao)) state.ocasiao = 'livre';
      if (d.fotoData) {
        const rec = await window.FOTOS.adicionar(d.fotoData);
        await selecionarFoto(rec.id, true);
      } else await selecionarFoto(null, true);
      state.nomeAtual = listaNomes()[0] || '';
      marcarTrabalho();
      sincronizarCampos(); desenharOcasioes(); atualizar(true);
      if (window.SIMPLES) window.SIMPLES.irPara('editar');
      toast('Trabalho aberto ✔');
    } catch (e) { toast('Não foi possível abrir: ' + e.message); }
  }
  async function abrirTrabalhoFicheiro() {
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

  /* =========================================================
     VER NA PORTA (cartaz afixado, à escala real)
     ========================================================= */
  function verNaPorta() {
    const dlg = $('#porta');
    const f = fmt();
    const cena = $('#porta-cena');
    dlg.showModal();
    const portaH = Math.min(window.innerHeight * 0.72, 720);
    const pxPorMm = portaH / 2100; // porta com 2,10 m de altura
    cena.style.setProperty('--porta-h', portaH + 'px');
    cena.style.setProperty('--zoom', 1);
    $('#porta-zoom').value = 1;
    const el = $('#porta-cartaz');
    el.dataset.size = `width:${Math.round(f.w * pxPorMm)}px;height:${Math.round(f.h * pxPorMm)}px`;
    window.POSTER.build(el, comNome());
  }

  /* =========================================================
     DADOS DA JUNTA (janela)
     ========================================================= */
  function abrirFicha() {
    CAMPOS_FICHA.forEach(k => { $('#fi-' + k).value = ficha[k] || ''; });
    $('#ficha').showModal();
  }
  function guardarFicha() {
    CAMPOS_FICHA.forEach(k => { ficha[k] = $('#fi-' + k).value.trim(); });
    localStorage.setItem(GUARDAR_FICHA, JSON.stringify(ficha));
    state.ficha = ficha;
    if (!state.qr.texto && ficha.site) state.qr.texto = ficha.site;
    sincronizarCampos(); atualizar(true);
    toast('Dados da Junta guardados ✔');
  }

  /* ---------- atualizações do programa ---------- */
  function ligarAtualizacoes() {
    if (!api || !api.onAtualizacao) return;
    api.versao().then(v => { if (v) document.querySelectorAll('.versao').forEach(e => { e.textContent = 'v' + v; }); });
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

  /* ---------- modo simples / completo ---------- */
  function mudarModo(simples) {
    document.body.classList.toggle('modo-simples', simples);
    document.body.classList.toggle('modo-avancado', !simples);
    localStorage.setItem(GUARDAR_MODO, simples ? 'simples' : 'avancado');
    sincronizarCampos(); desenharOcasioes();
    if (simples && window.SIMPLES) window.SIMPLES.entrar();
    atualizar(true);
  }

  /* =========================================================
     EVENTOS
     ========================================================= */
  function setQR(mud, leve) {
    state.qr = Object.assign({}, state.qr, mud);
    if (state.qr.ativo && !state.qr.texto && ficha.site) state.qr.texto = ficha.site;
    marcarTrabalho();
    if (!leve) sincronizarCampos();
    atualizar(!leve);
  }
  function setFormato(id) { state.formato = id; marcarTrabalho(); sincronizarCampos(); atualizar(true); }
  function setModoCor(m) { state.modo = m; marcarTrabalho(); sincronizarCampos(); atualizar(true); }

  function ligar() {
    $('#procura').addEventListener('input', desenharOcasioes);
    document.querySelectorAll('[data-campo]').forEach(el => {
      el.addEventListener('focus', () => { ultimoCampo = el; });
      el.addEventListener('input', () => setTexto(el.dataset.campo, el.value));
    });
    document.querySelectorAll('[data-c]').forEach(el => el.addEventListener('input', () => setCampo(el.dataset.c, el.value)));
    document.querySelectorAll('[data-pessoa]').forEach(el => el.addEventListener('change', () => { if (el.value) usarPessoa(el.value); el.value = ''; }));
    document.querySelectorAll('[data-qr-contactos]').forEach(b => b.addEventListener('click', () => {
      setQR({ ativo: true, texto: '[contactos]', legenda: 'Guarde o contacto da Junta no telemóvel' });
      if (!ficha.telefone && !ficha.email) toast('Preencha os Dados da Junta (telefone e e-mail) para o código ficar completo.', 4500);
      else toast('Código QR com os contactos da Junta ✔');
    }));
    $('#chips').addEventListener('mousedown', e => e.preventDefault()); // não tirar o cursor do texto
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (b) inserirToken(b.dataset.t); };
    $('#frases').addEventListener('change', e => aplicarFrase(+e.target.value));
    $('#btn-proxima').onclick = () => mudarFrase(1);
    $('#paleta').onchange = e => { state.paleta = e.target.value; marcarTrabalho(); atualizar(true); };
    $('#fonte').onchange = e => { state.fonte = e.target.value; marcarTrabalho(); atualizar(true); };
    $('#escala').oninput = e => { state.escala = +e.target.value; $('#escala-v').textContent = state.escala + '%'; atualizar(false); };
    $('#btn-baralhar').onclick = () => { state.variacao = (state.variacao || 0) + 1; atualizar(true); };
    $('#mostrar-logo').onchange = e => { state.mostrarLogo = e.target.checked; atualizar(true); };
    $('#margem').onchange = e => { state.margem = e.target.checked; persist(); };
    $('#folha').onchange = e => { state.folha = e.target.checked; persist(); };
    $('#copias').oninput = e => { state.copias = Math.max(1, Math.min(99, +e.target.value || 1)); persist(); };
    $('#btn-logo').onclick = () => $('#logo-file').click();
    $('#logo-file').onchange = e => { if (e.target.files[0]) carregarLogo(e.target.files[0]); e.target.value = ''; };
    $('#btn-logo-repor').onclick = () => { state.logo = null; localStorage.removeItem(GUARDAR_LOGO); atualizar(true); toast('Brasão de Cervães reposto'); };
    $('#foto-file').onchange = e => { if (e.target.files.length) adicionarFotos([...e.target.files]); e.target.value = ''; };
    $('#fotoY').oninput = e => { state.fotoY = +e.target.value; atualizar(false); };
    $('#qr-ativo').onchange = e => setQR({ ativo: e.target.checked });
    $('#qr-texto').oninput = e => setQR({ texto: e.target.value }, true);
    $('#qr-legenda').oninput = e => setQR({ legenda: e.target.value }, true);
    $('#nomes-ativo').onchange = e => ativarNomes(e.target.checked);
    $('#nomes').oninput = e => setNomes(e.target.value);
    $('#formatos').onclick = e => { const b = e.target.closest('button'); if (b) setFormato(b.dataset.f); };
    $('#modos').onclick = e => { const b = e.target.closest('button'); if (b) setModoCor(b.dataset.modo); };
    $('#btn-novo').onclick = () => { const s = state.frase || 0; escolherOcasiao(state.ocasiao); aplicarFrase(s); toast('Textos repostos'); };
    $('#btn-imprimir').onclick = e => exportar('print', e.currentTarget);
    $('#btn-pdf').onclick = e => exportar('pdf', e.currentTarget);
    $('#btn-png').onclick = e => exportar('png', e.currentTarget);
    $('#btn-copiar').onclick = e => exportar('copiar', e.currentTarget);
    $('#btn-porta').onclick = verNaPorta;
    $('#btn-guardar').onclick = guardarTrabalhoFicheiro;
    $('#btn-abrir').onclick = abrirTrabalhoFicheiro;
    document.querySelectorAll('[data-acao=ficha]').forEach(b => { b.onclick = e => { e.preventDefault(); abrirFicha(); }; });
    document.querySelectorAll('[data-acao=desfazer]').forEach(b => { b.onclick = desfazer; });
    document.querySelectorAll('[data-acao=refazer]').forEach(b => { b.onclick = refazer; });
    document.querySelectorAll('[data-acao=abrir]').forEach(b => { b.onclick = abrirTrabalhoFicheiro; });
    document.querySelectorAll('[data-juntar]').forEach(b => { b.onclick = () => juntarPessoas(+b.dataset.juntar); });
    $('#btn-modo-simples').onclick = () => mudarModo(true);
    $('#ficha').addEventListener('close', () => { if ($('#ficha').returnValue === 'guardar') guardarFicha(); });
    $('#porta-zoom').oninput = e => $('#porta-cena').style.setProperty('--zoom', e.target.value);
    $('#porta-fechar').onclick = () => $('#porta').close();
    // redesenhar quando o espaço da pré-visualização muda
    let ultimoTam = '';
    new ResizeObserver(() => {
      const w = $('#preview-wrap'), t = w.clientWidth + 'x' + w.clientHeight;
      if (t !== ultimoTam && !modoSimples() && w.clientWidth) { ultimoTam = t; clearTimeout(tP); tP = setTimeout(desenharPreview, 80); }
    }).observe($('#preview-wrap'));
    ligarEdicao(preview, campo => { const el = $('#f-' + campo); if (el) el.focus(); });
    document.addEventListener('keydown', e => {
      const tecla = e.key.toLowerCase();
      const emTexto = /INPUT|TEXTAREA/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (e.ctrlKey && tecla === 'p') { e.preventDefault(); exportar('print', null); }
      if (e.ctrlKey && tecla === 's') { e.preventDefault(); guardarTrabalhoFicheiro(); }
      if (e.ctrlKey && !emTexto && tecla === 'z') { e.preventDefault(); e.shiftKey ? refazer() : desfazer(); }
      if (e.ctrlKey && !emTexto && tecla === 'y') { e.preventDefault(); refazer(); }
    });
  }

  /* ---------- API usada pelo modo simples ---------- */
  window.APP = {
    get state() { return state; }, get ficha() { return ficha; },
    occ, fmt, listaNomes, proximoNumero, serieAtual, registo, usarPessoa, opcoesPessoas, contaNomes, camposUsados, fichaEmFalta, infoData, iconeOcasiao, quandoTexto,
    escolherOcasiao, aplicarFrase, mudarFrase, avisoEncerramento, setTexto, setCampo, setQR, setFormato, setModoCor,
    ativarNomes, setNomes, selecionarFoto, adicionarFotos, desenharGaleria,
    desenharEm, desenharMiniaturas, desenharMini, ligarEdicao, atualizar, persist, marcarTrabalho, abrirRecente,
    exportar, listarImpressoras, verNaPorta, abrirFicha, mudarModo, toast, desfazer, refazer, abrirTrabalhoFicheiro, guardarTrabalhoFicheiro,
    get aEditar() { return !!aEditar; },
    fazerAniversarios, juntarPessoas, gravarJa, estadoParaExportar, nomeFicheiro,
    aoMudarPessoas() { desenharLembretes(); document.querySelectorAll('.sel-pessoa').forEach(x => { x.innerHTML = opcoesPessoas(); }); if (window.SIMPLES) window.SIMPLES.aoMudarPessoas(); },
    setCopias: n => { state.copias = Math.max(1, Math.min(99, n || 1)); persist(); },
    get impressora() { return localStorage.getItem(GUARDAR_IMPRESSORA) || ''; },
    set impressora(v) { localStorage.setItem(GUARDAR_IMPRESSORA, v || ''); },
  };

  // modo inicial: o simples para quem começa (ou o último usado)
  const modoGuardado = localStorage.getItem(GUARDAR_MODO);
  document.body.classList.add(modoGuardado === 'avancado' ? 'modo-avancado' : 'modo-simples');

  preencherSelects();
  desenharOcasioes();
  desenharLembretes();
  state.nomeAtual = listaNomes()[0] || '';
  sincronizarCampos();
  ligar();
  ligarAtualizacoes();
  (state.fotoId ? selecionarFoto(state.fotoId, true) : desenharGaleria()).catch(() => {}).then(() => atualizar(true));
  document.fonts.ready.then(() => atualizar(true));
  window.addEventListener('load', desenharLembretes); // os aniversários precisam de pessoas.js
  window.addEventListener('beforeunload', () => { gravarJa(); });
  registarAgora();
})();
