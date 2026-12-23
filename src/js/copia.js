/* CÓPIA DE SEGURANÇA: guarda e repõe todos os dados do programa num só ficheiro. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const PREFIXO = 'postais-cervaes:';
  const ULTIMA = PREFIXO + 'ultima-copia';

  function textoUltima() {
    const t = +localStorage.getItem(ULTIMA) || 0;
    if (!t) return 'Ainda não fez nenhuma cópia';
    const dias = Math.floor((Date.now() - t) / 86400000);
    return dias === 0 ? 'Última cópia: hoje' : dias === 1 ? 'Última cópia: ontem' : `Última cópia: há ${dias} dias`;
  }
  // lembrar de fazer cópia: há dados e a última cópia tem mais de 30 dias
  function precisaCopia() {
    const t = +localStorage.getItem(ULTIMA) || 0;
    const temDados = !!(localStorage.getItem(PREFIXO + 'pessoas') || localStorage.getItem(PREFIXO + 'ficha'));
    return temDados && (!t || Date.now() - t > 30 * 86400000);
  }

  async function juntarTudo() {
    await window.APP.gravarJa(); // incluir o trabalho que está aberto
    const local = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(PREFIXO) && k !== ULTIMA) local[k] = localStorage.getItem(k);
    }
    const fotos = [];
    for (const f of await window.BD.todos('fotos')) {
      fotos.push({ id: f.id, criado: f.criado, blob: await window.BD.blobParaDataURL(f.blob), mini: await window.BD.blobParaDataURL(f.mini) });
    }
    const trabalhos = await window.BD.todos('trabalhos');
    return { programa: 'postais-cervaes', tipo: 'copia-de-seguranca', versao: 1, criado: new Date().toISOString(), local, fotos, trabalhos };
  }

  async function guardar(botao) {
    const txt = botao.innerHTML; botao.disabled = true; botao.textContent = 'A juntar tudo…';
    try {
      const dados = JSON.stringify(await juntarTudo());
      const d = new Date();
      const nome = `Postais Cervães - cópia ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.postais-copia`;
      if (window.api && window.api.guardarFicheiro) {
        const r = await window.api.guardarFicheiro('copia', nome, dados);
        if (!r || !r.caminho) return;
        window.APP.toast('✔ Cópia guardada em: ' + r.caminho, 4500);
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([dados], { type: 'application/json' })); a.download = nome; a.click();
      }
      localStorage.setItem(ULTIMA, String(Date.now()));
      mostrarInfo();
    } catch (e) {
      window.APP.toast('Não foi possível guardar a cópia: ' + e.message, 5000);
    } finally { botao.disabled = false; botao.innerHTML = txt; }
  }

  async function repor(txt) {
    let d;
    try { d = JSON.parse(txt); } catch (e) { d = null; }
    if (!d || d.programa !== 'postais-cervaes' || d.tipo !== 'copia-de-seguranca' || typeof d.local !== 'object') {
      window.APP.toast('Este ficheiro não é uma cópia de segurança dos Postais Cervães.', 4500); return;
    }
    const quando = d.criado ? new Date(d.criado).toLocaleDateString('pt-PT') : '?';
    if (!confirm(`Repor a cópia de ${quando}?\n\nOs dados da Junta, as pessoas e as definições deste computador são substituídos pelos da cópia. As fotografias e os trabalhos da cópia são acrescentados.`)) return;
    try {
      Object.entries(d.local).forEach(([k, v]) => { if (k.startsWith(PREFIXO) && typeof v === 'string') localStorage.setItem(k, v); });
      for (const f of d.fotos || []) {
        await window.BD.por('fotos', { id: f.id, criado: f.criado, blob: await window.BD.dataURLParaBlob(f.blob), mini: await window.BD.dataURLParaBlob(f.mini) });
      }
      for (const t of d.trabalhos || []) if (t && t.id && t.state) await window.BD.por('trabalhos', t);
      localStorage.setItem(ULTIMA, String(Date.now()));
      alert('Cópia reposta com sucesso. O programa vai recomeçar.');
      location.reload();
    } catch (e) {
      window.APP.toast('Não foi possível repor a cópia: ' + e.message, 5000);
    }
  }
  async function escolherERepor() {
    if (window.api && window.api.abrirFicheiro) {
      const txt = await window.api.abrirFicheiro('copia');
      if (txt) repor(txt);
    } else {
      const i = document.createElement('input');
      i.type = 'file'; i.accept = '.postais-copia,.json';
      i.onchange = () => i.files[0] && i.files[0].text().then(repor);
      i.click();
    }
  }
  function mostrarInfo() { $('#copia-info').textContent = textoUltima() + '.'; }
  function abrir() { mostrarInfo(); $('#copia').showModal(); }

  document.querySelectorAll('[data-acao=copia]').forEach(b => { b.onclick = e => { e.preventDefault(); abrir(); }; });
  $('#copia-guardar').onclick = e => guardar(e.currentTarget);
  $('#copia-repor').onclick = escolherERepor;
  $('#copia-fechar').onclick = () => $('#copia').close();

  window.COPIA = { textoUltima, precisaCopia, abrir, juntarTudo, repor };
})();
