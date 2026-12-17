/* ═══════════════════════════════════════════════════════════
   RANGES — read & paint preflop ranges.
   Storage is unchanged from the previous version:
     localStorage 'pkr_ranges' = { key: {cells, savedAt, raise, meta} }
     key = 'RFI|BTN|100' | 'vs_Open|BB|BTN|50' | 'BvB|sb_open|20'
     cells = { 'r,c': {c1, c2} }  (c1 = top-left half, c2 = bottom-right half)
═══════════════════════════════════════════════════════════ */
'use strict';

const MR = ['A','K','Q','J','T','9','8','7','6','5','4','3','2'];
const cellHand = (r,c) => r === c ? MR[r]+MR[c] : r < c ? MR[r]+MR[c]+'s' : MR[c]+MR[r]+'o';
const cellCombos = (r,c) => r === c ? 6 : r < c ? 4 : 12;

const RL_COLORS = [
  {id:'open',     label:'Open/Raise', color:'#22c55e'},
  {id:'call',     label:'Call',       color:'#3b82f6'},
  {id:'threebet', label:'3bet',       color:'#f59e0b'},
  {id:'fourbet',  label:'4bet+',      color:'#ef4444'},
  {id:'limp',     label:'Limp/Check', color:'#a855f7'},
];
const RL_CMAP = Object.fromEntries(RL_COLORS.map(c => [c.id, c.color]));

const RL_STACKS = [10,11,12,13,14,15,16,17,18,19,20,25,30,40,50,75,100];
const RL_CATS = {
  RFI:     {label:'Open',    hero:['LJ','HJ','CO','BTN'], villain:null, stacks:[10,11,12,13,14,15,16,17,18,19,20,25,50,100]},
  vs_Open: {label:'vs Open', hero:['BTN','CO','HJ','SB','BB'],
            villain:{HJ:['LJ'], CO:['LJ','HJ'], BTN:['LJ','HJ','CO'], SB:['LJ','HJ','CO','BTN'], BB:['LJ','HJ','CO','BTN']}},
  vs_3bet: {label:'vs 3bet', hero:['LJ','HJ','CO','BTN','SB'],
            villain:{LJ:['HJ','CO','BTN','SB','BB'], HJ:['CO','BTN','SB','BB'], CO:['BTN','SB','BB'], BTN:['SB','BB'], SB:['BB']}},
  BvB:     {label:'BvB',     hero:['SB','BB'], villain:{SB:['BB'], BB:['SB']}},
};
const RL_CAT_ORDER = ['RFI','vs_Open','vs_3bet','BvB'];
const POS_ORDER = ['LJ','HJ','CO','BTN','SB','BB'];

const BVB_SCENARIOS = [
  {id:'sb_open',         label:'SB vs BB',           hero:'SB'},
  {id:'bb_vs_limp',      label:'BB vs SB limp',      hero:'BB'},
  {id:'bb_vs_raise',     label:'BB vs SB raise',     hero:'BB'},
  {id:'sb_vs_3bet',      label:'SB open vs BB 3bet', hero:'SB'},
  {id:'sb_limp_vs_3bet', label:'SB limp vs BB 3bet', hero:'SB'},
  {id:'bb_limp_3bet',    label:'BB vs SB limp/3bet', hero:'BB'},
];
const BVB_MAP = Object.fromEntries(BVB_SCENARIOS.map(s => [s.id, s]));
const BVB_LABELS = {
  sb_open:         {open:'Raise', limp:'Limp'},
  bb_vs_limp:      {limp:'Check', threebet:'Raise', open:'Raise'},
  bb_vs_raise:     {call:'Call', threebet:'3bet', fourbet:'All-in'},
  sb_vs_3bet:      {call:'Call', fourbet:'4bet', threebet:'4bet'},
  sb_limp_vs_3bet: {call:'Call', fourbet:'Raise'},
  bb_limp_3bet:    {limp:'Check', threebet:'Raise', open:'Limp'},
};
const RL_CAT_LABELS = {
  RFI:     {call:'Tight', threebet:'Open', open:'Loose', fourbet:'All in'},
  vs_Open: {threebet:'3bet', limp:'3bet light', open:'Call', fourbet:'All in'},
  vs_3bet: {open:'Call'},
};

