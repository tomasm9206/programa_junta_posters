/* Dados guardados no computador (IndexedDB):
   - galeria de fotografias
   - trabalhos recentes (guardados automaticamente) */
(function () {
  'use strict';
  const NOME = 'postais-cervaes';
  let dbp;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open(NOME, 2);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('fotos')) d.createObjectStore('fotos', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('trabalhos')) d.createObjectStore('trabalhos', { keyPath: 'id' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(loja, modo, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(loja, modo), st = t.objectStore(loja);
      const r = fn(st);
      t.oncomplete = () => res(r && r.result);
      t.onerror = () => rej(t.error);
    });
  }

  function carregarImagem(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }
  function canvasBlob(img, max, q) {
    const sc = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise(res => c.toBlob(res, 'image/jpeg', q));
  }
  const blobURL = b => URL.createObjectURL(b);
  function blobParaDataURL(b) {
    return new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
  }

  /* ---------- fotografias ---------- */
  async function adicionar(origem) {
    const src = typeof origem === 'string' ? origem : blobURL(origem);
    const img = await carregarImagem(src);
    const blob = await canvasBlob(img, 2400, 0.86);
    const mini = await canvasBlob(img, 220, 0.75);
    const rec = { id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), blob, mini, criado: Date.now() };
    await tx('fotos', 'readwrite', st => st.put(rec));
    if (typeof origem !== 'string') URL.revokeObjectURL(src);
    return rec;
  }
  const todas = async () => ((await tx('fotos', 'readonly', st => st.getAll())) || []).sort((a, b) => b.criado - a.criado);
  const obter = id => tx('fotos', 'readonly', st => st.get(id));
  const apagar = id => tx('fotos', 'readwrite', st => st.delete(id));

  window.FOTOS = { adicionar, todas, obter, apagar, blobURL, blobParaDataURL };

  /* ---------- trabalhos recentes ---------- */
  const MAX = 24;
  async function guardarTrabalho(rec) {
    rec.atualizado = Date.now();
    await tx('trabalhos', 'readwrite', st => st.put(rec));
    const lista = await listarTrabalhos();
    for (const velho of lista.slice(MAX)) await tx('trabalhos', 'readwrite', st => st.delete(velho.id));
  }
  const listarTrabalhos = async () => ((await tx('trabalhos', 'readonly', st => st.getAll())) || []).sort((a, b) => b.atualizado - a.atualizado);
  const apagarTrabalho = id => tx('trabalhos', 'readwrite', st => st.delete(id));

  window.TRABALHOS = { guardar: guardarTrabalho, listar: listarTrabalhos, apagar: apagarTrabalho };

  /* acesso direto às lojas (cópia de segurança) */
  window.BD = {
    todos: loja => tx(loja, 'readonly', st => st.getAll()).then(r => r || []),
    por: (loja, rec) => tx(loja, 'readwrite', st => st.put(rec)),
    blobParaDataURL,
    dataURLParaBlob: async u => {
      const m = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(u || '');
      if (!m) throw new Error('fotografia inválida');
      const bin = m[2] ? atob(m[3]) : decodeURIComponent(m[3]);
      const a = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
      return new Blob([a], { type: m[1] || 'image/jpeg' });
    },
  };
})();
