/* PESSOAS DA FREGUESIA
   Lista guardada só neste computador: nome, data de nascimento e morada.
   Serve para: aniversários (lembretes no ecrã inicial), postais com o nome de
   cada pessoa e etiquetas de morada para os envelopes. */
(function () {
  'use strict';
  const CHAVE = 'postais-cervaes:pessoas';
  const $ = s => document.querySelector(s);
  const D = window.DADOS;

  /* ---------- guardar / ler ---------- */
  function todas() {
    try { const l = JSON.parse(localStorage.getItem(CHAVE) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function gravar(lista) {
    lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
    localStorage.setItem(CHAVE, JSON.stringify(lista));
    if (window.APP && window.APP.aoMudarPessoas) window.APP.aoMudarPessoas();
  }
  const novoId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  /* ---------- datas ---------- */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  // aceita 15/03/1936, 15-3-1936, 15.03.1936, 1936-03-15 e o número de série do Excel
  function lerData(t) {
    t = String(t || '').trim();
    if (!t) return '';
    let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(t);
    let d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
    if (!d) {
      m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/.exec(t);
      if (m) { let y = +m[3]; if (y < 100) y += y > (new Date().getFullYear() % 100) ? 1900 : 2000; d = new Date(y, +m[2] - 1, +m[1]); if (d.getMonth() !== +m[2] - 1) d = null; }
    }
    if (!d && /^\d{4,5}$/.test(t) && +t > 1000 && +t < 80000) { d = new Date(1899, 11, 30); d.setDate(d.getDate() + +t); }
    if (!d || isNaN(d) || d.getFullYear() < 1890 || d > new Date()) return '';
    return iso(d);
  }
  function dataDe(isoTxt) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoTxt || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function idade(p, ref) {
    const n = dataDe(p.nascimento); if (!n) return null;
    ref = ref || new Date();
    let a = ref.getFullYear() - n.getFullYear();
    if (ref.getMonth() < n.getMonth() || (ref.getMonth() === n.getMonth() && ref.getDate() < n.getDate())) a--;
    return a;
  }
  // próximos aniversários: [{ p, data, faltam, idade }]
  function aniversarios(dias, ref) {
    ref = ref || new Date(); ref = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
    const r = [];
    todas().forEach(p => {
      const n = dataDe(p.nascimento); if (!n) return;
      let d = new Date(ref.getFullYear(), n.getMonth(), n.getDate());
      if (n.getMonth() === 1 && n.getDate() === 29 && d.getMonth() !== 1) d = new Date(ref.getFullYear(), 1, 28); // 29 de fevereiro
      if (d < ref) d = new Date(ref.getFullYear() + 1, n.getMonth(), n.getDate());
      const faltam = Math.round((d - ref) / 86400000);
      if (faltam <= dias) r.push({ p, data: d, faltam, idade: d.getFullYear() - n.getFullYear() });
    });
    return r.sort((a, b) => a.faltam - b.faltam || a.p.nome.localeCompare(b.p.nome, 'pt'));
  }
  // linha para a lista de nomes do postal: "D. Maria Silva (90 anos)"
  const linhaComIdade = (p, anos) => anos ? `${p.nome} (${anos} anos)` : p.nome;
  function procurar(nome) {
    const n = norm(window.POSTER.pessoaDeLinha(nome).nome);
    return todas().find(p => norm(p.nome) === n) || null;
  }
  function comIdadeMinima(min) { return todas().filter(p => min ? (idade(p) || 0) >= min : true); }

  /* ---------- importar do Excel (copiar e colar) ou de um ficheiro CSV ---------- */
  function separarLinha(l, sep) {
    if (sep !== ',' && sep !== ';') return l.split(sep);
    const out = []; let cur = '', q = false;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (c === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
      else if (c === sep && !q) { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out;
  }
  function importarTexto(txt) {
    const linhas = String(txt || '').replace(/\r/g, '').split('\n').filter(l => l.trim());
    if (!linhas.length) return { novos: 0, repetidos: 0, semNome: 0 };
    const sep = linhas[0].includes('\t') ? '\t' : (linhas[0].split(';').length > linhas[0].split(',').length ? ';' : (linhas[0].includes(',') ? ',' : '\t'));
    let cab = separarLinha(linhas[0], sep).map(norm);
    const temCab = cab.some(c => /^nome|^nasc|^data|^morada|^rua|^endere|^codigo|^cp$|^localidade|^lugar/.test(c));
    const col = { nome: 0, nasc: -1, morada: -1, cp: -1, loc: -1 };
    if (temCab) {
      col.nome = Math.max(0, cab.findIndex(c => /^nome/.test(c)));
      col.nasc = cab.findIndex(c => /nasc|^data/.test(c));
      col.morada = cab.findIndex(c => /morada|^rua|endere/.test(c));
      col.cp = cab.findIndex(c => /codigo|^cp$|postal/.test(c));
      col.loc = cab.findIndex(c => /localidade|^lugar|^freguesia/.test(c));
    }
    const corpo = temCab ? linhas.slice(1) : linhas;
    const lista = todas();
    const chave = p => norm(p.nome) + '|' + (p.nascimento || '');
    const existentes = new Set(lista.map(chave));
    let novos = 0, repetidos = 0, semNome = 0;
    corpo.forEach(l => {
      const c = separarLinha(l, sep).map(x => x.trim());
      const nome = c[col.nome] || '';
      if (!nome) { semNome++; return; }
      let nascimento = '', morada = '';
      if (temCab) {
        nascimento = col.nasc >= 0 ? lerData(c[col.nasc]) : '';
        morada = [col.morada >= 0 ? c[col.morada] : '', [col.cp >= 0 ? c[col.cp] : '', col.loc >= 0 ? c[col.loc] : ''].filter(Boolean).join(' ')].filter(Boolean).join('\n');
      } else { // sem cabeçalho: nome, (data), (morada…)
        const resto = c.slice(1);
        const iData = resto.findIndex(x => lerData(x));
        if (iData >= 0) { nascimento = lerData(resto[iData]); resto.splice(iData, 1); }
        morada = resto.filter(Boolean).join('\n');
      }
      const p = { id: novoId(), nome, nascimento, morada };
      if (existentes.has(chave(p))) { repetidos++; return; }
      existentes.add(chave(p)); lista.push(p); novos++;
    });
    gravar(lista);
    return { novos, repetidos, semNome };
  }
  // ficheiros CSV do Excel vêm muitas vezes em Windows-1252
  async function lerFicheiro(file) {
    const buf = await file.arrayBuffer();
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { return new TextDecoder('windows-1252').decode(buf); }
  }

  /* ---------- janela "Pessoas da freguesia" ---------- */
  let filtro = '';
  function desenharLista() {
    const lista = todas();
    const f = norm(filtro);
    const vis = lista.filter(p => !f || norm(p.nome + ' ' + p.morada).includes(f));
    $('#pe-conta').textContent = lista.length ? `${lista.length} ${lista.length === 1 ? 'pessoa' : 'pessoas'}` + (f ? ` · ${vis.length} encontradas` : '') : '';
    const tb = $('#pe-lista');
    if (!lista.length) {
      tb.innerHTML = '<tr><td colspan="5" class="vazio">Ainda não há pessoas na lista.<br>Acrescente uma a uma em baixo, ou importe do Excel.</td></tr>';
      return;
    }
    const esc = window.POSTER.esc;
    tb.innerHTML = vis.slice(0, 500).map(p => {
      const n = dataDe(p.nascimento), a = idade(p);
      return `<tr data-id="${p.id}"><td><b>${esc(p.nome)}</b></td>
        <td>${n ? n.toLocaleDateString('pt-PT') : '<span class="muted">—</span>'}</td>
        <td>${a != null ? a + ' anos' : ''}</td>
        <td class="pe-morada">${esc(p.morada).replace(/\n/g, '<br>') || '<span class="muted">—</span>'}</td>
        <td class="pe-acoes"><button class="btn mini" data-a="editar" title="Alterar">✏️</button><button class="btn mini" data-a="apagar" title="Apagar">🗑️</button></td></tr>`;
    }).join('') + (vis.length > 500 ? `<tr><td colspan="5" class="vazio">… e mais ${vis.length - 500}. Use a procura.</td></tr>` : '');
  }
  function limparForm() {
    $('#pe-id').value = ''; $('#pe-nome').value = ''; $('#pe-nasc').value = ''; $('#pe-morada').value = '';
    $('#pe-guardar').textContent = '➕ Acrescentar';
  }
  function abrir(aba) {
    filtro = ''; $('#pe-procura').value = '';
    limparForm(); desenharLista();
    mostrarAba(aba || 'lista');
    $('#pessoas').showModal();
  }
  function mostrarAba(a) {
    document.querySelectorAll('#pessoas [data-aba]').forEach(b => b.classList.toggle('on', b.dataset.aba === a));
    $('#pe-aba-lista').hidden = a !== 'lista';
    $('#pe-aba-importar').hidden = a !== 'importar';
  }
  function ligar() {
    document.querySelectorAll('[data-acao=pessoas]').forEach(b => { b.onclick = e => { e.preventDefault(); abrir(); }; });
    $('#pe-fechar').onclick = () => $('#pessoas').close();
    document.querySelectorAll('#pessoas [data-aba]').forEach(b => { b.onclick = () => mostrarAba(b.dataset.aba); });
    $('#pe-procura').oninput = e => { filtro = e.target.value; desenharLista(); };
    $('#pe-guardar').onclick = () => {
      const nome = $('#pe-nome').value.trim();
      if (!nome) { $('#pe-nome').focus(); return; }
      const lista = todas(), id = $('#pe-id').value;
      const dados = { nome, nascimento: $('#pe-nasc').value || '', morada: $('#pe-morada').value.trim() };
      if (id) { const p = lista.find(x => x.id === id); if (p) Object.assign(p, dados); }
      else lista.push(Object.assign({ id: novoId() }, dados));
      gravar(lista); limparForm(); desenharLista(); $('#pe-nome').focus();
    };
    $('#pe-cancelar').onclick = limparForm;
    $('#pe-lista').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const id = b.closest('tr').dataset.id, lista = todas(), p = lista.find(x => x.id === id);
      if (!p) return;
      if (b.dataset.a === 'apagar') {
        if (!confirm(`Apagar ${p.nome} da lista?`)) return;
        gravar(lista.filter(x => x.id !== id)); desenharLista();
      } else {
        $('#pe-id').value = p.id; $('#pe-nome').value = p.nome; $('#pe-nasc').value = p.nascimento || ''; $('#pe-morada').value = p.morada || '';
        $('#pe-guardar').textContent = '✔ Guardar alteração';
        $('#pe-nome').focus();
      }
    };
    $('#pe-importar').onclick = () => {
      const r = importarTexto($('#pe-colar').value);
      if (!r.novos && !r.repetidos) { window.APP.toast('Não encontrei nomes. Copie as colunas do Excel (com o nome na primeira) e cole na caixa.', 4500); return; }
      $('#pe-colar').value = '';
      window.APP.toast(`✔ ${r.novos} ${r.novos === 1 ? 'pessoa acrescentada' : 'pessoas acrescentadas'}` + (r.repetidos ? ` (${r.repetidos} já estavam na lista)` : ''), 4000);
      mostrarAba('lista'); desenharLista();
    };
    $('#pe-ficheiro').onclick = () => $('#pe-file').click();
    $('#pe-file').onchange = async e => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      if (/\.xlsx?$/i.test(f.name)) { window.APP.toast('No Excel: Ficheiro → Guardar como → "CSV (separado por vírgulas)". Ou copie as colunas e cole na caixa.', 6000); return; }
      $('#pe-colar').value = await lerFicheiro(f);
      window.APP.toast('Ficheiro lido. Confirme e carregue em "Importar".');
    };
    $('#pe-apagar-tudo').onclick = () => {
      const n = todas().length; if (!n) return;
      if (!confirm(`Apagar as ${n} pessoas da lista? Esta ação não se pode desfazer (a não ser com uma cópia de segurança).`)) return;
      gravar([]); desenharLista();
    };
    $('#pe-etiquetas').onclick = () => { $('#pessoas').close(); window.ETIQUETAS.abrir('todas'); };
  }

  window.PESSOAS = { todas, gravar, idade, aniversarios, linhaComIdade, procurar, comIdadeMinima, importarTexto, lerData, abrir };
  ligar();
})();
