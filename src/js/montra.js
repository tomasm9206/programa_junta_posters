/* MONTRA / TELEVISÃO: mostra os cartazes em ecrã cheio, um a seguir ao outro,
   com a data, as horas e o horário da Junta. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const ecra = () => $('#montra-ecra');
  let lista = [], slides = [], i = 0, tTroca = 0, tRelogio = 0, urls = [], ativo = false;

  async function abrir() {
    const A = window.APP;
    // os atestados e declarações têm dados pessoais: nunca vão para a montra
    const pessoal = id => { const o = window.DADOS.OCASIOES.find(x => x.id === id); return !!(o && o.documento); };
    lista = (window.TRABALHOS ? await window.TRABALHOS.listar() : []).filter(r => r.state && !pessoal(r.state.ocasiao));
    const box = $('#mt-lista');
    box.innerHTML = '';
    if (!lista.length) {
      box.innerHTML = '<p class="muted">Ainda não há trabalhos. Faça primeiro alguns cartazes: aparecem aqui sozinhos.</p>';
    }
    lista.forEach((rec, n) => {
      const d = document.createElement('label');
      d.className = 'mt-item';
      d.innerHTML = `<input type="checkbox" value="${rec.id}" ${n < 6 ? 'checked' : ''}><div class="mt-mini"></div>`;
      box.appendChild(d);
      try { A.desenharMini(d.querySelector('.mt-mini'), rec.state, 110); } catch (e) { /* ignorar */ }
    });
    $('#mt-comecar').disabled = !lista.length;
    $('#montra').showModal();
  }

  function medida(st) {
    const f = window.DADOS.FORMATOS.find(x => x.id === st.formato) || window.DADOS.FORMATOS[0];
    const barra = $('#mt-relogio').checked ? Math.round(window.innerHeight * 0.09) : 0;
    const W = window.innerWidth * 0.96, H = (window.innerHeight - barra) * 0.95;
    const k = Math.min(W / f.w, H / f.h);
    return `width:${Math.floor(f.w * k)}px;height:${Math.floor(f.h * k)}px`;
  }

  async function preparar(escolhidos) {
    const A = window.APP, palco = ecra().querySelector('.me-palco');
    palco.innerHTML = ''; slides = [];
    urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    for (const rec of escolhidos) {
      const base = { logo: A.state.logo, ficha: A.ficha, mostrarLogo: true, escala: 100, paleta: 'auto', fonte: 'auto', modo: 'cor', campos: {}, qr: {} };
      let s = Object.assign(base, rec.state, { logo: A.state.logo, ficha: A.ficha, foto: null });
      if (s.fotoId) {
        try { const f = await window.FOTOS.obter(s.fotoId); if (f) { s.foto = window.FOTOS.blobURL(f.blob); urls.push(s.foto); } } catch (e) { /* sem foto */ }
      }
      if (s.comNomes) s = window.POSTER.comPessoa(s, (s.nomes || '').split('\n').map(n => n.trim()).filter(Boolean)[0] || '');
      const slide = document.createElement('div');
      slide.className = 'me-slide';
      const el = document.createElement('div');
      el.dataset.size = medida(s);
      slide.appendChild(el);
      palco.appendChild(slide);
      window.POSTER.build(el, s, { noFit: true });
      slides.push({ el, s });
    }
    await Promise.all(slides.map(x => window.POSTER.whenReady(x.el)));
    slides.forEach(x => window.POSTER.autoFit(x.el));
  }

  function mostrar(n) {
    const sl = ecra().querySelectorAll('.me-slide');
    if (!sl.length) return;
    i = (n + sl.length) % sl.length;
    sl.forEach((x, k) => x.classList.toggle('on', k === i));
  }

  function relogio() {
    const d = new Date(), f = window.APP.ficha || {};
    ecra().querySelector('.me-hora').textContent = d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    const dia = window.DADOS.DIAS_SEMANA[d.getDay()];
    ecra().querySelector('.me-data').textContent = dia.charAt(0).toUpperCase() + dia.slice(1) + ', ' + window.DADOS.dataExtenso(d, { ano: true });
    ecra().querySelector('.me-junta').textContent = 'Junta de Freguesia de Cervães' + (f.horario ? ' · ' + f.horario : '');
  }

  async function comecar() {
    const ids = [...document.querySelectorAll('#mt-lista input:checked')].map(x => x.value);
    const escolhidos = lista.filter(r => ids.includes(String(r.id)));
    if (!escolhidos.length) { window.APP.toast('Escolha pelo menos um cartaz.'); return; }
    $('#montra').close();
    ativo = true;
    const e = ecra();
    e.hidden = false;
    e.classList.toggle('sem-barra', !$('#mt-relogio').checked);
    try { await e.requestFullscreen(); } catch (err) { /* continua em janela */ }
    await new Promise(r => setTimeout(r, 350)); // esperar o ecrã cheio para medir
    await preparar(escolhidos);
    relogio(); tRelogio = setInterval(relogio, 1000);
    mostrar(0);
    const seg = +$('#mt-tempo').value || 12;
    if (slides.length > 1) tTroca = setInterval(() => mostrar(i + 1), seg * 1000);
    if (window.api && window.api.acordado) window.api.acordado(true); // não deixar o ecrã apagar
  }

  function parar() {
    if (!ativo) return;
    ativo = false;
    clearInterval(tTroca); clearInterval(tRelogio);
    const e = ecra();
    e.hidden = true;
    e.querySelector('.me-palco').innerHTML = '';
    urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (window.api && window.api.acordado) window.api.acordado(false);
  }

  document.querySelectorAll('[data-acao=montra]').forEach(b => { b.onclick = e => { e.preventDefault(); abrir(); }; });
  $('#mt-comecar').onclick = comecar;
  $('#mt-fechar').onclick = () => $('#montra').close();
  ecra().addEventListener('click', parar);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) parar(); });
  document.addEventListener('keydown', e => {
    if (!ativo) return;
    if (e.key === 'Escape') parar();
    else if (e.key === 'ArrowRight') mostrar(i + 1);
    else if (e.key === 'ArrowLeft') mostrar(i - 1);
  });

  window.MONTRA = { abrir, comecar, parar };
})();
