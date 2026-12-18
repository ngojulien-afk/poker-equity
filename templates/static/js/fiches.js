/* ═══════════════════════════════════════════════════════════
   FICHES: read-only library of course sheets (Kill Tilt).

   Content: /static/data/fiches.json, built from fiches/*.md by
   tools/build_fiches.py. Rendered with marked (vendor/marked.min.js).
   Routes: #/fiches  ·  #/fiches/<chapter>/<slug>
   "Lu" marks: localStorage pkr_fiches_read = {id: timestamp}.
═══════════════════════════════════════════════════════════ */
'use strict';

const Fiches = (() => {
  const READ_KEY = 'pkr_fiches_read';
  let DATA = null, loading = null;
  const ui = {filter:'all', q:''};
  let readMap = loadRead();

  function loadRead(){ try { return JSON.parse(localStorage.getItem(READ_KEY) || '{}') || {}; } catch { return {}; } }
  const saveRead = () => localStorage.setItem(READ_KEY, JSON.stringify(readMap));
  const isRead = id => !!readMap[id];

  function load(){
    if (DATA) return Promise.resolve(DATA);
    if (!loading) loading = fetch(`/static/data/fiches.json?v=${window.APP_V || ''}`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => {
        d.chapters.forEach(c => c.fiches.forEach(f => {
          f.chapter = c;
          f.plain = (f.full + ' ' + f.md).replace(/[*_#|>`]/g, ' ').replace(/\s+/g, ' ');
          f.norm = norm(f.plain);
        }));
        return (DATA = d);
      })
      .catch(e => { loading = null; throw e; });
    return loading;
  }

  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const all = () => DATA ? DATA.chapters.flatMap(c => c.fiches) : [];
  const find = id => all().find(f => f.id === id);

  function md(src){
    if (!window.marked) return `<pre class="code">${esc(src)}</pre>`;
    const html = marked.parse(src, {gfm:true, breaks:false});
    // wide tables scroll horizontally instead of breaking the layout
    return html.replace(/<table>/g, '<div class="fi-table"><table>').replace(/<\/table>/g, '</table></div>');
  }

  /* ─── Entry point from the router ─── */
  function show(chap, slug){
    const root = $('#view-fiches');
    if (!DATA){
      root.innerHTML = `<div class="card empty">Chargement des fiches…</div>`;
      load().then(() => show(chap, slug))
        .catch(() => { root.innerHTML = `<div class="card empty"><div class="h2">Fiches indisponibles</div>Vérifie ta connexion puis recharge la page.</div>`; });
      return;
    }
    const f = chap && slug ? find(`${chap}/${slug}`) : null;
    if (f) renderFiche(f); else renderList();
  }

  /* ─── Library ─── */
  function filtered(){
    const q = norm(ui.q.trim());
    const words = q ? q.split(/\s+/) : [];
    return all().filter(f =>
      (ui.filter === 'all' || (ui.filter === 'unread' ? !isRead(f.id) : f.chapter.id === ui.filter)) &&
      words.every(w => f.norm.includes(w)));
  }

  function snippet(f){
    const q = norm(ui.q.trim()).split(/\s+/)[0];
    if (!q) return '';
    const i = f.norm.indexOf(q);
    if (i < 0) return '';
    const a = Math.max(0, i - 50), b = Math.min(f.plain.length, i + q.length + 70);
    const s = f.plain.slice(a, b);
    const j = i - a;
    return `<div class="fi-snip">${a ? '…' : ''}${esc(s.slice(0, j))}<mark>${esc(s.slice(j, j + q.length))}</mark>${esc(s.slice(j + q.length))}${b < f.plain.length ? '…' : ''}</div>`;
  }

  function ficheRow(f){
    const r = isRead(f.id);
    return `<a class="fi-row${r ? ' read' : ''}" href="#/fiches/${f.id}">
      <span class="fi-num">${esc(f.num || '•')}</span>
      <span class="fi-main"><span class="fi-title">${esc(f.title)}</span>${snippet(f)}</span>
      <span class="fi-ck" title="${r ? 'Lue' : 'Pas encore lue'}">${r ? ICON.check : ''}</span>
    </a>`;
  }

  function renderList(){
    const root = $('#view-fiches');
    document.title = 'Fiches · PokerEquity';
    if (!root.dataset.built){
      root.innerHTML = `
        <div class="page-head"><div class="h1">Fiches</div><span class="num muted" id="fi-progress"></span></div>
        <div class="n-search"><input type="search" id="fi-q" placeholder="Rechercher : c-bet, bounty, check-raise…" autocomplete="off"></div>
        <div class="seg" id="fi-filter" style="margin:10px 0 14px"></div>
        <div id="fi-list"></div>`;
      root.dataset.built = '1';
      $('#fi-q', root).addEventListener('input', debounce(e => { ui.q = e.target.value; renderItems(); }, 120));
    }
    renderItems();
  }

  function renderItems(){
    const root = $('#view-fiches');
    if (!root.dataset.built) return renderList();
    const list = all();
    const nRead = list.filter(f => isRead(f.id)).length;
    $('#fi-progress').textContent = `${nRead}/${list.length} lues`;
    const F = [['all', 'Tout', list.length], ...DATA.chapters.map(c => [c.id, c.short || c.title, c.fiches.length]), ['unread', 'Non lues', list.length - nRead]];
    $('#fi-filter').innerHTML = F.map(([k, l, n]) => `<button class="${ui.filter === k ? 'on' : ''}" data-fi="filter" data-v="${k}">${esc(l)}<span class="count">${n}</span></button>`).join('');
    if ($('#fi-q').value !== ui.q) $('#fi-q').value = ui.q;
    const items = filtered();
    const box = $('#fi-list');
    if (!items.length){ box.innerHTML = `<div class="card empty">${ui.filter === 'unread' && !ui.q ? 'Bravo, tu as tout lu ✓' : 'Aucune fiche ne correspond.'}</div>`; return; }
    box.innerHTML = DATA.chapters.map(c => {
      const fs = items.filter(f => f.chapter === c);
      if (!fs.length) return '';
      const done = c.fiches.filter(f => isRead(f.id)).length;
      const intro = c.intro && !ui.q && ui.filter !== 'unread'
        ? `<details class="fi-intro"><summary>★ L'essentiel du chapitre</summary><div class="fi-md">${md(c.intro.replace(/^##[^\n]*\n/, ''))}</div></details>` : '';
      return `<div class="card fi-chap">
        <div class="fi-chap-h"><div><div class="h2">${esc(c.title)}</div><div class="fi-sub">${esc(c.sub || '')}</div></div>
          <span class="fi-chap-n num">${done}/${c.fiches.length}</span></div>
        ${intro}
        <div class="fi-rows">${fs.map(ficheRow).join('')}</div></div>`;
    }).join('');
  }

  /* ─── Reader ─── */
  function renderFiche(f){
    const root = $('#view-fiches');
    delete root.dataset.built;
    document.title = `${f.title} · Fiches`;
    const list = f.chapter.fiches, i = list.indexOf(f);
    const prev = list[i - 1], next = list[i + 1];
    const r = isRead(f.id);
    root.innerHTML = `
      <div class="page-head top"><a class="back-btn" href="#/fiches" aria-label="Retour">${ICON.back}</a>
        <div style="flex:1;min-width:0"><div class="fi-kicker">${esc(f.chapter.title)}${f.num ? ` · Fiche ${esc(f.num)}` : ''}</div>
        <div class="h1">${esc(f.title)}</div>${f.crumb ? `<div class="fi-sub" style="margin-top:4px">${esc(f.crumb)}</div>` : ''}</div></div>
      <article class="card fi-md fi-doc">${md(f.md)}</article>
      <div class="row" style="margin-top:12px">
        <button class="btn grow ${r ? '' : 'btn-primary'}" data-fi="read" data-v="${esc(f.id)}">${r ? ICON.check + ' Lue · marquer non lue' : ICON.check + ' Marquer comme lue'}</button>
      </div>
      <div class="fi-nav">
        ${prev ? `<a class="btn" href="#/fiches/${prev.id}">${ICON.back}<span>${esc(prev.num ? 'Fiche ' + prev.num : 'Précédente')}</span></a>` : '<span></span>'}
        ${next ? `<a class="btn" href="#/fiches/${next.id}"><span>${esc(next.num ? 'Fiche ' + next.num : 'Suivante')}</span><span class="fi-flip">${ICON.back}</span></a>` : '<span></span>'}
      </div>`;
    window.scrollTo({top:0});
  }

  function onClick(e){
    const b = e.target.closest('[data-fi]');
    if (!b) return;
    const v = b.dataset.v;
    switch (b.dataset.fi){
      case 'filter': ui.filter = v; renderItems(); break;
      case 'read': {
        if (readMap[v]) delete readMap[v]; else readMap[v] = Date.now();
        saveRead();
        const f = find(v);
        if (f) renderFiche(f);
        toast(readMap[v] ? 'Fiche marquée comme lue ✓' : 'Marquée non lue');
        break;
      }
    }
  }

  function init(){ $('#view-fiches').addEventListener('click', onClick); }

  return {init, show};
})();
