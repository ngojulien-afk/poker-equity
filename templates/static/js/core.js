/* ═══════════════════════════════════════════════════════════
   Core: helpers, icons, sheet (modal), toast, cloud sync.
═══════════════════════════════════════════════════════════ */
'use strict';

const $  = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const clone = o => JSON.parse(JSON.stringify(o));
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

const NF = new Intl.NumberFormat('fr-FR', {maximumFractionDigits:0});
const NF1 = new Intl.NumberFormat('fr-FR', {maximumFractionDigits:1});
const fmt  = n => NF.format(Math.round(+n || 0));
const fmt1 = n => NF1.format(+n || 0);
const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
const pnCls = n => n > 0 ? 'pos' : n < 0 ? 'neg' : '';
const CUR_LABEL = {TWD:'NT$', USD:'US$', HKD:'HKD', EUR:'€', GBP:'£', JPY:'¥', KRW:'₩', THB:'฿', PHP:'₱', SGD:'S$', MOP:'MOP', CNY:'CN¥', MYR:'RM', VND:'₫', AUD:'A$'};
const curL = c => CUR_LABEL[c] || c || '';
const money = (n, c) => `${fmt(n)} ${curL(c)}`;

/* Parse "9 000", "9,000", "9000.5", "1,5" → number (or NaN) */
function parseNum(s){
  if (typeof s === 'number') return s;
  s = String(s ?? '').trim().replace(/[\s\u00a0\u202f]/g, '');
  if (!s) return NaN;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');   // 9,000 → 9000
  else s = s.replace(',', '.');                                        // 1,5 → 1.5
  s = s.replace(/[^\d.\-]/g, '');
  return s ? parseFloat(s) : NaN;
}

/* Dates: we store ISO yyyy-mm-dd and compare as local dates. */
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const isoToDate = iso => { const [y,m,d] = iso.split('-').map(Number); return new Date(y, m-1, d); };
const DF_DAY  = new Intl.DateTimeFormat('fr-FR', {weekday:'long', day:'numeric', month:'long'});
const DF_SHORT= new Intl.DateTimeFormat('fr-FR', {weekday:'short', day:'numeric', month:'short'});
const DF_DM   = new Intl.DateTimeFormat('fr-FR', {day:'numeric', month:'short'});
const DF_DMY  = new Intl.DateTimeFormat('fr-FR', {day:'numeric', month:'short', year:'numeric'});
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fDay   = iso => iso ? cap(DF_DAY.format(isoToDate(iso))) : '';
const fShort = iso => iso ? DF_SHORT.format(isoToDate(iso)) : '';
function fRange(a, b){
  if (!a) return '';
  if (!b || a === b) return DF_DMY.format(isoToDate(a));
  return `${DF_DM.format(isoToDate(a))} → ${DF_DMY.format(isoToDate(b))}`;
}
const daysBetween = (a, b) => Math.round((isoToDate(b) - isoToDate(a)) / 864e5);

/* ── Icons (inline SVG, stroke = currentColor) ── */
const ICON = {
  grid:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
  gear:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  cloud:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H7a5 5 0 1 1 1.1-9.9A6 6 0 0 1 19.6 11 4 4 0 0 1 17.5 19z"/></svg>',
  x:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  check:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  plus:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  copy:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  eye:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  trash:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
  note:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
  flag:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4M4 4h12l-2 4 2 4H4"/></svg>',
  book:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/></svg>',
  share:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  paste:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>',
};

/* ── Toast ── */
let _toastT;
function toast(msg, isErr){
  const el = $('#toast');
  el.textContent = msg;
  el.classList.toggle('err', !!isErr);
  el.classList.add('on');
  clearTimeout(_toastT);
  _toastT = setTimeout(() => el.classList.remove('on'), isErr ? 3600 : 2200);
}

/* ── Sheet: bottom sheet on phones, dialog on desktop ──
   openSheet({title, body, foot, onMount}) → returns the sheet element. */