const Ranges = (() => {
  const STORE = 'pkr_ranges', VIEW = 'pkr_rl_view';
  const S = {cat:'RFI', hero:'BTN', vill:null, scenario:'sb_open', stack:100, raise:'',
             cells:{}, color:'open', half:false, edit:false};
  try { Object.assign(S, JSON.parse(localStorage.getItem(VIEW) || '{}'), {cells:{}, edit:false}); } catch {}
  if (!RL_CATS[S.cat]) S.cat = 'RFI';

  /* ── storage ── */
  const store = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; } };
  const storeSet = lib => localStorage.setItem(STORE, JSON.stringify(lib));
  const keyOf = (cat, hero, vill, stack, scen) =>
    cat === 'BvB' ? `BvB|${scen}|${stack}` : vill ? `${cat}|${hero}|${vill}|${stack}` : `${cat}|${hero}|${stack}`;
  const curKey = () => keyOf(S.cat, S.hero, S.vill, S.stack, S.scenario);
  const saveView = () => localStorage.setItem(VIEW, JSON.stringify({cat:S.cat, hero:S.hero, vill:S.vill, scenario:S.scenario, stack:S.stack, color:S.color, half:S.half}));
  const stacksOf = cat => RL_CATS[cat].stacks || RL_STACKS;

  function colorLabel(id){
    if (S.cat === 'BvB'){ const m = BVB_LABELS[S.scenario]; if (m && m[id]) return m[id]; }
    return (RL_CAT_LABELS[S.cat] && RL_CAT_LABELS[S.cat][id]) || RL_COLORS.find(c => c.id === id)?.label || id;
  }
  function spotLabel(cat, hero, vill, scen){
    if (cat === 'BvB') return BVB_MAP[scen]?.label || 'BvB';
    return {RFI:`${hero} Open`, vs_Open:`${hero} vs ${vill}`, vs_3bet:`${hero} vs 3bet ${vill}`}[cat] || cat;
  }
  const raiseTxt = r => r ? `${r}${/^[\d.,]+$/.test(r) ? ' BB' : ''}` : '';

  /* ── load / persist current spot ── */
  function load(){
    const e = store()[curKey()];
    S.cells = e ? clone(e.cells || {}) : {};
    S.raise = e && e.raise != null ? e.raise : '';
  }
  function persist(){
    const lib = store(), k = curKey();
    if (!Object.keys(S.cells).length && !S.raise){ if (!lib[k]) return; delete lib[k]; }
    else lib[k] = {cells:S.cells, savedAt:Date.now(), raise:S.raise,
      meta:{cat:S.cat, hero:S.hero, vill:S.vill, stack:S.stack, scenario:S.cat === 'BvB' ? S.scenario : null, raise:S.raise}};
    storeSet(lib);
    Sync.markDirty('ranges');
    renderSituation(); renderLibrary();
  }

  /* ── setters ── */
  function setCat(cat){
    S.cat = cat;
    if (cat === 'BvB'){ S.scenario = BVB_SCENARIOS[0].id; S.hero = BVB_MAP[S.scenario].hero; S.vill = null; }
    else { const c = RL_CATS[cat]; if (!c.hero.includes(S.hero)) S.hero = c.hero[c.hero.length-1]; S.vill = c.villain ? pickVill(c, S.hero) : null; }
    snapStack(); go();
  }
  function pickVill(c, hero){ const list = c.villain[hero]; return list.includes(S.vill) ? S.vill : list[list.length-1]; }
  function setHero(h){ S.hero = h; const c = RL_CATS[S.cat]; S.vill = c.villain ? pickVill(c, h) : null; go(); }
  function setVill(v){ S.vill = v; go(); }
  function setScenario(id){ S.scenario = id; S.hero = BVB_MAP[id]?.hero || 'SB'; go(); }
  function setStack(v){ S.stack = +v; go(); }
  function snapStack(){ const st = stacksOf(S.cat); if (!st.includes(S.stack)) S.stack = st.reduce((a,b) => Math.abs(b-S.stack) < Math.abs(a-S.stack) ? b : a); }
  function stepStack(dir){
    const st = stacksOf(S.cat), i = st.indexOf(S.stack), n = i + dir;
    if (i < 0 || n < 0 || n >= st.length) return;
    S.stack = st[n]; go(true);
  }
  function go(flash){
    load(); saveView(); renderAll();
    if (flash){ const g = $('#rgrid'); g.classList.remove('flash'); void g.offsetWidth; g.classList.add('flash'); }
  }
  function openKey(key){
    const e = store()[key]; if (!e) return;
    const m = e.meta || {};
    S.cat = m.cat || key.split('|')[0];
    if (S.cat === 'BvB'){ S.scenario = m.scenario || key.split('|')[1]; S.hero = BVB_MAP[S.scenario]?.hero || 'SB'; S.vill = null; }
    else { S.hero = m.hero; S.vill = m.vill || null; }
    S.stack = +m.stack || S.stack;
    go(true);
    if (matchMedia('(max-width:999px)').matches) $('#rl-top').scrollIntoView({behavior:'smooth', block:'start'});
  }

  /* ── grid ── */
  function buildGrid(){
    const g = $('#rgrid');
    let h = '';
    for (let r = 0; r < 13; r++) for (let c = 0; c < 13; c++){
      const t = r === c ? 'pair' : r < c ? 'suited' : 'offsuit';
      h += `<div class="cell ${t}" data-r="${r}" data-c="${c}"><span>${cellHand(r,c)}</span></div>`;
    }
    g.innerHTML = h;
    bindGrid(g);
  }
  function paintBg(cell, d){
    if (!d || (!d.c1 && !d.c2)){ cell.style.background = ''; cell.classList.remove('f'); return; }
    const c1 = d.c1 ? (RL_CMAP[d.c1] || '#555') : null, c2 = d.c2 ? (RL_CMAP[d.c2] || '#555') : null;
    let bg;
    if (c1 && c2 && d.c1 !== d.c2) bg = `linear-gradient(135deg, ${c1} 50%, ${c2} 50%)`;
    else if (c1) bg = c1;
    else bg = `linear-gradient(135deg, transparent 50%, ${c2} 50%)`;
    cell.style.background = bg;
    cell.classList.add('f');
  }
  function renderGrid(){
    const g = $('#rgrid');
    g.classList.toggle('editing', S.edit);
    $$('.cell', g).forEach(cell => paintBg(cell, S.cells[`${cell.dataset.r},${cell.dataset.c}`]));
  }

  function paintCell(r, c){
    const k = `${r},${c}`;
    if (S.color === 'erase'){
      if (S.half){
        const ex = S.cells[k];
        if (ex){ if (ex.c2) S.cells[k] = {c1:ex.c1, c2:null}; else if (ex.c1) S.cells[k] = {c1:null, c2:ex.c1}; }
      } else delete S.cells[k];
    } else if (S.half){
      const ex = S.cells[k] || {c1:null, c2:null};
      S.cells[k] = {c1:ex.c1, c2:S.color};
    } else S.cells[k] = {c1:S.color, c2:null};
    const v = S.cells[k];
    if (v && !v.c1 && !v.c2) delete S.cells[k];
  }

  function bindGrid(g){
    let drag = null, swipe = null;
    const cellAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest('#rgrid .cell'); };
    g.addEventListener('pointerdown', e => {
      if (!S.edit){ swipe = {x:e.clientX, y:e.clientY, t:Date.now()}; return; }
      const cell = e.target.closest('.cell'); if (!cell) return;
      e.preventDefault();
      g.setPointerCapture(e.pointerId);
      drag = {r:+cell.dataset.r, c:+cell.dataset.c, base:clone(S.cells), last:null};
      move(cell);
    });
    function move(cell){
      if (!drag || !cell) return;
      const r = +cell.dataset.r, c = +cell.dataset.c, id = r + ',' + c;
      if (drag.last === id) return;
      drag.last = id;
      S.cells = clone(drag.base);
      for (let rr = Math.min(drag.r, r); rr <= Math.max(drag.r, r); rr++)
        for (let cc = Math.min(drag.c, c); cc <= Math.max(drag.c, c); cc++) paintCell(rr, cc);
      renderGrid(); renderStats();
    }
    g.addEventListener('pointermove', e => { if (drag) move(cellAt(e.clientX, e.clientY)); });
    const end = () => { if (drag){ drag = null; persist(); } };
    g.addEventListener('pointerup', e => {
      end();
      if (swipe){
        const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy) && Date.now() - swipe.t < 700) stepStack(dx < 0 ? 1 : -1);
        swipe = null;
      }
    });
    g.addEventListener('pointercancel', () => { end(); swipe = null; });
    g.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) < 4) return;
      e.preventDefault();
      stepStack(e.deltaY > 0 ? -1 : 1);
    }, {passive:false});
  }

  /* ── stats / legend ── */
  function totals(cells){
    const t = {};
    Object.entries(cells).forEach(([k, d]) => {
      const [r, c] = k.split(',').map(Number), n = cellCombos(r, c);
      if (d.c1 && d.c2 && d.c1 !== d.c2){ t[d.c1] = (t[d.c1]||0) + n/2; t[d.c2] = (t[d.c2]||0) + n/2; }
      else if (d.c1) t[d.c1] = (t[d.c1]||0) + n;
      else if (d.c2) t[d.c2] = (t[d.c2]||0) + n/2;
    });
    return t;
  }
  function renderStats(){
    const t = totals(S.cells), total = Object.values(t).reduce((a,b) => a+b, 0);
    $('#rl-pct').innerHTML = `<b class="num">${fmt1(total/13.26)}%</b><span class="num">${fmt1(total)} combos</span>`;
    const rows = RL_COLORS.filter(c => t[c.id]);
    $('#rl-legend').innerHTML = !rows.length
      ? `<div class="help">${S.edit ? 'Choisis une action puis touche ou glisse sur la grille.' : 'Aucune range pour ce spot. Touche <b>Modifier</b> pour la peindre.'}</div>`
      : `<div class="leg-bar">${rows.map(c => `<i style="width:${t[c.id]/13.26}%;background:${c.color}"></i>`).join('')}</div>
         ${rows.map(c => `<div class="leg-row"><span class="leg-sw" style="background:${c.color}"></span>
            <span>${esc(colorLabel(c.id))}</span><span class="n num">${fmt1(t[c.id])} c.</span><span class="p num">${fmt1(t[c.id]/13.26)}%</span></div>`).join('')}`;
  }

  /* ── header + situation ── */
  function renderHeader(){
    const r = raiseTxt(S.raise);
    $('#rl-title').innerHTML = `${esc(spotLabel(S.cat, S.hero, S.vill, S.scenario))}<span class="tag num">${S.stack} BB</span>
      <small>${esc(RL_CATS[S.cat].label === 'BvB' ? 'Blind vs Blind' : RL_CATS[S.cat].label)}${r ? ` · sizing ${esc(r)}` : ''}</small>`;
  }
  function renderSituation(){
    const lib = store(), keys = Object.keys(lib);
    const has = pred => keys.some(pred);
    const catCount = cat => keys.filter(k => k.split('|')[0] === cat).length;
    let h = `<div class="group"><div class="seg" role="tablist">${RL_CAT_ORDER.map(c =>
      `<button class="${c === S.cat ? 'on' : ''}" data-rl="cat" data-v="${c}">${RL_CATS[c].label}${catCount(c) ? `<span class="count">${catCount(c)}</span>` : ''}</button>`).join('')}</div></div>`;
    if (S.cat === 'BvB'){
      h += `<div class="group"><div class="group-label">Scénario</div><div class="chips">${BVB_SCENARIOS.map(s =>
        `<button class="chip ${s.id === S.scenario ? 'on' : ''} ${has(k => k.startsWith(`BvB|${s.id}|`)) ? 'has' : ''}" data-rl="scen" data-v="${s.id}">${s.label}</button>`).join('')}</div></div>`;
    } else {
      const c = RL_CATS[S.cat];
      h += `<div class="group"><div class="group-label">${c.villain ? 'Ma position' : 'Position'}</div><div class="chips">${c.hero.map(p =>
        `<button class="chip ${p === S.hero ? 'on' : ''} ${has(k => k.startsWith(`${S.cat}|${p}|`)) ? 'has' : ''}" data-rl="hero" data-v="${p}">${p}</button>`).join('')}</div></div>`;
      if (c.villain && c.villain[S.hero]) h += `<div class="group"><div class="group-label">${S.cat === 'vs_3bet' ? '3bet par' : 'Open de'}</div><div class="chips">${c.villain[S.hero].map(p =>
        `<button class="chip ${p === S.vill ? 'on' : ''} ${has(k => k.startsWith(`${S.cat}|${S.hero}|${p}|`)) ? 'has' : ''}" data-rl="vill" data-v="${p}">${p}</button>`).join('')}</div></div>`;
    }
    const st = stacksOf(S.cat);
    h += `<div class="group"><div class="group-label">Stack effectif <span class="hint">● = range enregistrée</span></div>
      <div class="chips scroll" id="rl-stacks">${st.map(b =>
        `<button class="chip chip-sm num ${b === S.stack ? 'on' : ''} ${lib[keyOf(S.cat, S.hero, S.vill, b, S.scenario)] ? 'has' : ''}" data-rl="stack" data-v="${b}">${b}</button>`).join('')}</div></div>`;
    $('#rl-situation').innerHTML = h;
    // centre the active stack chip inside its row (horizontal only: never scroll the page)
    const row = $('#rl-stacks'), on = $('#rl-stacks .chip.on');
    if (row && on) row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }

  /* ── edit tools ── */
  function renderTools(){
    $('#rl-edit-btn').innerHTML = S.edit ? `${ICON.check} Terminé` : `${ICON.pencil} Modifier`;
    $('#rl-edit-btn').classList.toggle('btn-primary', S.edit);
    $('#rl-tools').hidden = !S.edit;
    if (!S.edit) return;
    $('#rl-palette').innerHTML = RL_COLORS.map(c =>
      `<button class="pal ${S.color === c.id ? 'on' : ''}" data-rl="color" data-v="${c.id}"><i style="background:${c.color}"></i>${esc(colorLabel(c.id))}</button>`).join('')
      + `<button class="pal erase ${S.color === 'erase' ? 'on' : ''}" data-rl="color" data-v="erase"><i></i>Gomme</button>`;
    $('#rl-mode').innerHTML = `<button class="${!S.half ? 'on' : ''}" data-rl="half" data-v="0">■ Case entière</button><button class="${S.half ? 'on' : ''}" data-rl="half" data-v="1">◩ Moitié (mixte)</button>`;
    const ri = $('#rl-raise'); if (document.activeElement !== ri) ri.value = S.raise;
  }

  /* ── library ── */
  function renderLibrary(){
    const lib = store(), groups = {};
    Object.entries(lib).forEach(([k, e]) => {
      const p = k.split('|'), m = e.meta || {}, cat = m.cat || p[0];
      if (!RL_CATS[cat]) return;
      const spot = cat === 'BvB' ? (m.scenario || p[1]) : `${m.hero || p[1]}|${m.vill || (p.length === 4 ? p[2] : '')}`;
      ((groups[cat] = groups[cat] || {})[spot] = groups[cat][spot] || []).push({k, stack:+(m.stack || p[p.length-1])});
    });
    const n = Object.keys(lib).length;
    $('#rl-lib-count').textContent = n ? `${n}` : '';
    if (!n){ $('#rl-library').innerHTML = `<div class="help">Aucune range enregistrée. Elles apparaîtront ici, classées par spot.</div>`; return; }
    const cur = curKey();
    const posIdx = s => { const [h, v] = s.split('|'); return POS_ORDER.indexOf(h) * 10 + (v ? POS_ORDER.indexOf(v) : 0); };
    $('#rl-library').innerHTML = RL_CAT_ORDER.filter(c => groups[c]).map(cat => {
      const spots = Object.keys(groups[cat]).sort((a, b) => cat === 'BvB'
        ? BVB_SCENARIOS.findIndex(s => s.id === a) - BVB_SCENARIOS.findIndex(s => s.id === b) : posIdx(a) - posIdx(b));
      return `<div class="lib-cat"><div class="lib-cat-h">${cat === 'BvB' ? 'Blind vs Blind' : RL_CATS[cat].label}</div>${spots.map(s => {
        const [h, v] = s.split('|');
        const lbl = cat === 'BvB' ? (BVB_MAP[s]?.label || s) : cat === 'RFI' ? h : `${h} <span class="muted">vs</span> ${v}`;
        const items = groups[cat][s].sort((a, b) => b.stack - a.stack);
        return `<div class="lib-row"><div class="lib-spot">${lbl}</div><div class="chips">${items.map(it =>
          `<button class="chip chip-sm num ${it.k === cur ? 'on' : ''}" data-rl="open" data-v="${esc(it.k)}">${it.stack}</button>`).join('')}</div></div>`;
      }).join('')}</div>`;
    }).join('');
  }

  function renderAll(){ renderHeader(); renderSituation(); renderGrid(); renderStats(); renderTools(); renderLibrary(); }

  /* ── actions ── */
  async function clearCurrent(){
    if (!Object.keys(S.cells).length) return;
    if (!await confirmSheet('Effacer cette range ?', `La range <b>${esc(spotLabel(S.cat,S.hero,S.vill,S.scenario))} · ${S.stack} BB</b> sera supprimée.`, 'Effacer', true)) return;
    S.cells = {}; S.raise = ''; persist(); renderAll(); toast('Range effacée');
  }

  function copyTo(){
    const catOpts = RL_CAT_ORDER.map(c => `<option value="${c}" ${c === S.cat ? 'selected' : ''}>${c === 'BvB' ? 'Blind vs Blind' : RL_CATS[c].label}</option>`).join('');
    openSheet({
      title:'Copier vers…', sub:`${esc(spotLabel(S.cat,S.hero,S.vill,S.scenario))} · ${S.stack} BB`,
      body:`<div class="form-grid">
        <div class="full"><label class="label">Catégorie</label><select id="cp-cat">${catOpts}</select></div>
        <div><label class="label" id="cp-hero-l">Position</label><select id="cp-hero"></select></div>
        <div id="cp-vill-w"><label class="label">Adversaire</label><select id="cp-vill"></select></div>
        <div class="full"><label class="label">Stacks <span class="muted">(plusieurs possibles)</span></label><div class="chips" id="cp-stacks"></div></div>
        <div class="full help" id="cp-warn"></div></div>`,
      foot:`<button class="btn" data-close>Annuler</button><button class="btn btn-primary" id="cp-go">Copier</button>`,
      onMount(s, close){
        const sel = new Set();
        const upd = (lvl) => {
          const cat = $('#cp-cat', s).value, heroSel = $('#cp-hero', s);
          if (lvl < 1){
            if (cat === 'BvB'){ $('#cp-hero-l', s).textContent = 'Scénario'; heroSel.innerHTML = BVB_SCENARIOS.map(x => `<option value="${x.id}" ${x.id === S.scenario ? 'selected' : ''}>${x.label}</option>`).join(''); }
            else { $('#cp-hero-l', s).textContent = 'Position'; heroSel.innerHTML = RL_CATS[cat].hero.map(p => `<option ${p === S.hero ? 'selected' : ''}>${p}</option>`).join(''); }
          }
          const hero = heroSel.value, c = RL_CATS[cat], vw = $('#cp-vill-w', s);
          if (lvl < 2){
            if (cat !== 'BvB' && c.villain && c.villain[hero]){ vw.hidden = false; $('#cp-vill', s).innerHTML = c.villain[hero].map(p => `<option ${p === S.vill ? 'selected' : ''}>${p}</option>`).join(''); }
            else vw.hidden = true;
          }
          const lib = store(), vill = vw.hidden ? null : $('#cp-vill', s).value;
          [...sel].forEach(b => { if (!stacksOf(cat).includes(b)) sel.delete(b); });
          $('#cp-stacks', s).innerHTML = stacksOf(cat).map(b => `<button class="chip chip-sm num ${sel.has(b) ? 'on' : ''} ${lib[keyOf(cat, hero, vill, b, hero)] ? 'has' : ''}" data-b="${b}">${b}</button>`).join('');
          const over = [...sel].filter(b => lib[keyOf(cat, hero, vill, b, hero)]);
          $('#cp-warn', s).innerHTML = over.length ? `⚠︎ Remplacera la range existante pour ${over.join(', ')} BB.` : '● = une range existe déjà';
        };
        sel.add(S.stack);
        $('#cp-cat', s).onchange = () => upd(0);
        $('#cp-hero', s).onchange = () => upd(1);
        $('#cp-vill', s).onchange = () => upd(2);
        $('#cp-stacks', s).onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; const v = +b.dataset.b; sel.has(v) ? sel.delete(v) : sel.add(v); upd(2); };
        upd(0);
        $('#cp-go', s).onclick = () => {
          const cat = $('#cp-cat', s).value, hero = $('#cp-hero', s).value, vill = $('#cp-vill-w', s).hidden ? null : $('#cp-vill', s).value;
          if (!sel.size){ toast('Choisis au moins un stack', true); return; }
          const lib = store();
          sel.forEach(stack => {
            const key = keyOf(cat, hero, vill, stack, hero);
            const meta = cat === 'BvB' ? {cat, hero:BVB_MAP[hero]?.hero || null, vill:null, stack, scenario:hero, raise:S.raise}
                                       : {cat, hero, vill, stack, scenario:null, raise:S.raise};
            lib[key] = {cells:clone(S.cells), savedAt:Date.now(), raise:S.raise, meta};
          });
          storeSet(lib); Sync.markDirty('ranges'); renderSituation(); renderLibrary(); close();
          toast(`Copiée vers ${sel.size} stack${sel.size > 1 ? 's' : ''} ✓`);
        };
      }
    });
  }

  function onClick(e){
    const b = e.target.closest('[data-rl]'); if (!b) return;
    const v = b.dataset.v;
    switch (b.dataset.rl){
      case 'cat': setCat(v); break;
      case 'hero': setHero(v); break;
      case 'vill': setVill(v); break;
      case 'scen': setScenario(v); break;
      case 'stack': setStack(v); break;
      case 'open': openKey(v); break;
      case 'color': S.color = v; saveView(); renderTools(); break;
      case 'half': S.half = v === '1'; saveView(); renderTools(); break;
      case 'edit': S.edit = !S.edit; renderGrid(); renderTools(); renderStats(); break;
      case 'clear': clearCurrent(); break;
      case 'copy': copyTo(); break;
    }
  }

  function init(){
    snapStack();
    buildGrid();
    $('#view-ranges').addEventListener('click', onClick);
    $('#rl-raise').addEventListener('input', debounce(e => { S.raise = e.target.value.trim(); renderHeader(); persist(); }, 500));
    document.addEventListener('keydown', e => {
      if (!$('#view-ranges').classList.contains('on') || _sheetStack.length || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp'){ e.preventDefault(); stepStack(1); }
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowDown'){ e.preventDefault(); stepStack(-1); }
    });
    load(); renderAll();
  }

  // cloud sync: whole library blob, merge by newest savedAt per key
  Sync.register('ranges', {
    get: store,
    set(d){ storeSet(d || {}); load(); renderAll(); },
    isEmpty: d => !Object.keys(d || {}).length,
    merge(a, b){
      const out = {...b};
      Object.entries(a || {}).forEach(([k, v]) => { if (!out[k] || (v.savedAt || 0) >= (out[k].savedAt || 0)) out[k] = v; });
      return out;
    },
  });

  return {init, store, storeSet, refresh: () => { load(); renderAll(); }};
})();
