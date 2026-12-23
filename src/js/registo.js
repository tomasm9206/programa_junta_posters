/* LIVRO DE REGISTO: os editais, atestados e declarações emitidos (número, data, requerente). */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = t => window.POSTER.esc(t == null ? '' : String(t));
  const GUARDAR = 'postais-cervaes:registo';
  const NOME_SERIE = { atestados: 'Atestados e declarações', editais: 'Editais' };
  let serie = '', ano = '';

  const ordenar = l => l.slice().sort((a, b) => (b.data || '').localeCompare(a.data || ''));
  const anoDe = r => { const m = /\/(\d{4})$/.exec(r.numero || ''); return m ? m[1] : (r.data || '').slice(0, 4); };
  const dataPT = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('pt-PT'); };
  function filtrados() { return ordenar(window.APP.registo()).filter(r => (!serie || r.serie === serie) && (!ano || anoDe(r) === ano)); }

  function desenhar() {
    const l = filtrados();
    $('#rg-conta').textContent = `${l.length} ${l.length === 1 ? 'documento' : 'documentos'}`;
    $('#rg-excel').disabled = !l.length;
    if (!l.length) {
      $('#rg-tabela').innerHTML = '<table><tbody><tr><td class="vazio">Ainda não há documentos registados.<br>Quando imprimir ou guardar um edital, atestado ou declaração, ele aparece aqui.</td></tr></tbody></table>';
      return;
    }
    $('#rg-tabela').innerHTML = `<table><thead><tr><th>N.º</th><th>Data</th><th>Documento</th><th>Requerente / assunto</th><th>Finalidade</th><th></th></tr></thead><tbody>${l.map(r => `
      <tr><td><b>${esc(r.numero)}</b><div class="pe-morada">${esc(NOME_SERIE[r.serie] || '')}</div></td><td>${dataPT(r.data)}</td><td>${esc(r.tipo)}</td><td>${esc(r.assunto)}</td><td>${esc(r.finalidade)}</td>
      <td class="pe-acoes"><button class="btn mini" data-apagar="${esc(r.serie)}|${esc(r.numero)}" title="Apagar este registo (p. ex. um teste)">🗑️</button></td></tr>`).join('')}</tbody></table>`;
    $('#rg-tabela').querySelectorAll('[data-apagar]').forEach(b => {
      b.onclick = () => {
        const [s, n] = b.dataset.apagar.split('|');
        if (!confirm(`Apagar o registo n.º ${n}? (o número não volta a ser usado)`)) return;
        const lista = window.APP.registo().filter(r => !(r.serie === s && r.numero === n));
        localStorage.setItem(GUARDAR, JSON.stringify(lista));
        desenhar();
      };
    });
  }

  function abrir() {
    const anos = [...new Set(window.APP.registo().map(anoDe).concat(String(new Date().getFullYear())))].filter(Boolean).sort().reverse();
    if (!anos.includes(ano)) ano = String(new Date().getFullYear());
    $('#rg-ano').innerHTML = anos.map(a => `<option value="${a}">${a}</option>`).join('') + '<option value="">Todos os anos</option>';
    $('#rg-ano').value = ano;
    desenhar();
    $('#registo').showModal();
  }

  async function exportarExcel() {
    const cel = v => { const t = String(v == null ? '' : v); return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const linhas = [['Série', 'Número', 'Data', 'Documento', 'Requerente / assunto', 'Finalidade']]
      .concat(filtrados().reverse().map(r => [NOME_SERIE[r.serie] || r.serie, r.numero, dataPT(r.data), r.tipo, r.assunto, r.finalidade]));
    const csv = '\ufeff' + linhas.map(l => l.map(cel).join(';')).join('\r\n');
    const nome = `Livro de registo${ano ? ' ' + ano : ''}.csv`;
    if (window.api && window.api.guardarFicheiro) {
      const r = await window.api.guardarFicheiro('csv', nome, csv);
      if (r && r.caminho) window.APP.toast('✔ Guardado: ' + r.caminho, 4000);
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = nome; a.click();
    }
  }

  document.querySelectorAll('[data-acao=registo]').forEach(b => { b.onclick = e => { e.preventDefault(); abrir(); }; });
  $('#rg-fechar').onclick = () => $('#registo').close();
  $('#rg-ano').onchange = e => { ano = e.target.value; desenhar(); };
  $('#rg-serie').querySelectorAll('button').forEach(b => {
    b.onclick = () => { serie = b.dataset.s; $('#rg-serie').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); desenhar(); };
  });
  $('#rg-excel').onclick = exportarExcel;

  window.REGISTO = { abrir };
})();
