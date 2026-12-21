/* Construção dos cartazes/postais. Usado na pré-visualização e na exportação.
   Todo o tamanho é relativo ao cartaz (unidades cqmin), por isso o mesmo desenho
   serve para A4, postal ou imagem para redes sociais. */
(function () {
  'use strict';
  const { OCASIOES, PALETAS, FONTES } = window.DADOS;
  const D = window.DECOR;

  const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const msgHTML = t => String(t || '').split('\n').map(l => l.trim() ? `<p>${rich(l)}</p>` : '<p class="sp"></p>').join('');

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
  const T = ctx => ctx.t;
  function title(ctx) { return T(ctx).titulo ? `<h1 class="t-title">${rich(T(ctx).titulo)}</h1>` : ''; }
  function sub(ctx) { return T(ctx).subtitulo ? `<div class="t-sub">${rich(T(ctx).subtitulo)}</div>` : ''; }
  function msg(ctx) { return T(ctx).mensagem ? `<div class="t-msg">${msgHTML(T(ctx).mensagem)}</div>` : ''; }
  function sign(ctx) { return T(ctx).assinatura ? `<div class="t-sign">${rich(T(ctx).assinatura)}</div>` : ''; }
  function info(ctx) { return T(ctx).info ? `<div class="t-info">${rich(T(ctx).info)}</div>` : ''; }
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
          ${fit(`${title(ctx)}${sub(ctx)}${D.divider(divIcon(ctx))}${msg(ctx)}${sign(ctx)}${info(ctx)}`)}
          <div class="bottom">${hero(ctx, 'hero small')}</div>
        </div>`,
    },
    moderno: {
      nome: 'Moderno',
      html: ctx => `
        <div class="band">
          <div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['sparkle'], ctx.seed, { n: 22, min: 4, max: 10, opacity: [0.14, 0.3], colors: ['var(--on1)'] })}</div>
          ${hero(ctx)}
          ${fit(`${title(ctx)}${sub(ctx)}`, 'fit-head')}
        </div>
        <div class="badge">${logoImg(ctx)}</div>
        <div class="body">
          ${fit(`${msg(ctx)}${sign(ctx)}${info(ctx)}`)}
        </div>
        <div class="stripe"></div>`,
    },
    noite: {
      nome: 'Noite elegante',
      html: ctx => `
        <div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['sparkle', 'star'], ctx.seed, { n: 30, min: 2, max: 7, opacity: [0.25, 0.7], colors: ['var(--c3)', 'var(--on1)'], avoid: { x0: 16, x1: 84, y0: 34, y1: 90 } })}</div>
        <div class="frame"></div>
        <div class="col">
          <div class="top">${ctx.s.mostrarLogo ? `<div class="logo-disc">${logoImg(ctx)}</div>` : ''}</div>
          ${fit(`${hero(ctx, 'hero small')}${title(ctx)}${sub(ctx)}${D.divider(divIcon(ctx))}${msg(ctx)}${sign(ctx)}${info(ctx)}`)}
        </div>`,
    },
    festivo: {
      nome: 'Festivo',
      html: ctx => `
        <div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['confetti', 'star'], ctx.seed, { n: 40, min: 4, max: 10, opacity: [0.35, 0.75], colors: ['var(--c3)', 'var(--on1)', 'var(--c2-light)'] })}</div>
        ${D.bunting(14)}
        <div class="card">
          ${hero(ctx, 'hero')}
          ${fit(`${title(ctx)}${sub(ctx)}${D.divider(divIcon(ctx))}${msg(ctx)}${sign(ctx)}`)}
          <div class="card-foot">${logoImg(ctx)}${info(ctx)}</div>
        </div>`,
    },
    minimal: {
      nome: 'Minimalista',
      html: ctx => `
        <div class="head">${logoImg(ctx)}<div class="head-t"><b>Junta de Freguesia de Cervães</b><span>Concelho de Vila Verde</span></div></div>
        <div class="col">
          ${hero(ctx)}
          ${fit(`${title(ctx)}<div class="rule"></div>${sub(ctx)}${msg(ctx)}${sign(ctx)}`)}
        </div>
        <div class="foot">${info(ctx)}</div>`,
    },
    aviso: {
      nome: 'Aviso oficial', fonte: null,
      html: ctx => `
        ${ctx.s.mostrarLogo ? `<img class="watermark" src="${ctx.logo}" alt="">` : ''}
        <div class="head">${logoImg(ctx)}<div class="head-t"><b>Junta de Freguesia de Cervães</b><span>Concelho de Vila Verde · Distrito de Braga</span></div></div>
        <div class="rules"><i></i><i></i></div>
        ${fit(`<div class="ttl">${hero(ctx, 'hero')}${title(ctx)}</div>${sub(ctx)}${msg(ctx)}<div class="sig-wrap">${info(ctx)}${T(ctx).assinatura ? `<div class="sig-line"></div>` : ''}${sign(ctx)}</div>`)}
        <div class="foot">Junta de Freguesia de Cervães</div>`,
    },
    destaque: {
      nome: 'Destaque',
      html: ctx => `
        <div class="band">
          <div class="bgdecor">${D.scatter(ctx.o.decor.length ? ctx.o.decor : ['sparkle'], ctx.seed, { n: 14, min: 4, max: 9, opacity: [0.12, 0.25], colors: ['var(--on1)'] })}</div>
          <div class="hero-disc">${hero(ctx)}</div>
          ${fit(`${title(ctx)}${sub(ctx)}`, 'fit-head')}
        </div>
        <div class="body">${fit(`${msg(ctx)}${sign(ctx)}`)}</div>
        <div class="foot">${logoImg(ctx)}<div class="foot-t"><b>Junta de Freguesia de Cervães</b>${T(ctx).info ? `<span>${rich(T(ctx).info)}</span>` : ''}</div></div>`,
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
    const ctx = {
      s: state, o: occ, t: state.textos,
      logo: state.logo || 'assets/brasao.png',
      seed: occ.id + layoutId + (state.variacao || 0),
    };
    el.className = `poster L-${layoutId} occ-${occ.id}${state.modo === 'pb' ? ' pb' : ''}${occ.aviso ? ' is-aviso' : ''}`;
    el.setAttribute('style', (el.dataset.size || '') + ';' + cssVars(Object.assign({}, state, { layout: layoutId }), occ));
    el.innerHTML = L.html(ctx);
    if (opts.noFit) return;
    return autoFit(el);
  }

  function whenReady(el) {
    const imgs = [...el.querySelectorAll('img')].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; }));
    return Promise.all([document.fonts.ready, ...imgs]);
  }

  window.POSTER = { build, autoFit, whenReady, LAYOUTS, esc };
})();
