/* ═══════════════════════════════════════════════════════════
   NOTES: reads on opponents + spots to review later.

   Storage (localStorage pkr_notes, synced as kind "notes"):
     {v:1, items:{id: note}}
     note = {id, type:'spot'|'read', title, villain, tags:[],
             hero:[c,c], vill:[c,c], board:[flop×3, turn, river],
             heroPos, villPos, stack, act:{pre,flop,turn,river},
             text, review, fest, date, createdAt, updatedAt, deleted?}
     a card is "As", "Td", "7c"… (rank + suit), empty slot = null.
═══════════════════════════════════════════════════════════ */
'use strict';

const SUITS = ['s', 'h', 'd', 'c'];
const SUIT_SYM = {s:'♠', h:'♥', d:'♦', c:'♣'};
const RANKS = ['A','K','Q','J','T','9','8','7','6','5','4','3','2'];
const POSITIONS = ['UTG','UTG+1','MP','LJ','HJ','CO','BTN','SB','BB'];
const NOTE_TYPES = {spot:{label:'Spot', cls:'t-spot'}, read:{label:'Read', cls:'t-read'}};
const NOTE_TAGS = {
  spot:['SRP','3-bet pot','4-bet pot','Blind vs blind','ICM','Bulle','Table finale','Bluff','Value','Bluff-catch','Overbet','Check-raise'],
  read:['Nit','TAG','LAG','Maniac','Calling station','Récréatif','Reg','Bluffe trop','Fold trop','Limp','Slowplay','Tilt'],
};
const STREETS = [
  {k:'pre',   label:'Préflop', slots:['h0','h1'],      ph:'ex : CO open 2.2, je 3-bet 7.5 BTN, call'},
  {k:'flop',  label:'Flop',    slots:['b0','b1','b2'], ph:'ex : check, c-bet 33 %, call'},
  {k:'turn',  label:'Turn',    slots:['b3'],           ph:'ex : check, je barrel 75 %, call'},
  {k:'river', label:'River',   slots:['b4'],           ph:'ex : overbet shove 15 bb, je tank-fold'},
];
const SLOT_ORDER = ['h0','h1','b0','b1','b2','b3','b4','v0','v1'];
const SLOT_HINT = {h0:'ta 1re carte', h1:'ta 2e carte', b0:'le flop', b1:'le flop', b2:'le flop', b3:'la turn', b4:'la river', v0:'les cartes du vilain', v1:'les cartes du vilain'};

function cardHTML(c, size=''){
  if (!c) return `<span class="pc blank ${size}"></span>`;
  return `<span class="pc s-${c[1]} ${size}">${c[0]}<i>${SUIT_SYM[c[1]]}</i></span>`;
}
/* "AKs", "QQ", "T9o" from two exact cards */
function handClass(cards){
  if (!cards || !cards[0] || !cards[1]) return '';
  let [a, b] = cards;
  if (RANKS.indexOf(a[0]) > RANKS.indexOf(b[0])) [a, b] = [b, a];
  if (a[0] === b[0]) return a[0] + b[0];
  return a[0] + b[0] + (a[1] === b[1] ? 's' : 'o');
}

