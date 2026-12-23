/* Construção dos cartazes/postais. Usado na pré-visualização e na exportação.
   Todo o tamanho é relativo ao cartaz (unidades cqmin), por isso o mesmo desenho
   serve para A4, postal ou imagem para redes sociais. */
(function () {
  'use strict';
  const { OCASIOES, PALETAS, FONTES } = window.DADOS;
  const D = window.DECOR;

  const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- campos automáticos: [data], [hora], [local], [telefone]... ---------- */
  const VAZIO = '________';
  const norm = k => k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  function lerData(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split('-').map(Number);
    return y && m && d ? new Date(y, m - 1, d) : null;
  }
  const hora = h => h ? h.replace(':', 'h') : '';
  function valoresCampos(state) {
    const c = state.campos || {}, f = state.ficha || {};
    const DX = window.DADOS.dataExtenso;
    return {
      'data': DX(lerData(c.data), { semana: true }), 'data fim': DX(lerData(c.dataFim), { semana: true }),
      'hora': hora(c.hora), 'hora fim': hora(c.horaFim), 'local': c.local,
      'presidente': f.presidente, 'telefone': f.telefone, 'email': f.email, 'e-mail': f.email,
      'morada': f.morada, 'horario': f.horario, 'site': f.site, 'hoje': DX(new Date(), { ano: true }),
      'nome': state.nomeAtual, 'idade': state.idadeAtual,
      'numero': c.numero, 'n.º': c.numero,
      'pontos': pontosTexto(c.pontos), 'ordem de trabalhos': pontosTexto(c.pontos),
      'requerente': c.requerente, 'cc': c.cc, 'nif': c.nif,
      'nascimento': DX(lerData(c.nascimento), { ano: true }),
      'residencia': c.residencia, 'finalidade': c.finalidade,
      'agregado': agregadoTexto(c.agregado),
    };
  }
  // agregado familiar: uma pessoa por linha → "• Nome (parentesco)"
  function agregadoTexto(t) {
    const ls = String(t || '').split('\n').map(l => l.trim().replace(/^[-•*·]\s*/, '')).filter(Boolean);
    if (!ls.length) return ['______________________________________________', '______________________________________________', '______________________________________________'].join('\n');
    return ls.map(l => '• ' + l).join('\n');
  }
  // cartão de contacto (vCard) da Junta: o telemóvel guarda o contacto ao ler o código
  function vcardJunta(f) {
    f = f || {};
    const e = v => String(v || '').replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, ' ');
    const l = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;Junta de Freguesia de Cervães;;;', 'FN:Junta de Freguesia de Cervães', 'ORG:Junta de Freguesia de Cervães'];
    if (f.telefone) l.push('TEL;TYPE=WORK,VOICE:' + e(f.telefone));
    if (f.email) l.push('EMAIL;TYPE=INTERNET:' + e(f.email));
    if (f.morada) l.push('ADR;TYPE=WORK:;;' + e(f.morada) + ';Cervães;Vila Verde;;Portugal');
    if (f.site) l.push('URL:' + e(f.site));
    if (f.horario) l.push('NOTE:Horário: ' + e(f.horario));
    l.push('END:VCARD');
    return l.join('\r\n');
  }
  // ordem de trabalhos: um ponto por linha → "1. …;" (o último termina com ponto final)
  function pontosTexto(t) {
    const ls = String(t || '').split('\n').map(l => l.trim().replace(/^\d+[.)º]?\s*/, '').replace(/[;.]+$/, '')).filter(Boolean);
    if (!ls.length) return ['1. ______________________;', '2. ______________________;', '3. ______________________.'].join('\n');
    return ls.map((l, i) => `${i + 1}. ${l}${i === ls.length - 1 ? '.' : ';'}`).join('\n');
  }
  function preencher(texto, state) {
    if (!texto || texto.indexOf('[') < 0) return texto || '';
    const v = valoresCampos(state);
    return String(texto).replace(/\[([^\]\n]{2,20})\]/g, (m, k) => {
      const key = norm(k);
      if (!(key in v)) return m;
      return v[key] && String(v[key]).trim() ? v[key] : VAZIO;
    });
  }
  let ESTADO = {}; // estado do cartaz a ser desenhado (para preencher os campos)
  const rich = t => esc(preencher(t, ESTADO)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  // linha só com "____" = espaço para escrever à mão (desenhado como uma linha contínua)
  const msgHTML = t => preencher(String(t || ''), ESTADO).split('\n').map(l => /^\s*_{6,}\s*$/.test(l) ? '<p class="linha-mao"></p>' : l.trim() ? `<p>${esc(l).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p>` : '<p class="sp"></p>').join('');

  /* ---------- código QR ---------- */
  const qrCache = new Map();
  function qrSVG(texto) {
    if (qrCache.has(texto)) return qrCache.get(texto);
    let out = '';
    try {
      window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
      const q = window.qrcode(0, 'M');
      q.addData(texto, 'Byte'); q.make();
      const n = q.getModuleCount();
      let d = '';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
      out = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
    } catch (e) { out = ''; }
    qrCache.set(texto, out);
    return out;
  }

  function hexToRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function shade(hex, amt) {
    const [r, g, b] = hexToRgb(hex).map(v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))));
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function paletteFor(state, occ) {
    const p = state.paleta && state.paleta !== 'auto' ? PALETAS.find(x => x.id === state.paleta) : null;
    return p && p.c1 ? p : occ.paleta;
  }

  function cssVars(state, occ) {
    const p = state.modo === 'pb'
      ? { c1: '#1a1a1a', c2: '#4a4a4a', c3: '#7a7a7a', bg: '#ffffff', dark: '#ffffff' }
      : paletteFor(state, occ);
    const fontId = state.fonte && state.fonte !== 'auto' ? state.fonte : (LAYOUTS[state.layout] && LAYOUTS[state.layout].fonte) || occ.fonte;
    let fnt = FONTES.find(x => x.id === fontId) || FONTES[3];
    // letras caligráficas não ficam bem em maiúsculas (modelos de aviso)
    if (['aviso', 'destaque'].includes(state.layout) && (fnt.peso === 400 || fnt.id === 'Dancing Script') && state.fonte === 'auto') {
      fnt = FONTES.find(x => x.id === 'Cinzel');
    }
    const v = {
      '--c1': p.c1, '--c2': p.c2, '--c3': p.c3, '--bg': p.bg, '--dark': p.dark,
      '--c1-deep': shade(p.c1, -0.35), '--c1-soft': state.modo === 'pb' ? '#ffffff' : shade(p.c1, 0.88), '--c3-soft': state.modo === 'pb' ? '#444444' : shade(p.c3, 0.72),
      '--tf': `'${fnt.id}'`, '--tfs': fnt.escala || 1, '--tw': fnt.peso || 700, '--uk': (state.escala || 100) / 100,
    };
    return Object.entries(v).map(([k, val]) => `${k}:${val}`).join(';');
  }

  /* ---------- peças comuns ---------- */
  function logoImg(ctx, cls = 'logo') {
    if (!ctx.s.mostrarLogo) return '';
    return `<img class="${cls}" src="${ctx.logo}" alt="">`;
  }
  function hero(ctx, cls = 'hero') {
    if (ctx.o.hero === 'logo') return `<div class="${cls} hero-logo"><img src="${ctx.logo}" alt=""></div>`;
    return `<div class="${cls}">${D.icon(ctx.o.hero)}</div>`;
  }
  function qr(ctx, cls = '') {
    const q = ctx.s.qr;
    if (!q || !q.ativo || !q.texto || !q.texto.trim()) return '';
    const txt = /^\[contactos\]$/i.test(q.texto.trim()) ? vcardJunta(ctx.s.ficha) : q.texto.trim();
    const svg = qrSVG(txt);
    if (!svg) return '';
    return `<div class="qr ${cls}"><div class="qr-code">${svg}</div>${q.legenda ? `<span>${rich(q.legenda)}</span>` : ''}</div>`;
  }
  // fotografia de fundo (quando existe)
  function foto(ctx, cls = '') {
    if (!ctx.s.foto) return '';
    return `<div class="photo ${cls}" style="background-image:url('${ctx.s.foto}');background-position:50% ${ctx.s.fotoY == null ? 50 : ctx.s.fotoY}%"></div>`;
  }
  // nome de quem assina (vem dos Dados da Junta)
  function nomeAssinante(ctx) {
    const a = (ctx.t.assinatura || '').toLowerCase(), f = ctx.s.ficha || {};
    if (/assembleia/.test(a)) return f.presidenteAssembleia || '';
    if (/presidente/.test(a)) return f.presidente || '';
    return '';
  }
  function contactos(ctx) {
    const f = ctx.s.ficha || {};
    return [f.morada, f.telefone && 'Tel. ' + f.telefone, f.email, f.site].filter(Boolean).map(esc).join(' · ');
  }
  const T = ctx => ctx.t;
  // data-edit: permite escrever diretamente no cartaz (pré-visualização)
  function title(ctx) { return T(ctx).titulo ? `<h1 class="t-title" data-edit="titulo">${rich(T(ctx).titulo)}</h1>` : ''; }
  function sub(ctx) { return T(ctx).subtitulo ? `<div class="t-sub" data-edit="subtitulo">${rich(T(ctx).subtitulo)}</div>` : ''; }
  function msg(ctx) { return T(ctx).mensagem ? `<div class="t-msg" data-edit="mensagem">${msgHTML(T(ctx).mensagem)}</div>` : ''; }
  function sign(ctx) { return T(ctx).assinatura ? `<div class="t-sign" data-edit="assinatura">${rich(T(ctx).assinatura)}</div>` : ''; }
  function info(ctx) { return T(ctx).info ? `<div class="t-info" data-edit="info">${rich(T(ctx).info)}</div>` : ''; }
  const fit = (inner, cls = '') => `<div class="fit ${cls}"><div class="fit-in">${inner}</div></div>`;
  const divIcon = ctx => (ctx.o.decor && ctx.o.decor.find(k => k !== 'bunting')) || 'sparkle';

  /* ---------- LAYOUTS ---------- */
  const LAYOUTS = {
    classico: {
      nome: 'Clássico',
      html: ctx => `
        <div class="bgdecor">${D.scatter(ctx.o.decor, ctx.seed, { n: 26, min: 3, max: 7, opacity: [0.12, 0.28], avoid: { x0: 14, x1: 86, y0: 14, y1: 86 } })}</div>
        <div class="frame"></div>
        ${['tl', 'tr', 'bl', 'br'].map(c => `<div class="corner ${c}">${D.corner()}</div>`).join('')}
        <div class="col">
          <div class="top">${logoImg(ctx)}</div>
          ${fit(`${title(ctx)}${sub(ctx)}${D.divider(divIcon(ctx))}${msg(ctx)}${sign(ctx)}${info(ctx)}${qr(ctx)}`)}
          <div class="bottom">${hero(ctx, 'hero small')}</div>
        </div>`,
    },
    moderno: {
      nome: 'Moderno',
      html: ctx => `
        <div class="band">
          ${foto(ctx)}
          <div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['sparkle'], ctx.seed, { n: 22, min: 4, max: 10, opacity: [0.14, 0.3], colors: ['var(--on1)'] })}</div>
          ${hero(ctx)}
          ${fit(`${title(ctx)}${sub(ctx)}`, 'fit-head')}
        </div>
        <div class="badge">${logoImg(ctx)}</div>
        <div class="body">
          ${fit(`${msg(ctx)}${sign(ctx)}${info(ctx)}${qr(ctx)}`)}
        </div>
        <div class="stripe"></div>`,
    },
    noite: {
      nome: 'Noite elegante',
      html: ctx => `
        ${foto(ctx)}
        <div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['sparkle', 'star'], ctx.seed, { n: 30, min: 2, max: 7, opacity: [0.25, 0.7], colors: ['var(--c3)', 'var(--on1)'], avoid: { x0: 16, x1: 84, y0: 34, y1: 90 } })}</div>
        <div class="frame"></div>
        <div class="col">
          <div class="top">${ctx.s.mostrarLogo ? `<div class="logo-disc">${logoImg(ctx)}</div>` : ''}</div>
          ${fit(`${hero(ctx, 'hero small')}${title(ctx)}${sub(ctx)}${D.divider(divIcon(ctx))}${msg(ctx)}${sign(ctx)}${info(ctx)}${qr(ctx)}`)}
        </div>`,
    },
    festivo: {
      nome: 'Festivo',
      html: ctx => `
        ${foto(ctx)}
        <div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['confetti', 'star'], ctx.seed, { n: 40, min: 4, max: 10, opacity: [0.35, 0.75], colors: ['var(--c3)', 'var(--on1)', 'var(--c2-light)'] })}</div>
        ${D.bunting(14)}
        <div class="card">
          ${hero(ctx, 'hero')}
          ${fit(`${title(ctx)}${sub(ctx)}${D.divider(divIcon(ctx))}${msg(ctx)}${sign(ctx)}`)}
          <div class="card-foot">${logoImg(ctx)}${info(ctx)}${qr(ctx, 'qr-mini')}</div>
        </div>`,
    },
    minimal: {
      nome: 'Minimalista',
      html: ctx => `
        <div class="head">${logoImg(ctx)}<div class="head-t"><b>Junta de Freguesia de Cervães</b><span>Concelho de Vila Verde</span></div></div>
        <div class="col">
          ${ctx.s.foto ? `<div class="hero photo-frame">${foto(ctx)}</div>` : hero(ctx)}
          ${fit(`${title(ctx)}<div class="rule"></div>${sub(ctx)}${msg(ctx)}${sign(ctx)}${qr(ctx)}`)}
        </div>
        <div class="foot">${info(ctx)}</div>`,
    },
    edital: {
      nome: 'Edital', fonte: 'Cinzel',
      html: ctx => `
        <div class="frame"><i></i></div>
        ${ctx.s.mostrarLogo ? `<img class="watermark" src="${ctx.logo}" alt="">` : ''}
        <div class="head">${logoImg(ctx)}<div class="head-t"><span>Freguesia de</span><b>Cervães</b><span>Junta de Freguesia · Concelho de Vila Verde</span></div></div>
        ${fit(`<div class="ed-t">${title(ctx)}${sub(ctx)}</div>${msg(ctx)}<div class="ed-fim">${info(ctx)}<div class="ed-sig">${sign(ctx)}<div class="sig-line"></div>${nomeAssinante(ctx) ? `<div class="t-sign-name">${esc(nomeAssinante(ctx))}</div>` : ''}</div></div>${qr(ctx)}`)}
        <div class="foot">${contactos(ctx) || 'Junta de Freguesia de Cervães'}</div>`,
    },
    aviso: {
      nome: 'Aviso oficial', fonte: null,
      html: ctx => `
        ${ctx.s.mostrarLogo ? `<img class="watermark" src="${ctx.logo}" alt="">` : ''}
        <div class="head">${logoImg(ctx)}<div class="head-t"><b>Junta de Freguesia de Cervães</b><span>Concelho de Vila Verde · Distrito de Braga</span></div></div>
        <div class="rules"><i></i><i></i></div>
        ${fit(`<div class="ttl">${hero(ctx, 'hero')}${title(ctx)}</div>${sub(ctx)}${msg(ctx)}<div class="sig-row">${qr(ctx)}<div class="sig-wrap">${info(ctx)}${T(ctx).assinatura ? `<div class="sig-line"></div>` : ''}${sign(ctx)}${nomeAssinante(ctx) ? `<div class="t-sign-name">${esc(nomeAssinante(ctx))}</div>` : ''}</div></div>`)}
        <div class="foot">${contactos(ctx) ? `<b>Junta de Freguesia de Cervães</b> · ${contactos(ctx)}` : 'Junta de Freguesia de Cervães'}</div>`,
    },
    destaque: {
      nome: 'Destaque',
      html: ctx => `
        <div class="band">
          ${foto(ctx)}
          <div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['sparkle'], ctx.seed, { n: 14, min: 4, max: 9, opacity: [0.12, 0.25], colors: ['var(--on1)'] })}</div>
          <div class="hero-disc">${hero(ctx)}</div>
          ${fit(`${title(ctx)}${sub(ctx)}`, 'fit-head')}
        </div>
        <div class="body">${fit(`${msg(ctx)}${sign(ctx)}${nomeAssinante(ctx) ? `<div class="t-sign-name">${esc(nomeAssinante(ctx))}</div>` : ''}${qr(ctx)}`)}</div>
        <div class="foot">${logoImg(ctx)}<div class="foot-t"><b>Junta de Freguesia de Cervães</b>${T(ctx).info ? `<span>${rich(T(ctx).info)}</span>` : ''}${contactos(ctx) ? `<span>${contactos(ctx)}</span>` : ''}</div></div>`,
    },
    lenco: {
      nome: 'Lenço dos Namorados', fonte: 'Dancing Script',
      html: ctx => `
        <div class="linen"></div>
        <div class="lace"></div>
        <div class="stitch"></div>
        <div class="emb">${D.bordado(ctx.aspect, ctx.seed)}</div>
        <div class="col">
          <div class="top">${logoImg(ctx)}</div>
          ${fit(`<div class="hearts">${D.icon('lenco')}</div>${title(ctx)}${sub(ctx)}${msg(ctx)}${sign(ctx)}${info(ctx)}${qr(ctx)}`)}
        </div>`,
    },
    foto: {
      nome: 'Fotografia',
      html: ctx => `
        ${ctx.s.foto ? foto(ctx, 'full') : `<div class="nophoto"><div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['sparkle'], ctx.seed, { n: 18, min: 4, max: 9, opacity: [0.15, 0.35], colors: ['var(--on1)', 'var(--c3)'] })}</div>${hero(ctx, 'hero big')}</div>`}
        <div class="shade"></div>
        ${ctx.s.mostrarLogo ? `<div class="logo-disc">${logoImg(ctx)}</div>` : ''}
        <div class="text">${fit(`${title(ctx)}${sub(ctx)}${msg(ctx)}${sign(ctx)}${info(ctx)}${qr(ctx)}`)}</div>`,
    },
  };

  /* ---------- ajuste automático do texto ---------- */
  function overflows(box) {
    const inner = box.firstElementChild;
    if (!inner) return false;
    return inner.scrollHeight > box.clientHeight + 1 || inner.scrollWidth > box.clientWidth + 1;
  }
  function titleOverflow(poster) {
    return [...poster.querySelectorAll('.t-title')].some(t => {
      const box = t.closest('.fit-in');
      return t.scrollWidth > t.clientWidth + 1 || (box && box.scrollWidth > box.clientWidth + 1);
    });
  }
  function autoFit(poster) {
    let kt = 1, k = 1;
    poster.style.setProperty('--k', k);
    poster.style.setProperty('--kt', kt);
    // 1) título: impedir palavras compridas de sair dos limites
    for (let i = 0; i < 30 && titleOverflow(poster) && kt > 0.35; i++) {
      kt -= 0.04; poster.style.setProperty('--kt', kt.toFixed(3));
    }
    // 2) todo o texto: caber na caixa
    const boxes = [...poster.querySelectorAll('.fit')];
    for (let i = 0; i < 40 && boxes.some(overflows) && k > 0.3; i++) {
      k -= 0.035; poster.style.setProperty('--k', k.toFixed(3));
    }
    return { k, kt };
  }

  /* ---------- função principal ---------- */
  function build(el, state, opts = {}) {
    const occ = OCASIOES.find(o => o.id === state.ocasiao) || OCASIOES[0];
    const layoutId = opts.layout || state.layout;
    const L = LAYOUTS[layoutId] || LAYOUTS.classico;
    el.className = 'poster';
    el.setAttribute('style', el.dataset.size || '');
    const r = el.getBoundingClientRect();
    ESTADO = state;
    const ctx = {
      s: state, o: occ, t: state.textos, aspect: r.width && r.height ? r.width / r.height : 0.707,
      logo: state.logo || 'assets/brasao.png',
      seed: occ.id + layoutId + (state.variacao || 0),
    };
    el.className = `poster L-${layoutId} occ-${occ.id}${state.modo === 'pb' ? ' pb' : ''}${occ.aviso ? ' is-aviso' : ''}${state.foto ? ' has-photo' : ''}`;
    el.setAttribute('style', (el.dataset.size || '') + ';' + cssVars(Object.assign({}, state, { layout: layoutId }), occ));
    el.innerHTML = L.html(ctx);
    if (opts.noFit) return;
    return autoFit(el);
  }

  function whenReady(el) {
    const imgs = [...el.querySelectorAll('img')].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; }));
    // fotografias de fundo (background-image)
    [...el.querySelectorAll('.photo')].forEach(ph => {
      const m = /url\(["']?(.*?)["']?\)/.exec(ph.style.backgroundImage || '');
      if (m) imgs.push(new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = m[1]; }));
    });
    return Promise.all([document.fonts.ready, ...imgs]);
  }

  /* Linha da lista de nomes → estado com [nome] e [idade]
     ex.: "D. Maria Silva (90 anos)" → nome "D. Maria Silva", idade "90" */
  function pessoaDeLinha(linha) {
    const l = String(linha || '').trim();
    const m = /^(.*?)\s*\((\d{1,3})\s*anos?\)\s*$/i.exec(l);
    return m ? { nome: m[1].trim(), idade: m[2] } : { nome: l, idade: '' };
  }
  function comPessoa(state, linha) {
    const p = pessoaDeLinha(linha);
    return Object.assign({}, state, { nomeAtual: p.nome, idadeAtual: p.idade });
  }

  window.POSTER = { build, autoFit, whenReady, LAYOUTS, esc, preencher, pessoaDeLinha, comPessoa };
})();