let _sheetStack = [];
function openSheet({title='', sub='', body='', foot='', onMount, onClose, wide}={}){
  const bd = document.createElement('div');
  bd.className = 'sheet-backdrop';
  bd.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" ${wide?'style="max-width:720px"':''}>
      <div class="sheet-grip"></div>
      <div class="sheet-h"><div class="h2">${title}${sub?`<div class="sub" style="font-weight:500;margin-top:2px">${sub}</div>`:''}</div>
        <button class="sheet-x" data-close aria-label="Fermer">${ICON.x}</button></div>
      <div class="sheet-body">${body}</div>
      ${foot ? `<div class="sheet-foot">${foot}</div>` : ''}
    </div>`;
  document.body.appendChild(bd);
  document.body.style.overflow = 'hidden';
  const sheet = $('.sheet', bd);
  const close = () => closeSheet(bd);
  bd.addEventListener('click', e => { if (e.target === bd || e.target.closest('[data-close]')) close(); });
  bd._onClose = onClose;
  _sheetStack.push(bd);
  requestAnimationFrame(() => bd.classList.add('open'));
  if (onMount) onMount(sheet, close);
  return sheet;
}
function closeSheet(bd){
  bd = bd || _sheetStack[_sheetStack.length-1];
  if (!bd) return;
  _sheetStack = _sheetStack.filter(x => x !== bd);
  bd.classList.remove('open');
  if (bd._onClose) bd._onClose();
  setTimeout(() => bd.remove(), 220);
  if (!_sheetStack.length){ document.body.style.overflow = ''; setTimeout(() => document.dispatchEvent(new CustomEvent('sheets-closed')), 0); }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && _sheetStack.length) closeSheet(); });

function confirmSheet(title, text, okLabel='Confirmer', danger=false){
  return new Promise(res => {
    let done = false;
    openSheet({
      title, body:`<p class="help" style="font-size:14px">${text}</p>`,
      foot:`<button class="btn" data-close>Annuler</button><button class="btn ${danger?'btn-danger':'btn-primary'}" data-ok>${okLabel}</button>`,
      onMount(s, close){ $('[data-ok]', s).onclick = () => { done = true; close(); res(true); }; },
      onClose(){ if (!done) res(false); },
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   CLOUD SYNC (Neon via /api/sync/*)

   Each "kind" (ranges, festivals, notes) is a JSON blob stored per passphrase.
   We remember, per kind, the server timestamp we last synced with and
   whether this device has unsynced changes (dirty):
     • cloud unchanged since last sync  → push if dirty
     • cloud changed, we are clean      → take the cloud copy
     • both changed (or first sync)     → merge item by item, newest wins
═══════════════════════════════════════════════════════════ */
const Sync = (() => {
  const META_KEY = 'pkr_sync_meta';
  const PASS_KEY = 'pkr_sync_pass';
  const kinds = {};          // kind → {get, set, merge, isEmpty}
  let meta = (() => { try { return JSON.parse(localStorage.getItem(META_KEY) || '{}'); } catch { return {}; } })();
  let state = 'idle', lastError = '', lastAt = null, busy = false;
  const saveMeta = () => localStorage.setItem(META_KEY, JSON.stringify(meta));
  const m = k => (meta[k] = meta[k] || {});

  const pass = () => (localStorage.getItem(PASS_KEY) || '').trim();
  const enabled = () => pass().length >= 4;

  function setState(s, err){
    state = s; lastError = err || '';
    if (s === 'ok') lastAt = new Date();
    const dot = $('#sync-dot');
    if (dot) dot.className = 'sync-dot ' + (!enabled() ? 'off' : s === 'ok' ? 'ok' : s === 'busy' ? 'busy' : s === 'err' ? 'err' : '');
    document.dispatchEvent(new CustomEvent('sync-state'));
  }

  async function api(path, body){
    const r = await fetch(path, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
    let d = {};
    try { d = await r.json(); } catch {}
    if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status));
    return d;
  }

  // stable stringify (jsonb reorders keys, so compare canonically)
  const canon = v => v && typeof v === 'object'
    ? (Array.isArray(v) ? '[' + v.map(canon).join(',') + ']'
       : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}')
    : JSON.stringify(v);

  async function push(kind){
    if (!enabled()) return;
    const d = await api('/api/sync/push', {passphrase:pass(), kind, data:kinds[kind].get()});
    m(kind).serverAt = d.updated_at; m(kind).dirty = false; saveMeta();
  }

  async function syncKind(kind){
    const k = kinds[kind];
    const cloud = await api('/api/sync/pull', {passphrase:pass(), kind});
    const mm = m(kind);
    const local = k.get();
    if (!cloud.found){ if (!k.isEmpty(local)) await push(kind); return; }
    if (mm.serverAt && cloud.updated_at === mm.serverAt){ if (mm.dirty) await push(kind); return; }
    if (mm.serverAt && !mm.dirty){
      k.set(cloud.data); mm.serverAt = cloud.updated_at; saveMeta(); return;
    }
    // first sync on this device, or both sides changed → merge
    const merged = k.merge(local, cloud.data);
    if (canon(merged) !== canon(local)) k.set(merged);
    mm.serverAt = cloud.updated_at; mm.dirty = false; saveMeta();
    if (canon(merged) !== canon(cloud.data)) await push(kind);
  }

  async function syncAll(manual){
    if (!enabled()){ setState('idle'); if (manual) toast('Entre une phrase secrète (4 caractères min.)', true); return; }
    if (busy) return;
    busy = true; setState('busy');
    try {
      for (const kind of Object.keys(kinds)) await syncKind(kind);
      setState('ok');
      if (manual) toast('Synchronisé ✓');
    } catch(e){
      setState('err', e.message);
      if (manual) toast('Sync : ' + e.message, true);
    } finally { busy = false; }
  }

  const pushSoon = {};
  function markDirty(kind){
    m(kind).dirty = true; saveMeta();
    if (!enabled()) return;
    pushSoon[kind] = pushSoon[kind] || debounce(async () => {
      if (busy) return pushSoon[kind]();
      setState('busy');
      try { await syncKind(kind); setState('ok'); }
      catch(e){ setState('err', e.message); }
    }, 1200);
    pushSoon[kind]();
  }

  function setPass(v){
    localStorage.setItem(PASS_KEY, v.trim());
    // a new passphrase means a different cloud copy: forget the old timestamps
    Object.keys(meta).forEach(k => { delete meta[k].serverAt; });
    saveMeta(); setState('idle');
  }

  let lastAuto = 0;
  function autoSync(){
    if (!enabled() || Date.now() - lastAuto < 30000) return;
    lastAuto = Date.now(); syncAll(false);
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') autoSync(); });

  return {
    register(kind, impl){ kinds[kind] = impl; },
    markDirty, syncAll, autoSync, setPass, pass, enabled,
    status: () => ({state, lastError, lastAt}),
    refreshDot: () => setState(state, lastError),
  };
})();
