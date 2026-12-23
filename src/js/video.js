/* POSTAL ANIMADO: o cartaz com neve, estrelas, confetes, corações ou fogo de
   artifício a mexer, gravado num vídeo MP4 para o WhatsApp e o Facebook. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);

  const EFEITOS = [
    { id: 'neve', nome: '❄️ Neve' },
    { id: 'fogo', nome: '🎆 Fogo de artifício' },
    { id: 'coracoes', nome: '❤️ Corações' },
    { id: 'confetes', nome: '🎉 Confetes' },
    { id: 'petalas', nome: '🌸 Pétalas' },
    { id: 'estrelas', nome: '✨ Estrelas a brilhar' },
  ];
  function efeitoDe(oc) {
    if (['natal', 'boas-festas', 'reis', '8-dezembro'].includes(oc)) return 'neve';
    if (['ano-novo', '5-outubro', '1-dezembro', '10-junho'].includes(oc)) return 'fogo';
    if (['namorados', 'vila-verde'].includes(oc)) return 'coracoes';
    if (['carnaval', 'festa', 'aniversario', 'evento'].includes(oc)) return 'confetes';
    if (['25-abril', 'pascoa', '1-maio'].includes(oc)) return 'petalas';
    return 'estrelas';
  }

  // gerador aleatório com semente (o mesmo vídeo sempre)
  function rng(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

  let claro = true; // o cartaz é claro? (muda a cor da neve e do fogo de artifício)
  let img = null, efeito = 'neve', cores = ['#c8102e', '#f3b61f', '#1f5fa8'], parts = [], raf = 0, t0 = 0, aGravar = false;
  const cv = () => $('#video-canvas');

  /* ---------- partículas ---------- */
  function criar(W, H) {
    const r = rng(7), P = [];
    const n = { neve: 170, confetes: 140, coracoes: 34, petalas: 70, estrelas: 46, fogo: 0 }[efeito];
    for (let i = 0; i < n; i++) {
      P.push({
        x: r() * W, y: r() * H, s: r(), a: r() * Math.PI * 2, v: 0.4 + r() * 0.9,
        c: cores[Math.floor(r() * cores.length)], rot: r() * Math.PI * 2, vr: (r() - 0.5) * 0.12, fase: r() * 10,
      });
    }
    return P;
  }
  function coracao(g, x, y, s) {
    g.beginPath();
    g.moveTo(x, y + s * 0.35);
    g.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.45, y - s * 0.95, x, y - s * 0.45);
    g.bezierCurveTo(x + s * 0.45, y - s * 0.95, x + s * 0.9, y - s * 0.25, x, y + s * 0.35);
    g.fill();
  }
  function estrela(g, x, y, s) {
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? s * 0.22 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  }

  function desenhar(t) { // t em segundos
    const c = cv(), g = c.getContext('2d'), W = c.width, H = c.height, u = Math.min(W, H) / 100;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    // cartaz com aparecimento suave e aproximação lenta
    const entra = Math.min(1, t / 0.6), z = 1 + 0.035 * Math.min(1, t / 12);
    g.save();
    g.globalAlpha = entra;
    g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
    if (img) g.drawImage(img, 0, 0, W, H);
    g.restore();
    g.save();
    const caem = (p, vel) => ((p.y + t * vel * p.v) % (H + 40 * u)) - 20 * u;
    if (efeito === 'neve') {
      const cor = claro ? '#9fc3ea' : '#ffffff';
      g.fillStyle = cor; g.strokeStyle = cor; g.lineCap = 'round';
      parts.forEach(p => {
        const y = caem(p, 9 * u), x = p.x + Math.sin(t * 1.3 + p.fase) * 3 * u;
        g.globalAlpha = (claro ? 0.55 : 0.7) + p.s * 0.3;
        if (p.s > 0.72) { // floco de neve com seis braços
          const r = (1.1 + (p.s - 0.72) * 4) * u, a0 = p.rot + t * p.vr * 4;
          g.lineWidth = Math.max(1, 0.22 * u);
          g.beginPath();
          for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
          g.stroke();
        } else {
          g.beginPath(); g.arc(x, y, (0.3 + p.s * 0.7) * u, 0, Math.PI * 2); g.fill();
        }
      });
    } else if (efeito === 'confetes') {
      parts.forEach(p => {
        const y = caem(p, 14 * u), x = p.x + Math.sin(t * 2 + p.fase) * 2.5 * u;
        g.save(); g.translate(x, y); g.rotate(p.rot + t * p.vr * 30);
        g.scale(1, Math.cos(t * 4 + p.fase)); g.fillStyle = p.c; g.globalAlpha = 0.9;
        g.fillRect(-0.9 * u, -0.45 * u, 1.8 * u, 0.9 * u); g.restore();
      });
    } else if (efeito === 'petalas') {
      parts.forEach(p => {
        const y = caem(p, 8 * u), x = p.x + Math.sin(t * 1.1 + p.fase) * 4 * u;
        g.save(); g.translate(x, y); g.rotate(p.rot + t * p.vr * 12);
        g.fillStyle = p.c; g.globalAlpha = 0.85;
        g.beginPath(); g.ellipse(0, 0, (0.9 + p.s * 0.8) * u, (0.45 + p.s * 0.3) * u, 0, 0, Math.PI * 2); g.fill(); g.restore();
      });
    } else if (efeito === 'coracoes') {
      parts.forEach(p => {
        const sobe = (H + 20 * u) - ((p.y + t * 7 * u * p.v) % (H + 30 * u));
        const x = p.x + Math.sin(t * 1.4 + p.fase) * 3 * u;
        g.globalAlpha = Math.max(0, Math.min(0.85, sobe / H + 0.2));
        g.fillStyle = p.c; coracao(g, x, sobe, (1.6 + p.s * 2.2) * u);
      });
    } else if (efeito === 'estrelas') {
      parts.forEach(p => {
        const k = 0.5 + 0.5 * Math.sin(t * (1.5 + p.v * 2) + p.fase);
        g.globalAlpha = 0.25 + k * 0.75; g.fillStyle = p.s > 0.5 ? '#fff6c8' : p.c;
        g.shadowColor = 'rgba(255,230,140,.9)'; g.shadowBlur = 2 * u;
        estrela(g, p.x, p.y, (0.8 + p.s * 1.8) * u * (0.6 + k * 0.6));
      });
    } else if (efeito === 'fogo') {
      // um rebentamento a cada 0,7 s, em sítios diferentes (parte de cima)
      const r = rng(11);
      const lista = [];
      for (let i = 0; i < 60; i++) lista.push({ t: i * 0.7, x: (0.12 + r() * 0.76) * W, y: (0.08 + r() * 0.4) * H, c: cores[i % cores.length], n: 34 + Math.floor(r() * 16) });
      g.globalCompositeOperation = claro ? 'source-over' : 'lighter';
      lista.forEach(f => {
        const dt = t - f.t;
        if (dt < 0 || dt > 2) return;
        const raio = Math.min(1, dt / 0.9) * 16 * u, queda = dt * dt * 3 * u;
        g.globalAlpha = Math.max(0, 1 - dt / 2);
        g.fillStyle = f.c;
        for (let i = 0; i < f.n; i++) {
          const a = i / f.n * Math.PI * 2;
          for (let k = 0; k < 3; k++) {
            const rr = raio * (1 - k * 0.12);
            g.beginPath(); g.arc(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr + queda, (0.45 - k * 0.1) * u, 0, Math.PI * 2); g.fill();
          }
        }
        g.globalAlpha = Math.max(0, 0.5 - dt);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(f.x, f.y, 2.2 * u * (1 - dt / 2), 0, Math.PI * 2); g.fill();
      });
    }
    g.restore();
  }

  function animar() {
    cancelAnimationFrame(raf);
    t0 = performance.now();
    const passo = () => { desenhar((performance.now() - t0) / 1000); raf = requestAnimationFrame(passo); };
    passo();
  }

  function mudarEfeito(id) {
    efeito = id;
    document.querySelectorAll('#video-efeitos button').forEach(b => b.classList.toggle('on', b.dataset.e === id));
    parts = criar(cv().width, cv().height);
    if (!aGravar) animar();
  }

  async function abrir() {
    const A = window.APP;
    if (!window.api) { A.toast('O postal animado só funciona dentro do programa instalado.'); return; }
    if (typeof MediaRecorder === 'undefined') { A.toast('Este computador não consegue gravar vídeo.'); return; }
    $('#video-estado').textContent = 'A preparar o cartaz…';
    $('#video-guardar').disabled = true;
    $('#video-efeitos').innerHTML = EFEITOS.map(e => `<button class="btn" data-e="${e.id}">${e.nome}</button>`).join('');
    document.querySelectorAll('#video-efeitos button').forEach(b => { b.onclick = () => mudarEfeito(b.dataset.e); });
    $('#video').showModal();
    const st = A.state, o = A.occ();
    const p = st.modo === 'pb' ? { c1: '#555', c2: '#999', c3: '#ccc' } : o.paleta;
    cores = [p.c1, p.c2, p.c3, '#ffffff'];
    const s = await A.estadoParaExportar();
    const f = A.fmt();
    const nomes = st.comNomes ? A.listaNomes() : [];
    const r = await window.api.exportar({ devolver: true, modo: 'png', state: s, formato: f, nomes: nomes.slice(0, 1), longo: 1920, margem: 0, nome: 'x.png' });
    if (!r || !r.ok || !r.png) { $('#video-estado').textContent = 'Não foi possível preparar o cartaz.'; return; }
    img = new Image();
    await new Promise(res => { img.onload = res; img.src = r.png; });
    // medidas pares (exigência do formato de vídeo), lado maior no máximo 1920
    // medir a claridade do cartaz
    const amostra = document.createElement('canvas'); amostra.width = 24; amostra.height = 24;
    const ga = amostra.getContext('2d'); ga.drawImage(img, 0, 0, 24, 24);
    const px = ga.getImageData(0, 0, 24, 24).data; let lum = 0;
    for (let i = 0; i < px.length; i += 4) lum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    claro = lum / (px.length / 4) > 140;
    const k = Math.min(1, 1920 / Math.max(img.width, img.height));
    const c = cv();
    c.width = Math.round(img.width * k / 2) * 2; c.height = Math.round(img.height * k / 2) * 2;
    mudarEfeito(efeitoDe(o.id));
    $('#video-estado').textContent = nomes.length > 1 ? `O vídeo é feito com o primeiro nome da lista (${window.POSTER.pessoaDeLinha(nomes[0]).nome}).` : '';
    $('#video-guardar').disabled = false;
  }

  async function gravar() {
    const A = window.APP, c = cv(), dur = +$('#video-dur').value || 6;
    const tipos = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    const tipo = tipos.find(t => MediaRecorder.isTypeSupported(t));
    if (!tipo) { A.toast('Este computador não consegue gravar vídeo.'); return; }
    const ext = tipo.startsWith('video/mp4') ? 'mp4' : 'webm';
    const bt = $('#video-guardar');
    bt.disabled = true; aGravar = true;
    document.querySelectorAll('#video-efeitos button').forEach(b => { b.disabled = true; });
    try {
      const stream = c.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: tipo, videoBitsPerSecond: 6e6 });
      const pedacos = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) pedacos.push(e.data); };
      const fim = new Promise(res => { rec.onstop = res; });
      animar();
      rec.start(500);
      const inicio = performance.now();
      await new Promise(res => {
        const tick = () => {
          const seg = (performance.now() - inicio) / 1000;
          $('#video-estado').textContent = `🔴 A gravar… ${Math.min(dur, Math.ceil(seg))} de ${dur} segundos`;
          if (seg >= dur) res(); else setTimeout(tick, 200);
        };
        tick();
      });
      rec.stop();
      await fim;
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(pedacos, { type: tipo });
      $('#video-estado').textContent = 'A guardar…';
      const nome = A.nomeFicheiro(ext).replace(/\.(mp4|webm)$/, ` (animado).${ext}`);
      const r = await window.api.guardarFicheiro('video', nome, new Uint8Array(await blob.arrayBuffer()));
      $('#video-estado').textContent = r && r.caminho ? `✔ Vídeo guardado (${(blob.size / 1048576).toFixed(1)} MB): ${r.caminho}` : 'Não foi guardado.';
      return r;
    } catch (e) {
      $('#video-estado').textContent = 'Não foi possível gravar: ' + e.message;
    } finally {
      aGravar = false; bt.disabled = false;
      document.querySelectorAll('#video-efeitos button').forEach(b => { b.disabled = false; });
    }
  }

  document.querySelectorAll('[data-acao=video]').forEach(b => { b.onclick = e => { e.preventDefault(); abrir(); }; });
  $('#video-guardar').onclick = gravar;
  $('#video-fechar').onclick = () => $('#video').close();
  $('#video').addEventListener('close', () => cancelAnimationFrame(raf));

  window.VIDEO = { abrir, gravar, desenhar, EFEITOS, efeitoDe, mudarEfeito };
})();
