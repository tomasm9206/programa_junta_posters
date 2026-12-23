/* MODO SIMPLES — assistente passo a passo para quem não está habituado a computadores.
   Início → escolher a ocasião → editar (com perguntas simples) → imprimir / enviar. */
(function () {
  'use strict';
  const A = window.APP;
  const D = window.DADOS;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const ativo = () => document.body.classList.contains('modo-simples');

  let ecra = 'inicio';
  let grupo = 'festas';
  const NOMES_GRUPO = { festas: 'Postal de festas', nacionais: 'Feriado nacional', locais: 'Vila Verde e Cervães', avisos: 'Que aviso quer fazer?', editais: 'Editais e convocatórias', documentos: 'Atestados, declarações e certificados' };

  function irPara(nome) {
    ecra = nome;
    ['inicio', 'escolher', 'editar', 'terminar'].forEach(n => { $('#ecra-' + n).hidden = n !== nome; });
    document.body.dataset.ecra = nome;
    if (nome === 'inicio') desenharInicio();
    if (nome === 'escolher') desenharEscolher();
    if (nome === 'editar') {
      $('#s-p-foto').hidden = !A.state.fotoId;
      $('#s-p-qr').hidden = !(A.state.qr && A.state.qr.ativo);
      sincronizar(); desenharEditar(true);
    }
    if (nome === 'terminar') desenharTerminar();
    window.scrollTo(0, 0);
  }

  /* =========================================================
     1. INÍCIO
     ========================================================= */
  function saudacao() {
    const h = new Date().getHours();
    return h < 6 ? 'Boa noite!' : h < 13 ? 'Bom dia!' : h < 20 ? 'Boa tarde!' : 'Boa noite!';
  }
  function desenharInicio() {
    $('#s-ola').textContent = saudacao();
    // sugestões: as próximas datas do calendário
    const box = $('#s-sugestoes');
    box.innerHTML = '';
    const prox = D.proximas(45).slice(0, 3);
    if (!prox.length) { box.hidden = true; } else box.hidden = false;
    prox.forEach(({ o, data, faltam }) => {
      const c = document.createElement('div');
      c.className = 'sugestao' + (faltam <= 7 ? ' urgente' : '');
      const quando = faltam === 0 ? 'É hoje!' : faltam === 1 ? 'É amanhã!' : `Faltam ${faltam} dias`;
      c.innerHTML = `<div class="sg-cartaz"><div></div></div>
        <div class="sg-txt"><em>${quando}</em><b>${o.nome}</b><small>${D.dataExtenso(data, { semana: true })}</small>
          <span class="sg-botoes"><button class="btn primary" data-a="postal">Fazer o postal</button>
          ${o.feriado ? '<button class="btn" data-a="aviso" title="Aviso de serviços encerrados, já com a data">Aviso de fecho</button>' : ''}</span></div>`;
      c.querySelector('[data-a=postal]').onclick = () => { A.escolherOcasiao(o.id, { novo: true }); irPara('editar'); };
      const av = c.querySelector('[data-a=aviso]');
      if (av) av.onclick = () => { A.avisoEncerramento(o); irPara('editar'); };
      c.querySelector('.sg-cartaz').onclick = () => { A.escolherOcasiao(o.id, { novo: true }); irPara('editar'); };
      box.appendChild(c);
      const fr = o.frases[0];
      A.desenharMini(c.querySelector('.sg-cartaz > div'), { ocasiao: o.id, layout: o.layout, formato: 'a4v', textos: { titulo: fr.titulo, subtitulo: fr.subtitulo, mensagem: fr.mensagem, assinatura: o.assinatura, info: o.info } }, 150);
    });
    if (prox.length) box.insertAdjacentHTML('afterbegin', '<h2 class="sec">📅 Está a chegar</h2>');
    desenharAniversarios();
    desenharRecentes();
    if (window.COPIA) {
      const el = $('#s-copia-info');
      el.textContent = window.COPIA.precisaCopia() ? '⚠️ ' + window.COPIA.textoUltima() + ' — faça uma agora' : window.COPIA.textoUltima();
      el.classList.toggle('alerta', window.COPIA.precisaCopia());
    }
  }
  // aniversários dos próximos 14 dias (lista de pessoas)
  function desenharAniversarios() {
    const box = $('#s-aniversarios');
    const ans = window.PESSOAS ? window.PESSOAS.aniversarios(14) : [];
    box.hidden = !ans.length;
    if (!ans.length) return;
    const esc = window.POSTER.esc;
    const quando = a => a.faltam === 0 ? '<em class="hoje">hoje</em>' : a.faltam === 1 ? 'amanhã' : `${a.data.getDate()} de ${D.MESES[a.data.getMonth()]}`;
    const semana = ans.filter(a => a.faltam <= 7);
    box.innerHTML = `<h2 class="sec">🎂 Aniversários</h2>
      <div class="aniv-cartao">
        <ul>${ans.slice(0, 8).map((a, i) => `<li><span class="an-q">${quando(a)}</span><b>${esc(a.p.nome)}</b><span class="an-i">${a.idade} anos${a.idade % 10 === 0 ? ' 🎉' : ''}</span><button class="link" data-i="${i}">fazer só este</button></li>`).join('')}</ul>
        ${ans.length > 8 ? `<p class="hint">… e mais ${ans.length - 8}.</p>` : ''}
        <button class="btn primary" id="s-aniv-todos">🎂 Fazer ${semana.length > 1 ? `os ${semana.length} postais desta semana` : semana.length === 1 ? 'o postal desta semana' : `os ${ans.length} postais`}</button>
      </div>`;
    box.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { A.fazerAniversarios([ans[+b.dataset.i]]); irPara('editar'); }; });
    $('#s-aniv-todos').onclick = () => { A.fazerAniversarios(semana.length ? semana : ans); irPara('editar'); };
  }
  async function desenharRecentes() {
    const wrap = $('#s-recentes-wrap'), box = $('#s-recentes');
    let lista = [];
    try { lista = await window.TRABALHOS.listar(); } catch (e) { /* sem base de dados */ }
    wrap.hidden = false;
    box.innerHTML = '';
    if (!lista.length) { box.innerHTML = '<p class="hint">Os cartazes que fizer aparecem aqui, para os continuar mais tarde.</p>'; return; }
    lista.slice(0, 8).forEach(rec => {
      const st = rec.state;
      const o = D.OCASIOES.find(x => x.id === st.ocasiao);
      const d = document.createElement('div');
      d.className = 'recente';
      d.title = 'Continuar este trabalho';
      d.innerHTML = `<div class="rc-cartaz"><div></div></div><b>${(st.textos && st.textos.titulo || (o && o.nome) || 'Trabalho').replace(/[*[\]]/g, '')}</b><small>${quandoFoi(rec.atualizado)}</small><button class="rc-x" title="Apagar da lista">×</button>`;
      d.onclick = async e => {
        if (e.target.classList.contains('rc-x')) {
          if (confirm('Apagar este trabalho da lista?')) { await window.TRABALHOS.apagar(rec.id); desenharRecentes(); }
          return;
        }
        await A.abrirRecente(rec);
        irPara('editar');
      };
      box.appendChild(d);
      A.desenharMini(d.querySelector('.rc-cartaz > div'), st, 120);
    });
  }
  function quandoFoi(t) {
    const min = Math.round((Date.now() - t) / 60000);
    if (min < 2) return 'agora mesmo';
    if (min < 60) return `há ${min} minutos`;
    const h = Math.round(min / 60);
    if (h < 24) return h === 1 ? 'há 1 hora' : `há ${h} horas`;
    const d = Math.round(h / 24);
    if (d === 1) return 'ontem';
    if (d < 30) return `há ${d} dias`;
    return D.dataExtenso(new Date(t), { ano: true });
  }

  /* =========================================================
     2. ESCOLHER A OCASIÃO
     ========================================================= */
  function desenharEscolher() {
    $('#s-escolher-titulo').textContent = NOMES_GRUPO[grupo] || 'Escolha a ocasião';
    const box = $('#s-ocasioes');
    box.innerHTML = '';
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    let lista = D.OCASIOES.filter(o => o.grupo === grupo);
    // as datas mais próximas primeiro
    if (grupo !== 'avisos') {
      lista = lista.map(o => ({ o, f: A.infoData(o, hoje).faltam })).sort((a, b) => (a.f == null ? 999 : a.f) - (b.f == null ? 999 : b.f)).map(x => x.o);
    }
    lista.forEach(o => {
      const { dt, badge } = A.infoData(o, hoje);
      const b = document.createElement('button');
      b.className = 'og';
      b.innerHTML = `${A.iconeOcasiao(o, 'og-ic')}<b>${o.nome}</b><small>${o.aviso ? (o.frases[0].subtitulo || o.frases[0].titulo) : dt}</small>${badge}`;
      b.onclick = () => { A.escolherOcasiao(o.id, { novo: true }); irPara('editar'); };
      box.appendChild(b);
    });
  }

  /* =========================================================
     3. EDITAR
     ========================================================= */
  function sincronizar() {
    if (!ativo()) return;
    const st = A.state, o = A.occ();
    $('#s-oc-icone').innerHTML = A.iconeOcasiao(o, 'po-ic');
    $('#s-oc-nome').textContent = o.nome;
    $('#s-frase-n').textContent = `Frase ${(st.frase || 0) + 1} de ${o.frases.length}`;
    $('#s-frase-ant').disabled = o.frases.length < 2;
    $('#s-frase-seg').disabled = o.frases.length < 2;
    // perguntas: só as que o texto precisa
    const usa = A.camposUsados();
    let algum = false;
    $$('#s-q-quando .q').forEach(q => { const mostra = !!usa[q.dataset.q]; q.hidden = !mostra; algum = algum || mostra; });
    $('#s-q-quando').hidden = !algum;
    $('#s-q-titulo').textContent = usa.requerente ? 'Dados do requerente' : usa.numero || usa.pontos ? 'Preencha os dados' : 'Quando e onde?';
    $('#s-n-extra').textContent = algum ? '4' : '3';
    $('#s-ficha-aviso').hidden = !A.fichaEmFalta();
    // botões de tamanho e cor
    $$('#s-tamanhos button').forEach(b => b.classList.toggle('on', b.dataset.f === st.formato));
    $$('#s-cores button').forEach(b => b.classList.toggle('on', b.dataset.modo === st.modo));
    // extras
    $('#s-x-nomes').classList.toggle('on', !!st.comNomes);
    $('#s-x-foto').classList.toggle('on', !!st.fotoId);
    $('#s-x-qr').classList.toggle('on', !!(st.qr && st.qr.ativo));
    $('#s-p-nomes').hidden = !st.comNomes;
    if (document.activeElement !== $('#s-nomes')) $('#s-nomes').value = st.nomes || '';
    $('#s-nomes-conta').textContent = A.contaNomes();
    $('#s-qr-ativo').checked = !!(st.qr && st.qr.ativo);
    if (document.activeElement !== $('#s-qr-texto')) $('#s-qr-texto').value = (st.qr && st.qr.texto) || '';
    if (document.activeElement !== $('#s-qr-legenda')) $('#s-qr-legenda').value = (st.qr && st.qr.legenda) || '';
    const nomes = A.listaNomes();
    $('#s-nome-prev').textContent = st.comNomes && nomes.length > 1 ? `A mostrar o postal de ${nomes[0]} (e mais ${nomes.length - 1})` : '';
  }

  let tP, tM;
  function desenharEditar(tudo) {
    clearTimeout(tP);
    tP = setTimeout(() => {
      if (A.aEditar) return;
      const palco = $('#s-palco');
      if (!palco.clientWidth) return;
      A.desenharEm($('#s-preview'), palco.clientWidth - 24, palco.clientHeight - 24, { principal: true });
    }, 50);
    if (tudo) { clearTimeout(tM); tM = setTimeout(() => A.desenharMiniaturas($('#s-modelos'), 112), 90); }
    else $$('#s-modelos .lay').forEach(d => d.classList.toggle('on', d.dataset.id === A.state.layout));
  }

  /* =========================================================
     4. TERMINAR (imprimir / enviar / guardar)
     ========================================================= */
  async function desenharTerminar() {
    const st = A.state, f = A.fmt();
    const caixa = $('#ecra-terminar .t-cartaz');
    const H = Math.min(window.innerHeight - 260, 560);
    const s = Math.min(H / f.h, 420 / f.w);
    A.desenharEm($('#s-final'), f.w * s, f.h * s);
    caixa.style.minWidth = Math.round(f.w * s) + 'px';
    const nomes = st.comNomes ? A.listaNomes() : [];
    const folha = f.folha && st.folha ? ` · ${f.folha.cols * f.folha.rows} por folha A4` : '';
    $('#s-imp-info').textContent = `${f.nome}${folha} · ${st.modo === 'cor' ? 'a cores' : 'a preto e branco'}` + (nomes.length ? ` · ${nomes.length} postais com nome` : '');
    $('#s-copias-wrap').hidden = !!nomes.length;
    $('#s-etiquetas').hidden = !nomes.length;
    $('#s-copias').value = st.copias || 1;
    // impressoras
    const imps = await A.listarImpressoras();
    const sel = $('#s-impressora');
    if (imps.length) {
      const guardada = A.impressora;
      sel.innerHTML = imps.map(p => `<option value="${p.nome.replace(/"/g, '&quot;')}">${p.mostrar}</option>`).join('');
      if (guardada && imps.some(p => p.nome === guardada)) sel.value = guardada;
      $('#s-impressora-wrap').hidden = imps.length < 2;
    } else $('#s-impressora-wrap').hidden = true;
  }

  async function imprimirAgora(botao) {
    const sel = $('#s-impressora');
    const imp = sel.options.length ? sel.value : '';
    if (imp) A.impressora = imp;
    // sem impressoras conhecidas (ou fora do programa): usar a janela normal do Windows
    const direto = !!imp;
    const r = await A.exportar('print', botao, { direto, impressora: imp });
    if (r && r.ok) festejar();
  }

  function festejar() {
    const el = document.createElement('div');
    el.className = 'festa';
    for (let i = 0; i < 40; i++) {
      const c = document.createElement('i');
      c.style.left = Math.random() * 100 + '%';
      c.style.background = ['#c8102e', '#f3b61f', '#1f5fa8', '#2e8b3e', '#e66aa0'][i % 5];
      c.style.animationDelay = Math.random() * 0.6 + 's';
      c.style.transform = `rotate(${Math.random() * 360}deg)`;
      el.appendChild(c);
    }
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  /* =========================================================
     EVENTOS
     ========================================================= */
  function ligar() {
    $('#s-inicio').onclick = () => irPara('inicio');
    $('#s-ajuda').onclick = () => $('#ajuda').showModal();
    $('#btn-modo-completo').onclick = () => A.mudarModo(false);
    $$('[data-ir]').forEach(b => { b.onclick = () => irPara(b.dataset.ir); });
    $$('.tipo').forEach(b => { b.onclick = () => { grupo = b.dataset.grupo; irPara('escolher'); }; });
    $('#s-frase-seg').onclick = () => A.mudarFrase(1);
    $('#s-frase-ant').onclick = () => A.mudarFrase(-1);
    // as caixas de texto e de data são ligadas em app.js ([data-campo] e [data-c])
    $('#s-tamanhos').onclick = e => { const b = e.target.closest('button'); if (b) A.setFormato(b.dataset.f); };
    $('#s-cores').onclick = e => { const b = e.target.closest('button'); if (b) A.setModoCor(b.dataset.modo); };
    // extras
    const painel = id => { ['foto', 'qr'].forEach(n => { if (n !== id) $('#s-p-' + n).hidden = true; }); $('#s-p-' + id).hidden = !$('#s-p-' + id).hidden; };
    $('#s-x-nomes').onclick = () => {
      ['foto', 'qr'].forEach(n => { $('#s-p-' + n).hidden = true; });
      if (!A.state.comNomes) A.ativarNomes(true);
      $('#s-p-nomes').hidden = false;
      $('#s-nomes').focus();
    };
    $('#s-nomes-off').onclick = () => { A.ativarNomes(false); $('#s-p-nomes').hidden = true; };
    $('#s-nomes').oninput = e => A.setNomes(e.target.value);
    $('#s-x-foto').onclick = () => { painel('foto'); A.desenharGaleria(); };
    $('#s-x-qr').onclick = () => {
      painel('qr');
      if (!$('#s-p-qr').hidden && !A.state.qr.ativo) A.setQR({ ativo: true });
    };
    $('#s-qr-ativo').onchange = e => A.setQR({ ativo: e.target.checked });
    $('#s-qr-texto').oninput = e => A.setQR({ texto: e.target.value }, true);
    $('#s-qr-legenda').oninput = e => A.setQR({ legenda: e.target.value }, true);
    $('#s-pronto').onclick = () => irPara('terminar');
    // terminar
    const passo = d => { const v = Math.max(1, Math.min(99, (+$('#s-copias').value || 1) + d)); $('#s-copias').value = v; A.setCopias(v); };
    $('#s-menos').onclick = () => passo(-1);
    $('#s-mais').onclick = () => passo(1);
    $('#s-copias').oninput = e => A.setCopias(+e.target.value);
    $('#s-impressora').onchange = e => { A.impressora = e.target.value; };
    $('#s-imprimir').onclick = e => imprimirAgora(e.currentTarget);
    $('#s-imprimir-dialogo').onclick = async e => { const r = await A.exportar('print', null); if (r && r.ok) festejar(); };
    $('#s-copiar').onclick = async e => { const r = await A.exportar('copiar', e.currentTarget.querySelector('b')); if (r && r.ok) festejar(); };
    $('#s-pdf').onclick = e => A.exportar('pdf', e.currentTarget.querySelector('b'));
    $('#s-png').onclick = e => A.exportar('png', e.currentTarget.querySelector('b'));
    $('#s-guardar').onclick = () => A.guardarTrabalhoFicheiro();
    $('#s-outro').onclick = () => irPara('inicio');
    $('#s-porta').onclick = () => A.verNaPorta();
    // escrever diretamente no cartaz
    A.ligarEdicao($('#s-preview'), campo => {
      const det = $('#ecra-editar details.mais'); det.open = true;
      const el = $('#s-' + campo); if (el) { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    });
    // redesenhar quando a janela muda de tamanho
    let ultimo = '';
    new ResizeObserver(() => {
      const p = $('#s-palco'), t = p.clientWidth + 'x' + p.clientHeight;
      if (ativo() && ecra === 'editar' && t !== ultimo && p.clientWidth) { ultimo = t; desenharEditar(false); }
    }).observe($('#s-palco'));
  }

  window.SIMPLES = {
    sincronizar,
    aoMudarPessoas() { if (ativo() && ecra === 'inicio') desenharInicio(); },
    atualizar(tudo) {
      if (!ativo()) return;
      if (ecra === 'editar') { sincronizar(); desenharEditar(tudo); }
    },
    entrar() { irPara(ecra === 'terminar' ? 'editar' : ecra); },
    irPara,
  };

  ligar();
  if (ativo()) {
    irPara('inicio');
    // primeira vez: mostrar a ajuda
    if (!localStorage.getItem('postais-cervaes:ajuda-vista')) {
      localStorage.setItem('postais-cervaes:ajuda-vista', '1');
      setTimeout(() => $('#ajuda').showModal(), 600);
    }
  }
})();
