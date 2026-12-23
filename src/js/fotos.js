/* Galeria de fotografias guardadas no computador (IndexedDB). */
(function () {
  'use strict';
  const NOME = 'postais-cervaes', LOJA = 'fotos';
  let dbp;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open(NOME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(LOJA, { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(modo, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction(LOJA, modo), st = t.objectStore(LOJA);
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

  /* Acrescenta uma fotografia (File, Blob ou dataURL). Reduz para 2400 px. */
  async function adicionar(origem) {
    const src = typeof origem === 'string' ? origem : blobURL(origem);
    const img = await carregarImagem(src);
    const blob = await canvasBlob(img, 2400, 0.86);
    const mini = await canvasBlob(img, 220, 0.75);
    const rec = { id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), blob, mini, criado: Date.now() };
    await tx('readwrite', st => st.put(rec));
    if (typeof origem !== 'string') URL.revokeObjectURL(src);
    return rec;
  }
  const todas = async () => ((await tx('readonly', st => st.getAll())) || []).sort((a, b) => b.criado - a.criado);
  const obter = id => tx('readonly', st => st.get(id));
  const apagar = id => tx('readwrite', st => st.delete(id));

  window.FOTOS = { adicionar, todas, obter, apagar, blobURL, blobParaDataURL };
})();