const Notes = (() => {
  const KEY = 'pkr_notes';
  let D = load();
  const ui = {filter:'all', q:''};
  let pendingRender = false;
  document.addEventListener('sheets-closed', () => { if (pendingRender){ pendingRender = false; render(); } });

  function load(){ try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.items) return d; } catch {} return {v:1, items:{}}; }
  const persist = () => localStorage.setItem(KEY, JSON.stringify(D));
  const list = () => Object.values(D.items).filter(n => !n.deleted)
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
  function save(n, quiet){ n.updatedAt = Date.now(); D.items[n.id] = n; persist(); Sync.markDirty('notes'); if (!quiet) render(); }
  function remove(id){ D.items[id] = {id, deleted:true, updatedAt:Date.now()}; persist(); Sync.markDirty('notes'); render(); }

  function normalize(n){
    n.tags = Array.isArray(n.tags) ? n.tags : [];
    n.hero = Array.isArray(n.hero) ? n.hero.slice(0, 2) : []; while (n.hero.length < 2) n.hero.push(null);
    n.vill = Array.isArray(n.vill) ? n.vill.slice(0, 2) : []; while (n.vill.length < 2) n.vill.push(null);
    n.board = Array.isArray(n.board) ? n.board.slice(0, 5) : []; while (n.board.length < 5) n.board.push(null);
    n.act = Object.assign({pre:'', flop:'', turn:'', river:''}, n.act || {});
    return n;
  }
  const hasCards = n => [...n.hero, ...n.vill, ...n.board].some(Boolean);
  const hasHand = n => !!n.hh || hasCards(n) || n.heroPos || n.villPos || n.stack || Object.values(n.act).some(x => x && x.trim());
  const isEmpty = n => !n.title.trim() && !n.villain.trim() && !n.text.trim() && !n.tags.length && !hasHand(n);

  const festivals = () => {
    try { return Object.values(Fest.data().items || {}).filter(f => !f.deleted).sort((a, b) => (b.start || '').localeCompare(a.start || '')); }
    catch { return []; }
  };
  const festName = id => { const f = id && festivals().find(x => x.id === id); return f ? f.name : ''; };
  const villains = () => [...new Set(list().map(n => (n.villain || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));

  function autoTitle(n){
    if (n.type === 'read') return n.villain.trim() || 'Read sans nom';
    const pos = n.heroPos && n.villPos ? `${n.heroPos} vs ${n.villPos}` : (n.heroPos || (n.villPos ? 'vs ' + n.villPos : ''));
    const parts = [pos, n.stack ? `${n.stack} bb` : ''].filter(Boolean);
    return parts.join(' · ') || handClass(n.hero) || 'Spot';
  }
  const titleOf = n => (n.title || '').trim() || autoTitle(n);

  function blank(type){
    const today = todayISO();
    const live = festivals().find(f => f.start && f.start <= today && (f.end || f.start) >= today);
    return normalize({id:uid(), type, title:'', villain:'', tags:[], heroPos:'', villPos:'', stack:'',
      text:'', review:type === 'spot', fest:live ? live.id : '', date:today, createdAt:Date.now()});
  }

  /* ─── List page ─── */
  function haystack(n){
    return [titleOf(n), n.villain, n.text, n.tags.join(' '), Object.values(n.act).join(' '), n.heroPos, n.villPos,
      handClass(n.hero), [...n.hero, ...n.board].filter(Boolean).join(' '), festName(n.fest),
      n.hh ? [n.hh.event, n.hh.site, n.hh.id, ...n.hh.players.map(p => p.name)].join(' ') : ''].join(' ').toLowerCase();
  }
  function filtered(){
    const q = ui.q.trim().toLowerCase();
    return list().filter(n => {
      normalize(n);
      if (ui.filter === 'spot' && n.type !== 'spot') return false;
      if (ui.filter === 'read' && n.type !== 'read') return false;
      if (ui.filter === 'review' && !n.review) return false;
      return !q || q.split(/\s+/).every(w => haystack(n).includes(w));
    });
  }

  function boardHTML(board, size){
    const g = (a, b) => board.slice(a, b).filter(Boolean).map(c => cardHTML(c, size)).join('');
    return [g(0, 3), g(3, 4), g(4, 5)].filter(Boolean).map(x => `<span class="pcs">${x}</span>`).join('');
  }

  function noteCard(n){
    normalize(n);
    const t = NOTE_TYPES[n.type] || NOTE_TYPES.spot;
    const hero = n.hero.some(Boolean) ? `<span class="pcs">${n.hero.map(c => cardHTML(c, 'sm')).join('')}</span>` : '';
    const board = n.board.some(Boolean) ? `<span class="n-board">${boardHTML(n.board, 'sm')}</span>` : '';
    const vill = n.vill.some(Boolean) ? `<span class="n-vs">vs</span><span class="pcs">${n.vill.map(c => cardHTML(c, 'sm')).join('')}</span>` : '';
    const cards = hero || board || vill ? `<div class="n-cards">${hero}${hero && board ? '<span class="sep"></span>' : ''}${board}${vill}</div>` : '';
    const pos = n.heroPos || n.villPos ? `${n.heroPos || '?'} vs ${n.villPos || '?'}` : '';
    const meta = [n.type === 'spot' && n.villain ? '👤 ' + esc(n.villain) : '', n.type === 'read' && pos ? esc(pos) : '',
      n.type === 'read' && n.stack ? esc(n.stack) + ' bb' : '', festName(n.fest) ? '🏆 ' + esc(festName(n.fest)) : ''].filter(Boolean).join(' · ');
    const acts = STREETS.map(s => n.act[s.k] && n.act[s.k].trim() ? n.act[s.k].trim() : '').filter(Boolean).join(' → ');
    const preview = n.text.trim() || acts;
    return `<div class="n-card" data-n="open" data-v="${n.id}" role="button" tabindex="0">
      <div class="n-top">
        <span class="pill plain ${t.cls}">${t.label}</span>
        <span class="n-title">${esc(titleOf(n))}</span>
        <span class="n-date">${n.date ? DF_DM.format(isoToDate(n.date)) : ''}</span>
        <button class="n-flag ${n.review ? 'on' : ''}" data-n="flag" data-v="${n.id}" aria-label="${n.review ? 'Marqué à revoir' : 'Marquer à revoir'}" title="À revoir">${ICON.flag}</button>
      </div>
      ${cards}
      ${meta ? `<div class="n-meta">${meta}</div>` : ''}
      ${preview ? `<div class="n-text">${esc(preview)}</div>` : ''}
      ${n.tags.length ? `<div class="n-tags">${n.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
      ${n.hh ? `<div class="n-hh"><button class="btn btn-sm btn-primary" data-n="replay" data-v="${n.id}">▶ Rejouer</button>
        <button class="btn btn-sm" data-n="share" data-v="${n.id}">${ICON.share} Partager</button>
        <span class="n-src">${esc(n.hh.site || '')}</span></div>` : ''}
    </div>`;
  }

  function render(){
    const root = $('#view-notes');
    if (!root.dataset.built){
      root.innerHTML = `
        <div class="page-head">
          <div class="h1">Notes</div>
          <button class="btn btn-sm" data-n="import" aria-label="Importer une main (screenshot ou texte)">${ICON.upload} HH</button>
          <button class="btn btn-sm" data-n="new" data-v="read">${ICON.plus} Read</button>
          <button class="btn btn-sm btn-primary" data-n="new" data-v="spot">${ICON.plus} Spot</button>
        </div>
        <div class="n-search"><input type="search" id="n-q" placeholder="Rechercher : joueur, main (AKs), tag…" autocomplete="off"></div>
        <div class="seg" id="n-filter" style="margin:10px 0 14px"></div>
        <div id="n-list"></div>`;
      root.dataset.built = '1';
      $('#n-q', root).addEventListener('input', debounce(e => { ui.q = e.target.value; renderList(); }, 120));
    }
    renderList();
  }

  function renderList(){
    const all = list().map(normalize);
    const c = {all:all.length, spot:all.filter(n => n.type === 'spot').length, read:all.filter(n => n.type === 'read').length, review:all.filter(n => n.review).length};
    const F = [['all','Tout'], ['spot','Spots'], ['read','Reads'], ['review','⚑ À revoir']];
    $('#n-filter').innerHTML = F.map(([k, l]) => `<button class="${ui.filter === k ? 'on' : ''}" data-n="filter" data-v="${k}">${l}<span class="count">${c[k]}</span></button>`).join('');
    if ($('#n-q').value !== ui.q) $('#n-q').value = ui.q;
    const box = $('#n-list');
    if (!all.length){
      box.innerHTML = `<div class="card empty">
        <div class="h2">Aucune note pour l'instant</div>
        <p style="max-width:420px;margin:0 auto 14px">Note un <b>read</b> sur un adversaire (style, tells, mains montrées) ou un <b>spot</b> à revoir : ta main, le board street par street et l'action.</p>
        <div class="row" style="justify-content:center"><button class="btn" data-n="new" data-v="read">${ICON.plus} Read</button><button class="btn btn-primary" data-n="new" data-v="spot">${ICON.plus} Spot</button></div></div>`;
      return;
    }
    const items = filtered();
    if (!items.length){ box.innerHTML = `<div class="card empty">Aucune note ne correspond.</div>`; return; }
    if (ui.filter === 'read'){
      const groups = {};
      items.forEach(n => { const k = n.villain.trim() || 'Sans nom'; (groups[k] = groups[k] || []).push(n); });
      box.innerHTML = Object.keys(groups).sort((a, b) => a === 'Sans nom' ? 1 : b === 'Sans nom' ? -1 : a.localeCompare(b, 'fr')).map(k =>
        `<div class="n-group"><div class="n-group-h"><button data-n="who" data-v="${esc(k === 'Sans nom' ? '' : k)}">👤 ${esc(k)}</button><span>${groups[k].length}</span></div>
         <div class="n-list">${groups[k].map(noteCard).join('')}</div></div>`).join('');
    } else {
      box.innerHTML = `<div class="n-list">${items.map(noteCard).join('')}</div>`;
    }
  }

  function onClick(e){
    const b = e.target.closest('[data-n]');
    if (!b) return;
    const v = b.dataset.v;
    switch (b.dataset.n){
      case 'new': noteSheet(null, v); break;
      case 'open': { const n = D.items[v]; if (n && !n.deleted) noteSheet(n); break; }
      case 'flag': { e.stopPropagation(); const n = D.items[v]; if (!n) return; n.review = !n.review; save(n, true); renderList(); toast(n.review ? 'Marqué à revoir ⚑' : 'Retiré de « à revoir »'); break; }
      case 'replay': { e.stopPropagation(); const n = D.items[v]; if (n && n.hh) HH.replay(normalize(n)); break; }
      case 'share': { e.stopPropagation(); const n = D.items[v]; if (n) HH.shareSheet(normalize(n)); break; }
      case 'import': importSheet(); break;
      case 'filter': ui.filter = v; renderList(); break;
      case 'who': if (v){ ui.q = v; ui.filter = 'all'; renderList(); window.scrollTo({top:0}); } break;
    }
  }

  /* ─── Note editor (sheet) ─── */
  function noteSheet(orig, type){
    const isNew = !orig;
    const d = normalize(orig ? clone(orig) : blank(type === 'read' ? 'read' : 'spot'));
    let changed = false, dropped = false, pendingRank = null;
    let handOpen = d.type === 'spot' || hasHand(d);
    let active = isNew && d.type === 'spot' ? 'h0' : null;
    let S = null;                                        // the sheet element
    const touch = () => { changed = true; };

    const getSlot = k => (k[0] === 'h' ? d.hero : k[0] === 'v' ? d.vill : d.board)[+k[1]];
    const setSlot = (k, c) => { (k[0] === 'h' ? d.hero : k[0] === 'v' ? d.vill : d.board)[+k[1]] = c; };
    const usedExcept = k => new Set(SLOT_ORDER.filter(x => x !== k).map(getSlot).filter(Boolean));
    function nextEmpty(from){
      const i = from ? SLOT_ORDER.indexOf(from) : -1;
      const rest = [...SLOT_ORDER.slice(i + 1), ...SLOT_ORDER.slice(0, i + 1)].filter(k => k[0] !== 'v' || from && from[0] === 'v' || SLOT_ORDER.slice(0, 7).every(getSlot));
      return rest.find(k => !getSlot(k)) || null;
    }
    function place(c){
      if (!active || usedExcept(active).has(c)) return;
      setSlot(active, c); touch();
      active = nextEmpty(active);
      renderComp();
    }

    const fests = festivals();
    const slotBtn = k => `<button type="button" class="slot ${active === k ? 'on' : ''}" data-slot="${k}" aria-label="${SLOT_HINT[k]}">${cardHTML(getSlot(k))}</button>`;
    const grp = (label, ks, cls='') => `<div class="slot-grp ${cls}"><span>${label}</span><div class="pcs">${ks.map(slotBtn).join('')}</div></div>`;

    function renderComp(){
      if (!S) return;
      const used = usedExcept(active);
      const sel = active && getSlot(active);
      $('#nf-comp', S).innerHTML = `
        <div class="slots">${grp('Moi', ['h0','h1'])}${grp('Flop', ['b0','b1','b2'])}${grp('Turn', ['b3'])}${grp('River', ['b4'])}${grp('Vilain (si montré)', ['v0','v1'], 'vill')}</div>
        <div class="ckb ${active ? '' : 'idle'}">${SUITS.map(s => RANKS.map(r => { const c = r + s;
          return `<button type="button" class="ck s-${s} ${c === sel ? 'sel' : ''}" data-c="${c}" ${used.has(c) ? 'disabled' : ''} aria-label="${c}">${r}<i>${SUIT_SYM[s]}</i></button>`; }).join('')).join('')}</div>
        <div class="comp-foot"><span class="help grow">${active ? `Choisis ${SLOT_HINT[active]}` : 'Touche une case pour la remplir ou la changer'}</span>
          <button type="button" class="btn btn-sm btn-ghost" data-clr="slot" ${active && getSlot(active) ? '' : 'disabled'}>Effacer</button>
          <button type="button" class="btn btn-sm btn-ghost" data-clr="all">Tout effacer</button></div>`;
      STREETS.forEach(st => { $(`[data-sc="${st.k}"]`, S).innerHTML = st.slots.map(getSlot).filter(Boolean).map(c => cardHTML(c, 'xs')).join(''); });
      $('#nf-title', S).placeholder = autoTitle(d);
      const hc = handClass(d.hero);
      $('#nf-hc', S).textContent = hc;
    }
    function renderChips(){
      $('#nf-hp', S).innerHTML = POSITIONS.map(p => `<button type="button" class="chip chip-sm ${d.heroPos === p ? 'on' : ''}" data-hp="${p}">${p}</button>`).join('');
      $('#nf-vp', S).innerHTML = POSITIONS.map(p => `<button type="button" class="chip chip-sm ${d.villPos === p ? 'on' : ''}" data-vp="${p}">${p}</button>`).join('');
      const tags = [...NOTE_TAGS[d.type], ...d.tags.filter(t => !NOTE_TAGS[d.type].includes(t))];
      $('#nf-tags', S).innerHTML = tags.map(t => `<button type="button" class="chip chip-sm ${d.tags.includes(t) ? 'on' : ''}" data-tag="${esc(t)}">${esc(t)}</button>`).join('');
    }
    function renderType(){
      const nf = $('.nf', S);
      nf.dataset.type = d.type;
      nf.classList.toggle('hand-open', handOpen && !d.hh);
      nf.classList.toggle('has-hh', !!d.hh);
      $$('.nf-type button', S).forEach(b => b.classList.toggle('on', b.dataset.t === d.type));
      $('#nf-text', S).placeholder = d.type === 'read'
        ? 'Ce que tu as vu : style, tailles de mise, tells, mains montrées…'
        : 'Ta réflexion, la question à te poser, ce que tu veux vérifier…';
      $('#nf-villain', S).placeholder = d.type === 'read' ? 'Nom, pseudo ou description (ex. casquette rouge, siège 3)' : 'Adversaire dans le coup (optionnel)';
      $('#nf-review', S).classList.toggle('on', !!d.review);
      renderChips(); renderComp();
    }

    const onKey = e => {
      if (!S || _sheetStack[_sheetStack.length - 1] !== S.parentElement) return;
      if (e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey || !handOpen) return;
      const k = e.key;
      if (/^[2-9tjqka]$/i.test(k)){ pendingRank = k.toUpperCase(); e.preventDefault(); return; }
      if (/^[shdc]$/i.test(k) && pendingRank){
        const c = pendingRank + k.toLowerCase(); pendingRank = null; e.preventDefault();
        if (!active) active = nextEmpty(null);
        place(c); return;
      }
      if (k === 'Backspace' || k === 'Delete'){
        e.preventDefault();
        if (active && getSlot(active)){ setSlot(active, null); touch(); }
        else {
          const i = active ? SLOT_ORDER.indexOf(active) : SLOT_ORDER.length;
          const prev = SLOT_ORDER.slice(0, i).reverse().find(getSlot);
          if (prev){ setSlot(prev, null); active = prev; touch(); }
        }
        renderComp();
      }
    };

    openSheet({
      title: isNew ? 'Nouvelle note' : 'Note',
      wide: true,
      body: `
      <div class="nf" data-type="${d.type}">
        <div class="seg nf-type"><button type="button" data-t="spot">🃏 Spot à revoir</button><button type="button" data-t="read">👤 Read adversaire</button></div>

        <div class="nf-sec sec-villain">
          <label class="label" for="nf-villain">Joueur</label>
          <input id="nf-villain" list="nf-vlist" autocomplete="off" value="${esc(d.villain)}">
          <datalist id="nf-vlist">${villains().map(v => `<option value="${esc(v)}">`).join('')}</datalist>
        </div>

        <div class="nf-sec sec-hand">
          ${d.hh ? hhBox(d) : ''}
          <button type="button" class="btn btn-block add-hand" data-open-hand>${ICON.plus} Ajouter une main (cartes, board, action)</button>
          <div class="hand-body">
            <div class="group-label">Main & board <span class="hint" id="nf-hc"></span></div>
            <div class="composer" id="nf-comp"></div>
            <div class="stack-v" style="margin-top:14px">
              <div><label class="label">Ma position</label><div class="chips" id="nf-hp"></div></div>
              <div><label class="label">Position du vilain</label><div class="chips" id="nf-vp"></div></div>
              <div style="max-width:200px"><label class="label" for="nf-stack">Stack effectif (bb)</label><input id="nf-stack" inputmode="decimal" placeholder="ex : 25" value="${esc(d.stack)}"></div>
            </div>
            <div class="group-label" style="margin-top:16px">Déroulement du coup</div>
            ${STREETS.map(st => `<div class="street"><div class="lab">${st.label}<span class="pcs" data-sc="${st.k}"></span></div>
              <input data-act="${st.k}" placeholder="${st.ph}" value="${esc(d.act[st.k])}" autocomplete="off"></div>`).join('')}
          </div>
        </div>

        <div class="nf-sec sec-text">
          <label class="label" for="nf-text">Notes</label>
          <textarea id="nf-text" rows="4">${esc(d.text)}</textarea>
        </div>

        <div class="nf-sec sec-tags">
          <label class="label">Tags</label>
          <div class="chips" id="nf-tags"></div>
          <div class="row" style="margin-top:8px"><input id="nf-tag" placeholder="Autre tag…" autocomplete="off"><button type="button" class="btn" id="nf-tag-add" aria-label="Ajouter le tag">${ICON.plus}</button></div>
        </div>

        <div class="nf-sec sec-meta form-grid">
          <div class="full"><label class="label" for="nf-title">Titre (optionnel)</label><input id="nf-title" value="${esc(d.title)}" autocomplete="off"></div>
          <div><label class="label" for="nf-date">Date</label><input type="date" id="nf-date" value="${esc(d.date)}"></div>
          <div><label class="label" for="nf-fest">Festival</label><select id="nf-fest"><option value="">—</option>${fests.map(f => `<option value="${esc(f.id)}" ${f.id === d.fest ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></div>
          <div class="full"><button type="button" class="btn btn-block review-btn" id="nf-review">${ICON.flag} À revoir</button></div>
        </div>
      </div>`,
      foot: `${isNew ? '' : `<button class="btn btn-danger btn-icon" data-del aria-label="Supprimer">${ICON.trash}</button>`}<button class="btn" data-share>${ICON.share} Partager</button><button class="btn btn-primary" data-close>${ICON.check} ${isNew ? 'Enregistrer' : 'Fermer'}</button>`,
      onMount(s, close){
        S = s;
        renderType();
        s.addEventListener('click', e => {
          const t = e.target;
          let x;
          if ((x = t.closest('.nf-type button'))){ if (d.type !== x.dataset.t){ d.type = x.dataset.t; handOpen = handOpen || d.type === 'spot'; touch(); renderType(); } return; }
          if (t.closest('[data-open-hand]')){ handOpen = true; active = active || nextEmpty(null); renderType(); return; }
          if ((x = t.closest('[data-slot]'))){ active = x.dataset.slot; renderComp(); return; }
          if ((x = t.closest('.ck'))){ if (!x.disabled){ if (!active) active = nextEmpty(null); place(x.dataset.c); } return; }
          if ((x = t.closest('[data-clr]'))){
            if (x.dataset.clr === 'slot' && active){ setSlot(active, null); }
            else if (x.dataset.clr === 'all'){ SLOT_ORDER.forEach(k => setSlot(k, null)); active = 'h0'; }
            touch(); renderComp(); return;
          }
          if ((x = t.closest('[data-hp]'))){ d.heroPos = d.heroPos === x.dataset.hp ? '' : x.dataset.hp; touch(); renderChips(); renderComp(); return; }
          if ((x = t.closest('[data-vp]'))){ d.villPos = d.villPos === x.dataset.vp ? '' : x.dataset.vp; touch(); renderChips(); renderComp(); return; }
          if ((x = t.closest('[data-tag]'))){ const g = x.dataset.tag; d.tags = d.tags.includes(g) ? d.tags.filter(y => y !== g) : [...d.tags, g]; touch(); renderChips(); return; }
          if ((x = t.closest('[data-hh]'))){ if (x.dataset.hh === 'replay') HH.replay(d); else HH.shareSheet(d); return; }
          if (t.closest('[data-share]')){ HH.shareSheet(d); return; }
          if (t.closest('#nf-review')){ d.review = !d.review; touch(); $('#nf-review', s).classList.toggle('on', d.review); return; }
          if (t.closest('[data-del]')){
            confirmSheet('Supprimer cette note ?', esc(titleOf(d)), 'Supprimer', true).then(ok => {
              if (!ok) return;
              dropped = true; close(); remove(d.id); toast('Note supprimée');
            });
          }
        });
        const bindIn = (sel, fn) => $(sel, s).addEventListener('input', e => { fn(e.target.value); touch(); });
        bindIn('#nf-villain', v => { d.villain = v; $('#nf-title', s).placeholder = autoTitle(d); });
        bindIn('#nf-stack', v => { d.stack = v.trim(); $('#nf-title', s).placeholder = autoTitle(d); });
        bindIn('#nf-text', v => { d.text = v; });
        bindIn('#nf-title', v => { d.title = v; });
        bindIn('#nf-date', v => { d.date = v; });
        $('#nf-fest', s).addEventListener('change', e => { d.fest = e.target.value; touch(); });
        $$('[data-act]', s).forEach(i => i.addEventListener('input', e => { d.act[i.dataset.act] = e.target.value; touch(); }));
        const addTag = () => {
          const i = $('#nf-tag', s), v = i.value.trim().replace(/^#/, '');
          if (v && !d.tags.includes(v)){ d.tags.push(v); touch(); renderChips(); }
          i.value = '';
        };
        $('#nf-tag-add', s).onclick = addTag;
        $('#nf-tag', s).addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); addTag(); } });
        document.addEventListener('keydown', onKey);
        if (isNew && d.type === 'read') setTimeout(() => $('#nf-villain', s).focus(), 260);
      },
      onClose(){
        document.removeEventListener('keydown', onKey);
        if (dropped || !changed) return;
        if (isEmpty(d)){ if (!isNew) remove(d.id); return; }
        save(d);
        toast(isNew ? 'Note ajoutée ✓' : 'Note enregistrée ✓');
      },
    });
  }

  function hhBox(n){
    const h = n.hh;
    const hero = h.players.find(p => p.hero);
    return `<div class="hh-box">
      <div class="hh-h"><b>${esc(h.event || 'Main importée')}</b><span>${esc([h.site, h.players.length + ' joueurs', h.id ? '#' + h.id : ''].filter(Boolean).join(' · '))}</span></div>
      <div class="n-cards">${hero ? `<span class="pcs">${hero.cards.map(c => cardHTML(c, 'sm')).join('')}</span><span class="sep"></span>` : ''}${boardHTML(h.board, 'sm')}</div>
      ${h.warnings && h.warnings.length ? `<div class="hh-warn">⚠︎ ${h.warnings.length} point${h.warnings.length > 1 ? 's' : ''} à vérifier (voir le replayer)</div>` : ''}
      <div class="row" style="margin-top:10px"><button type="button" class="btn btn-sm btn-primary" data-hh="replay">▶ Rejouer la main</button><button type="button" class="btn btn-sm" data-hh="share">${ICON.share} Partager</button></div>
    </div>`;
  }

  /* ─── Import a hand: screenshot (read on the server) or text history ─── */
  async function shrinkImage(file, max = 1800){
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Image illisible.')); i.src = url; });
      const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * r); c.height = Math.round(img.naturalHeight * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.9);
    } finally { URL.revokeObjectURL(url); }
  }

  function addHand(h){
    const n = blank('spot');
    HH.toNote(h, n);
    save(n);
    return D.items[n.id];
  }

  function importSheet(){
    let mode = 'shot', file = null, busy = false;
    openSheet({
      title:'Importer une main',
      sub:'Natural8, GGPoker, PokerStars…',
      body:`
        <div class="seg" id="im-mode"><button type="button" data-m="shot" class="on">📷 Screenshot</button><button type="button" data-m="text">📋 Historique texte</button></div>
        <div class="stack-v" style="margin-top:14px">
          <div><label class="label" for="im-nick">Ton pseudo</label>
            <input id="im-nick" value="${esc(Settings.get().nick || '')}" placeholder="Ton pseudo en ligne" autocomplete="off"></div>
          <div id="im-shot">
            <label class="drop" id="im-drop"><input type="file" id="im-file" accept="image/*" hidden>
              <span class="drop-t">${ICON.upload}<b>Choisir une capture d'écran</b><small>l'historique de la main dans le client, toutes les streets visibles</small></span>
              <img id="im-img" alt="" hidden></label>
            <p class="help" style="margin-top:8px">L'image est lue par Claude sur le serveur (≈ 20 à 40 s) avec ta phrase secrète de synchro. Tu pourras vérifier la main dans le replayer.</p>
          </div>
          <div id="im-text" hidden>
            <textarea id="im-txt" rows="9" class="code" placeholder="Colle ici l'historique texte de la main (PokerCraft, PokerStars…)"></textarea>
          </div>
          <div class="help" id="im-status"></div>
        </div>`,
      foot:`<button class="btn" data-close>Annuler</button><button class="btn btn-primary" id="im-go">Importer</button>`,
      onMount(s, close){
        const status = (m, err) => { $('#im-status', s).innerHTML = err ? `<span class="neg">✗ ${esc(m)}</span>` : esc(m); };
        $('#im-mode', s).addEventListener('click', e => {
          const b = e.target.closest('[data-m]'); if (!b || busy) return;
          mode = b.dataset.m;
          $$('#im-mode button', s).forEach(x => x.classList.toggle('on', x === b));
          $('#im-shot', s).hidden = mode !== 'shot'; $('#im-text', s).hidden = mode !== 'text'; status('');
        });
        const setFile = f => {
          if (!f || !/^image\//.test(f.type || 'image/')) return;
          file = f;
          const img = $('#im-img', s); img.src = URL.createObjectURL(f); img.hidden = false;
          $('.drop-t', s).hidden = true; status('');
        };
        $('#im-file', s).addEventListener('change', e => setFile(e.target.files[0]));
        const drop = $('#im-drop', s);
        drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
        drop.addEventListener('dragleave', () => drop.classList.remove('over'));
        drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); setFile(e.dataTransfer.files[0]); });
        s.addEventListener('paste', e => { const it = [...(e.clipboardData || {}).items || []].find(x => x.type.startsWith('image/')); if (it && mode === 'shot') setFile(it.getAsFile()); });
        const done = h => {
          const n = addHand(h);
          close();
          toast(h.warnings.length ? `Main ajoutée — ${h.warnings.length} point(s) à vérifier` : 'Main ajoutée à tes notes ✓');
          setTimeout(() => HH.replay(n), 260);
        };
        $('#im-go', s).onclick = async () => {
          if (busy) return;
          const nick = $('#im-nick', s).value.trim();
          Settings.set({nick});
          if (mode === 'text'){
            try { done(HH.fromText($('#im-txt', s).value, nick)); }
            catch (e){ status(e.message, true); }
            return;
          }
          if (!file){ status('Choisis une capture d’écran.', true); return; }
          if (!Sync.enabled()){ status('Entre d’abord ta phrase secrète dans Réglages ⚙︎ (elle protège la lecture des screenshots).', true); return; }
          busy = true;
          const go = $('#im-go', s);
          go.disabled = true; go.textContent = 'Lecture…';
          status('Lecture de la main en cours…');
          try {
            const image = await shrinkImage(file);
            const r = await fetch('/api/hh/parse', {method:'POST', headers:{'Content-Type':'application/json'},
              body:JSON.stringify({passphrase:Sync.pass(), image, nick})});
            let d = {};
            try { d = await r.json(); } catch {}
            if (!r.ok || !d.hand) throw new Error(d.error || ('Erreur ' + r.status));
            done(HH.fromShot(d.hand, nick));
          } catch (e){
            status(e.message, true);
          } finally {
            busy = false; go.disabled = false; go.textContent = 'Importer';
          }
        };
      },
    });
  }

  function init(){
    const root = $('#view-notes');
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.n-card')) onClick(e); });
  }

  Sync.register('notes', {
    get: () => D,
    set(d){ D = d && d.items ? d : {v:1, items:{}}; persist(); if (!$('#view-notes').classList.contains('on')) return; if (_sheetStack.length) pendingRender = true; else render(); },
    isEmpty: d => !d || !Object.keys(d.items || {}).length,
    merge(a, b){
      const items = {...((b && b.items) || {})};
      Object.values((a && a.items) || {}).forEach(n => { if (!items[n.id] || (n.updatedAt || 0) >= (items[n.id].updatedAt || 0)) items[n.id] = n; });
      return {v:1, items};
    },
  });

  return {init, show:render, render, data: () => D, addHand,
    importData(d){ const m = {...D.items}; Object.values((d && d.items) || {}).forEach(n => { if (n && n.id) m[n.id] = n; }); D = {v:1, items:m}; persist(); Sync.markDirty('notes'); }};
})();
