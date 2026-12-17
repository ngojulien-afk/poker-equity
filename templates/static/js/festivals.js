/* ═══════════════════════════════════════════════════════════
   FESTIVALS — pick tournaments, follow the programme, track
   expenses and see profitability per festival.

   localStorage 'pkr_festivals' = { v:1, items:{ id: festival } }
   festival = { id, name, location, venue, start, end,
                cur (local currency), home (reference currency),
                rate (local per 1 home), budget (home),
                tournaments:[{id,date,time,num,name,buyin,stack,levels,late,info,
                              status,notes,entries,cash,place}],
                expenses:[{id,date,cat,label,amount,cur:'home'|'local',status,note}],
                events:[{id,date,time,label,note}],
                updatedAt, deleted? }
   Tournament buy-ins / cashes are in local currency; totals in home.
═══════════════════════════════════════════════════════════ */
'use strict';

const T_STATUS = {
  '':        {label:'Non choisi',  cls:'st-none',      help:'Pas au programme'},
  planned:   {label:'Prévu',       cls:'st-planned',   help:'Compté dans le budget de base'},
  backup:    {label:'Si bust',     cls:'st-backup',    help:'Ajouté au budget « pire cas »'},
  option:    {label:'Option',      cls:'st-option',    help:'Ajouté au scénario « tout jouer »'},
  alt:       {label:'Alternative', cls:'st-alt',       help:'Remplace une autre balle : non cumulé'},
  qualified: {label:'Si qualifié', cls:'st-qualified', help:'Jour suivant si qualifié'},
};
const E_CATS = {
  flight:{icon:'✈️', label:'Vol'}, hotel:{icon:'🏨', label:'Hébergement'}, transport:{icon:'🚕', label:'Transport'},
  food:{icon:'🍜', label:'Repas'}, other:{icon:'🧾', label:'Divers'},
};
const E_STATUS = {est:{label:'Estimé', cls:'st-est'}, booked:{label:'Réservé', cls:'st-booked'}, paid:{label:'Payé', cls:'st-paid'}};
const FEST_TEMPLATES = [
  {id:'tmt21-taipei', file:'/static/data/tmt21-taipei.json', name:'TMT 21 Taipei', where:'Red Space (CTP), Taipei', start:'2027-01-29', end:'2027-02-01', count:38},
];
const SETTINGS_KEY = 'pkr_settings';
const Settings = {
  get(){ try { return Object.assign({home:'HKD'}, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch { return {home:'HKD'}; } },
  set(p){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(Object.assign(this.get(), p))); },
};

const Fest = (() => {
  const KEY = 'pkr_festivals';
  let D = load();
  let cur = {id:null, tab:'programme'};
  const filt = {sel:false, nlh:false, nosat:false, max:0};
  let pendingRender = false;
  document.addEventListener('sheets-closed', () => { if (pendingRender){ pendingRender = false; render(); } });

  function load(){ try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.items) return d; } catch {} return {v:1, items:{}}; }
  const persistAll = () => localStorage.setItem(KEY, JSON.stringify(D));
  function save(f, quiet){ f.updatedAt = Date.now(); D.items[f.id] = f; persistAll(); Sync.markDirty('festivals'); if (!quiet) render(); }
  const list = () => Object.values(D.items).filter(f => !f.deleted).sort((a, b) => (b.start || '').localeCompare(a.start || ''));
  const get = id => (D.items[id] && !D.items[id].deleted) ? D.items[id] : null;
  const F = () => get(cur.id);

  /* ── money helpers ── */
  const R = f => +f.rate > 0 ? +f.rate : 1;
  const H = (f, local) => local / R(f);                       // local → home
  const expHome = (f, e) => e.cur === 'local' ? H(f, +e.amount || 0) : (+e.amount || 0);
  const played = t => (+t.entries || 0) > 0 || (+t.cash || 0) > 0;

  function calc(f){
    let spent = 0, cash = 0, nT = 0, bullets = 0, itm = 0, pl = 0, bk = 0, op = 0;
    (f.tournaments || []).forEach(t => {
      if (played(t)){
        spent += (+t.entries || 0) * (+t.buyin || 0); cash += +t.cash || 0;
        if (+t.entries > 0){ nT++; bullets += +t.entries; }
        if (+t.cash > 0) itm++;
      }
      else if (t.status === 'planned') pl += +t.buyin || 0;
      else if (t.status === 'backup') bk += +t.buyin || 0;
      else if (t.status === 'option') op += +t.buyin || 0;
    });
    const ex = f.expenses || [];
    const fees = ex.reduce((a, e) => a + expHome(f, e), 0);
    const feesEst = ex.filter(e => (e.status || 'est') === 'est').reduce((a, e) => a + expHome(f, e), 0);
    const base = fees + H(f, spent + pl);
    return {
      buyins:H(f, spent), cash:H(f, cash), poker:H(f, cash - spent), roi: spent ? (cash - spent) / spent : null,
      fees, feesEst, net:H(f, cash - spent) - fees, nT, bullets, itm,
      base, worst: base + H(f, bk), all: base + H(f, bk + op), budget:+f.budget || 0,
      buyBase:H(f, spent + pl), buyWorst:H(f, spent + pl + bk), buyAll:H(f, spent + pl + bk + op),
    };
  }
  function phase(f){
    const t = todayISO();
    if (f.start && t < f.start) return {k:'up', label:`Dans ${daysBetween(t, f.start)} j`};
    if (f.end && t > f.end) return {k:'done', label:'Terminé'};
    if (f.start) return {k:'live', label:`En cours · jour ${daysBetween(f.start, t) + 1}/${daysBetween(f.start, f.end || f.start) + 1}`};
    return {k:'up', label:'À planifier'};
  }
  function days(f){
    const set = new Set();
    if (f.start){ const n = Math.max(0, daysBetween(f.start, f.end || f.start)); for (let i = 0; i <= n; i++){ const d = isoToDate(f.start); d.setDate(d.getDate() + i); set.add(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`); } }
    (f.tournaments || []).forEach(t => t.date && set.add(t.date));
    (f.events || []).forEach(e => e.date && set.add(e.date));
    return [...set].sort();
  }
  const byTime = (a, b) => (a.date || '').localeCompare(b.date || '') || (a.time || '').localeCompare(b.time || '');
  const isNLH = t => !/PLO|Stud|Draw|Dugi|R-O-S-E|Dealer|9 Games|Mix|Omaha/i.test(t.name || '');
  const isSat = t => /satellite/i.test(t.name || '');

  /* ═════════ LIST ═════════ */
  function renderList(){
    const fs = list();
    let h = `<div class="page-head"><div class="h1">Festivals</div><button class="btn btn-primary btn-sm" data-f="new">${ICON.plus} Nouveau</button></div>`;
    if (!fs.length){
      h += `<div class="card empty"><div style="font-size:34px;margin-bottom:6px">🏆</div><div class="h2">Aucun festival</div>
        <p class="help" style="max-width:420px;margin:0 auto 16px">Ajoute un festival pour choisir tes tournois, suivre ton programme jour par jour, noter tes dépenses et voir ta rentabilité.</p>
        <div class="stack-v" style="max-width:360px;margin:0 auto">
          ${FEST_TEMPLATES.map(t => `<button class="btn btn-primary btn-block" data-f="tpl" data-v="${t.id}">Ajouter ${esc(t.name)} · ${fRange(t.start, t.end)}</button>`).join('')}
          <button class="btn btn-block" data-f="blank">Festival vierge</button>
          <button class="btn btn-ghost btn-block" data-f="import">Importer un code de sauvegarde</button></div></div>`;
      $('#view-festivals').innerHTML = h; return;
    }
    // totals per reference currency (only festivals with results)
    const tot = {};
    fs.forEach(f => { const c = calc(f); if (!c.nT && !c.cash) return; const k = f.home || 'HKD';
      const o = tot[k] = tot[k] || {net:0, poker:0, buy:0, n:0}; o.net += c.net; o.poker += c.poker; o.buy += c.buyins; o.n++; });
    Object.entries(tot).forEach(([k, o]) => {
      h += `<div class="kpis" style="margin-bottom:14px">
        <div class="kpi big"><div class="k">Résultat net cumulé (après frais)</div><div class="v num ${pnCls(o.net)}">${signed(o.net)} ${curL(k)}</div><div class="s">${o.n} festival${o.n > 1 ? 's' : ''} joué${o.n > 1 ? 's' : ''}</div></div>
        <div class="kpi"><div class="k">Résultat tournois</div><div class="v num ${pnCls(o.poker)}">${signed(o.poker)}</div><div class="s">${curL(k)}</div></div>
        <div class="kpi"><div class="k">ROI tournois</div><div class="v num ${pnCls(o.poker)}">${o.buy ? fmt1(o.poker / o.buy * 100) + '%' : '—'}</div><div class="s">sur ${fmt(o.buy)} ${curL(k)} de buy-ins</div></div></div>`;
    });
    h += `<div class="fest-list">${fs.map(f => {
      const c = calc(f), p = phase(f), sel = (f.tournaments || []).filter(t => t.status && t.status !== 'alt' && t.status !== 'qualified').length;
      const hasRes = c.nT || c.cash;
      return `<a class="fest-card" href="#/festivals/${f.id}" style="text-decoration:none;color:inherit">
        <div class="top"><div class="grow"><div class="name">${esc(f.name)}</div><div class="meta">${esc([f.venue, f.location].filter(Boolean).join(' · '))}</div><div class="meta">${fRange(f.start, f.end)}</div></div>
          <div class="res">${hasRes ? `<b class="num ${pnCls(c.net)}">${signed(c.net)}</b><span>${curL(f.home)} net</span>` : `<b class="num">${fmt(c.worst)}</b><span>${curL(f.home)} pire cas</span>`}</div></div>
        <div class="foot"><span class="pill ${p.k === 'live' ? 'st-planned' : p.k === 'done' ? 'st-played' : 'st-option'}">${p.label}</span>
          <span class="pill plain st-none">${sel} tournoi${sel > 1 ? 's' : ''} choisi${sel > 1 ? 's' : ''}</span>
          ${c.nT ? `<span class="pill plain st-none">${c.nT} joué${c.nT > 1 ? 's' : ''} · ${c.itm} ITM</span>` : ''}</div></a>`;
    }).join('')}</div>`;
    $('#view-festivals').innerHTML = h;
  }

  /* ═════════ DETAIL ═════════ */
  const TABS = [['programme','Programme'], ['tournois','Tournois'], ['depenses','Dépenses'], ['bilan','Bilan']];
  function renderFest(){
    const f = F();
    if (!f){ location.hash = '#/festivals'; return; }
    const p = phase(f);
    $('#view-festivals').innerHTML = `
      <div class="page-head top"><a class="back-btn" href="#/festivals" aria-label="Retour">${ICON.back}</a>
        <div class="fest-hero grow"><div class="h1">${esc(f.name)}</div>
          <div class="sub"><span>${fRange(f.start, f.end)}</span>${f.venue || f.location ? `<span>📍 ${esc(f.venue || f.location)}</span>` : ''}
          <span class="pill ${p.k === 'live' ? 'st-planned' : p.k === 'done' ? 'st-played' : 'st-option'}">${p.label}</span></div></div>
        <button class="icon-btn" data-f="edit" aria-label="Réglages du festival">${ICON.gear}</button></div>
      <div class="subtabs"><div class="seg">${TABS.map(([k, l]) => `<button class="${k === cur.tab ? 'on' : ''}" data-f="tab" data-v="${k}">${l}</button>`).join('')}</div></div>
      <div id="f-body"></div>`;
    ({programme:tabProgramme, tournois:tabTournois, depenses:tabDepenses, bilan:tabBilan}[cur.tab] || tabProgramme)(f);
  }

  function tRow(f, t, opts={}){
    const st = T_STATUS[t.status || ''] || T_STATUS[''];
    const pl = played(t);
    const net = (+t.cash || 0) - (+t.entries || 0) * (+t.buyin || 0);
    const meta = [t.stack ? `${fmt(t.stack)} jetons` : '', t.levels ? `${t.levels} min` : '', t.late ? `late reg ${esc(t.late)}` : '', t.info ? esc(t.info) : ''].filter(Boolean);
    const dim = opts.programme && (t.status === 'backup' || t.status === 'option' || t.status === 'alt' || t.status === 'qualified') && !pl;
    return `<button class="trow ${t.status || pl ? 'sel s-' + (t.status || 'planned') : ''} ${dim ? 'dim' : ''}" data-f="t" data-v="${t.id}">
      <div class="time num">${esc(t.time || '—')}${opts.showDay ? `<small>${fShort(t.date)}</small>` : ''}</div>
      <div style="min-width:0"><div class="name">${t.num ? `<span class="no">#${esc(t.num)}</span>` : ''}${esc(t.name)}</div>
        ${t.notes && opts.programme ? `<div class="meta">📝 ${esc(t.notes)}</div>` : meta.length ? `<div class="meta">${meta.map(m => `<span>${m}</span>`).join('')}</div>` : ''}</div>
      <div class="right">${+t.buyin ? `<div class="bi num">${fmt(t.buyin)} <span class="muted" style="font-weight:600;font-size:11.5px">${curL(f.cur)}</span><small>≈ ${fmt(H(f, t.buyin))} ${curL(f.home)}</small></div>` : ''}
        ${pl ? `<span class="result num ${pnCls(net)}">${signed(H(f, net))} ${curL(f.home)}</span>` : t.status ? `<span class="pill ${st.cls}">${st.label}</span>` : ''}</div></button>`;
  }

  /* ── Programme ── */
  function tabProgramme(f){
    const c = calc(f), today = todayISO();
    const now = new Date(), nowHM = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    const left = c.budget ? c.budget - c.worst : null;
    let h = `<div class="kpis" style="margin-bottom:16px">
      <div class="kpi"><div class="k">${c.nT ? 'Résultat net' : 'Coût prévu (base)'}</div><div class="v num ${c.nT ? pnCls(c.net) : ''}">${c.nT ? signed(c.net) : fmt(c.base)}</div><div class="s">${curL(f.home)}${c.nT ? ' après frais' : ' frais + buy-ins prévus'}</div></div>
      <div class="kpi"><div class="k">Reste budget (pire cas)</div><div class="v num ${left != null && left < 0 ? 'neg' : ''}">${left == null ? '—' : fmt(left)}</div><div class="s">${c.budget ? `sur ${fmt(c.budget)} ${curL(f.home)}` : 'budget non défini'}</div></div></div>`;
    const ds = days(f);
    const any = (f.tournaments || []).some(t => t.status || played(t)) || (f.events || []).length;
    if (!any) h += `<div class="card empty"><div class="h2">Programme vide</div><p class="help" style="margin-bottom:14px">Choisis tes tournois dans l'onglet Tournois : ils apparaîtront ici jour par jour.</p>
      <button class="btn btn-primary" data-f="tab" data-v="tournois">Choisir mes tournois</button></div>`;
    else ds.forEach(d => {
      const ts = (f.tournaments || []).filter(t => t.date === d && (t.status || played(t)));
      const es = (f.events || []).filter(e => e.date === d);
      const items = [...ts.map(t => ({k:'t', time:t.time || '', t})), ...es.map(e => ({k:'e', time:e.time || '', e}))].sort((a, b) => a.time.localeCompare(b.time));
      const dayBuy = ts.filter(t => t.status === 'planned' && !played(t)).reduce((a, t) => a + (+t.buyin || 0), 0);
      let rows = '', marked = d !== today;
      items.forEach(it => {
        if (!marked && it.time && it.time > nowHM){ rows += `<div class="now-marker"></div>`; marked = true; }
        rows += it.k === 't' ? tRow(f, it.t, {programme:true}) :
          `<button class="trow event" data-f="ev" data-v="${it.e.id}"><div class="time num">${esc(it.e.time || '—')}</div>
            <div style="min-width:0"><div class="name">${esc(it.e.label)}</div>${it.e.note ? `<div class="meta">${esc(it.e.note)}</div>` : ''}</div><div class="right"><span class="pill plain st-none">Logistique</span></div></button>`;
      });
      if (!marked && items.length) rows += `<div class="now-marker"></div>`;
      h += `<div class="day" ${d === today ? 'id="f-today"' : ''}><div class="day-h"><b>${fDay(d)}</b>${d === today ? '<span class="today">Aujourd\'hui</span>' : ''}
        <span class="sum num">${dayBuy ? `${fmt(dayBuy)} ${curL(f.cur)} prévus` : ''}</span></div>
        ${items.length ? `<div class="tlist">${rows}</div>` : `<div class="help" style="padding:2px 4px 6px">Journée libre</div>`}</div>`;
    });
    h += `<div class="row-wrap" style="margin-top:6px"><button class="btn btn-sm" data-f="ev-new">${ICON.plus} Logistique</button>
      <button class="btn btn-sm btn-ghost" data-f="tab" data-v="tournois">Choisir des tournois →</button></div>`;
    $('#f-body').innerHTML = h;
    const td = $('#f-today'); if (td && !cur.scrolled){ cur.scrolled = true; setTimeout(() => td.scrollIntoView({behavior:'smooth', block:'start'}), 60); }
  }

  /* ── Tournois (picker) ── */
  function tabTournois(f){
    const all = (f.tournaments || []).slice().sort(byTime);
    const nSel = all.filter(t => t.status || played(t)).length;
    const maxes = [0, 2500, 3500, 5000, 10000, 20000];
    let h = `<div class="filters">
      <div class="seg" style="flex:0 0 auto"><button class="${!filt.sel ? 'on' : ''}" data-f="filt" data-v="sel0">Tous <span class="count">${all.length}</span></button><button class="${filt.sel ? 'on' : ''}" data-f="filt" data-v="sel1">Ma sélection <span class="count">${nSel}</span></button></div>
      <button class="chip chip-sm ${filt.nlh ? 'on' : ''}" data-f="filt" data-v="nlh">NLH seulement</button>
      <button class="chip chip-sm ${filt.nosat ? 'on' : ''}" data-f="filt" data-v="nosat">Sans satellites</button>
      <select id="f-max" aria-label="Buy-in max">${maxes.map(m => `<option value="${m}" ${filt.max === m ? 'selected' : ''}>${m ? `≤ ${fmt(m)} ${curL(f.cur)}` : 'Tous buy-ins'}</option>`).join('')}</select></div>`;
    const shown = all.filter(t => (!filt.sel || t.status || played(t)) && (!filt.nlh || isNLH(t)) && (!filt.nosat || !isSat(t)) && (!filt.max || (+t.buyin || 0) <= filt.max));
    if (!all.length) h += `<div class="card empty"><div class="h2">Aucun tournoi</div><p class="help">Ajoute-les un par un ou colle la liste depuis ton tableur (Google Sheets / Excel).</p></div>`;
    else if (!shown.length) h += `<div class="card empty"><div class="help">Aucun tournoi ne correspond aux filtres.</div></div>`;
    const ds = [...new Set(shown.map(t => t.date))];
    ds.forEach(d => {
      const ts = shown.filter(t => t.date === d);
      h += `<div class="day"><div class="day-h"><b>${d ? fDay(d) : 'Sans date'}</b>${d === todayISO() ? '<span class="today">Aujourd\'hui</span>' : ''}<span class="sum">${ts.length} tournoi${ts.length > 1 ? 's' : ''}</span></div>
        <div class="tlist">${ts.map(t => tRow(f, t)).join('')}</div></div>`;
    });
    h += `<div class="row-wrap" style="margin-top:6px"><button class="btn btn-sm" data-f="t-new">${ICON.plus} Ajouter un tournoi</button>
      <button class="btn btn-sm" data-f="paste">${ICON.paste} Coller depuis un tableur</button></div>`;
    $('#f-body').innerHTML = h;
    $('#f-max').onchange = e => { filt.max = +e.target.value; tabTournois(f); };
  }

  /* ── Dépenses ── */
  function tabDepenses(f){
    const ex = (f.expenses || []).slice().sort((a, b) => (a.date || '').localeCompare(b.date || '') || Object.keys(E_CATS).indexOf(a.cat) - Object.keys(E_CATS).indexOf(b.cat));
    const c = calc(f);
    const byCat = {};
    ex.forEach(e => byCat[e.cat || 'other'] = (byCat[e.cat || 'other'] || 0) + expHome(f, e));
    const paid = ex.filter(e => e.status === 'paid').reduce((a, e) => a + expHome(f, e), 0);
    const CC = {flight:'#60a5fa', hotel:'#a78bfa', transport:'#fbbf24', food:'#34d399', other:'#94a3b8'};
    let h = `<div class="kpis" style="margin-bottom:14px">
      <div class="kpi big"><div class="k">Total frais du séjour</div><div class="v num">${fmt(c.fees)} <span style="font-size:15px" class="muted">${curL(f.home)}</span></div><div class="s num">≈ ${fmt(c.fees * R(f))} ${curL(f.cur)}</div></div>
      <div class="kpi"><div class="k">Payé</div><div class="v num">${fmt(paid)}</div><div class="s">${curL(f.home)}</div></div>
      <div class="kpi"><div class="k">Encore estimé</div><div class="v num">${fmt(c.feesEst)}</div><div class="s">${curL(f.home)}</div></div></div>`;
    if (c.fees > 0) h += `<div class="card" style="margin-bottom:14px"><div class="leg-bar" style="height:10px;margin-bottom:10px">${Object.entries(byCat).map(([k, v]) => `<i style="width:${v / c.fees * 100}%;background:${CC[k] || '#94a3b8'}"></i>`).join('')}</div>
      <div class="row-wrap" style="gap:6px 14px">${Object.entries(byCat).map(([k, v]) => `<span style="font-size:13px"><span class="leg-sw" style="display:inline-block;vertical-align:-1px;margin-right:5px;background:${CC[k] || '#94a3b8'}"></span>${E_CATS[k]?.label || k} <b class="num">${fmt(v)}</b></span>`).join('')}</div></div>`;
    h += ex.length ? `<div class="tlist">${ex.map(e => {
      const st = E_STATUS[e.status || 'est'];
      return `<button class="exp-row" data-f="exp" data-v="${e.id}"><div class="exp-ico">${E_CATS[e.cat]?.icon || '🧾'}</div>
        <div style="min-width:0"><div class="lbl">${esc(e.label || E_CATS[e.cat]?.label || 'Dépense')}</div><div class="meta"><span class="pill plain ${st.cls}">${st.label}</span>${e.date ? `<span>${fShort(e.date)}</span>` : ''}${e.note ? `<span>· ${esc(e.note)}</span>` : ''}</div></div>
        <div class="amt num">${fmt(expHome(f, e))} ${curL(f.home)}<small>${e.cur === 'local' ? `${fmt(e.amount)} ${curL(f.cur)}` : `≈ ${fmt((+e.amount || 0) * R(f))} ${curL(f.cur)}`}</small></div></button>`;
    }).join('')}</div>` : `<div class="card empty"><div class="help">Aucune dépense. Ajoute vol, hôtel, repas… pour connaître ta vraie rentabilité.</div></div>`;
    h += `<div class="row-wrap" style="margin-top:12px"><button class="btn btn-sm btn-primary" data-f="exp-new">${ICON.plus} Ajouter une dépense</button></div>`;
    $('#f-body').innerHTML = h;
  }

  /* ── Bilan ── */
  function tabBilan(f){
    const c = calc(f), hc = curL(f.home);
    const scen = (label, sub, total, buy) => {
      const pct = c.budget ? Math.min(100, total / c.budget * 100) : 0, left = c.budget - total;
      return `<div class="scen"><div class="scen-h"><b>${label}</b><span class="num">${fmt(total)} ${hc}</span></div>
        ${c.budget ? `<div class="bar ${left < 0 ? 'over' : pct > 85 ? 'warn' : ''}"><i style="width:${pct}%"></i></div>` : ''}
        <div class="scen-s"><span>${sub} · buy-ins ${fmt(buy)}</span>${c.budget ? `<span class="${left < 0 ? 'neg' : ''}">reste ${fmt(left)}</span>` : ''}</div></div>`;
    };
    const pl = (f.tournaments || []).filter(played).sort(byTime);
    let h = `<div class="kpis" style="margin-bottom:14px">
      <div class="kpi big"><div class="k">Résultat net du festival</div><div class="v num ${pnCls(c.net)}">${signed(c.net)} <span style="font-size:15px" class="muted">${hc}</span></div>
        <div class="s num">tournois ${signed(c.poker)} · frais −${fmt(c.fees)}${c.feesEst ? ` (dont ${fmt(c.feesEst)} estimés)` : ''}</div></div>
      <div class="kpi"><div class="k">ROI tournois</div><div class="v num ${pnCls(c.poker)}">${c.roi == null ? '—' : fmt1(c.roi * 100) + '%'}</div><div class="s">${c.nT} tournoi${c.nT > 1 ? 's' : ''} · ${c.bullets} balle${c.bullets > 1 ? 's' : ''}</div></div>
      <div class="kpi"><div class="k">ITM</div><div class="v num">${c.itm}${c.nT ? ` <span class="muted" style="font-size:14px">/ ${c.nT}</span>` : ''}</div><div class="s">${c.nT ? fmt(c.itm / c.nT * 100) + '% de places payées' : 'aucun tournoi joué'}</div></div>
      <div class="kpi"><div class="k">Buy-ins payés</div><div class="v num">${fmt(c.buyins)}</div><div class="s">${hc}</div></div>
      <div class="kpi"><div class="k">Gains</div><div class="v num">${fmt(c.cash)}</div><div class="s">${hc}</div></div></div>`;
    h += `<div class="card"><div class="card-title">Budget ${c.budget ? `<span class="spacer"></span><span class="num" style="text-transform:none;letter-spacing:0;color:var(--text)">${fmt(c.budget)} ${hc}</span>` : ''}</div>
      ${!c.budget ? `<p class="help" style="margin-bottom:12px">Définis un budget dans les réglages du festival (⚙︎) pour suivre ce qu'il te reste.</p>` : ''}
      ${scen('Base', 'frais + « Prévu »', c.base, c.buyBase)}
      ${scen('Pire cas', '+ « Si bust »', c.worst, c.buyWorst)}
      ${scen('Tout jouer', '+ « Option »', c.all, c.buyAll)}
      <p class="help" style="margin-top:12px">Les tournois déjà joués comptent pour leur coût réel. Les « Alternative » ne sont pas cumulées.</p></div>`;
    h += `<div class="card"><div class="card-title">Résultats par tournoi</div>${pl.length ? `<div style="overflow-x:auto"><table class="table num">
      <thead><tr><th>Tournoi</th><th class="r">Balles</th><th class="r">Buy-ins</th><th class="r">Gains</th><th class="r">Net ${hc}</th></tr></thead><tbody>
      ${pl.map(t => { const cost = (+t.entries || 0) * (+t.buyin || 0), net = (+t.cash || 0) - cost;
        return `<tr data-f="t" data-v="${t.id}" style="cursor:pointer"><td><b>${t.num ? '#' + esc(t.num) + ' ' : ''}${esc(t.name)}</b><div class="muted" style="font-size:12px">${fShort(t.date)}${t.place ? ` · ${esc(t.place)}` : ''}</div></td>
          <td class="r">${t.entries || 0}</td><td class="r">${fmt(cost)}</td><td class="r">${fmt(t.cash || 0)}</td><td class="r ${pnCls(net)}"><b>${signed(H(f, net))}</b></td></tr>`; }).join('')}
      </tbody></table><p class="help" style="margin-top:8px">Buy-ins et gains en ${curL(f.cur)}, net converti en ${hc} (1 ${hc} = ${fmt1(R(f))} ${curL(f.cur)}).</p></div>`
      : `<p class="help">Aucun résultat saisi. Ouvre un tournoi joué pour noter tes balles et tes gains.</p>`}</div>`;
    $('#f-body').innerHTML = h;
  }

  /* ═════════ SHEETS ═════════ */
  function tournamentSheet(f, t){
    const st = () => T_STATUS[t.status || ''];
    let changed = false;
    const _c = debounce(() => save(f, true), 400);
    const commit = () => { changed = true; _c(); };
    openSheet({
      title:`${t.num ? `<span class="muted">#${esc(t.num)}</span> ` : ''}${esc(t.name)}`,
      sub:`${fDay(t.date)}${t.time ? ' · ' + esc(t.time) : ''}`,
      body:`<div class="info-grid" style="margin-bottom:16px">
          <div><b class="num">${+t.buyin ? fmt(t.buyin) + ' ' + curL(f.cur) : '—'}</b><span>${+t.buyin ? `≈ ${fmt(H(f, t.buyin))} ${curL(f.home)}` : 'Buy-in'}</span></div>
          <div><b class="num">${t.stack ? fmt(t.stack) : '—'}</b><span>Stack</span></div>
          <div><b class="num">${t.levels ? t.levels + ' min' : '—'}</b><span>Niveaux</span></div>
          <div><b class="num">${esc(t.late || '—')}</b><span>Fin late reg</span></div>
          <div style="grid-column:span 2"><b style="font-size:13.5px">${esc(t.info || '—')}</b><span>Infos</span></div></div>
        <label class="label">Ma décision</label>
        <div class="status-pick" id="ts-pick">${Object.entries(T_STATUS).map(([k, v]) => `<button class="s-${k || 'none'} ${(t.status || '') === k ? 'on' : ''}" data-s="${k}">${v.label}</button>`).join('')}</div>
        <div class="help" id="ts-help" style="margin-top:6px">${st().help}</div>
        <label class="label" style="margin-top:14px">Mes notes</label>
        <textarea id="ts-notes" rows="2" placeholder="ex : late reg visée 12:30, passeport requis…">${esc(t.notes || '')}</textarea>
        <div class="divider"></div>
        <div class="card-title" style="margin-bottom:8px">Résultat</div>
        <div class="form-grid">
          <div><label class="label">Balles jouées</label><div class="stepper"><button data-step="-1">−</button><input id="ts-ent" class="num" inputmode="numeric" value="${+t.entries || 0}"><button data-step="1">+</button></div></div>
          <div><label class="label">Gains (${curL(f.cur)}, bounties inclus)</label><input id="ts-cash" class="num" inputmode="decimal" placeholder="0" value="${+t.cash ? t.cash : ''}"></div>
          <div class="full"><label class="label">Place / commentaire</label><input id="ts-place" placeholder="ex : 12e / 480, bust bulle…" value="${esc(t.place || '')}"></div>
        </div>
        <div class="help num" id="ts-net" style="margin-top:10px"></div>`,
      foot:`<button class="btn" data-x="edit">${ICON.pencil} Infos</button><button class="btn btn-primary" data-close>OK</button>`,
      onMount(s, close){
        const net = () => { const cost = (+t.entries || 0) * (+t.buyin || 0), n = (+t.cash || 0) - cost;
          $('#ts-net', s).innerHTML = played(t) ? `Coût ${fmt(cost)} ${curL(f.cur)} · gains ${fmt(t.cash || 0)} → <b class="${pnCls(n)}">${signed(n)} ${curL(f.cur)}</b> (${signed(H(f, n))} ${curL(f.home)})` : 'Note tes balles et tes gains une fois le tournoi joué.'; };
        net();
        $('#ts-pick', s).onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return;
          t.status = b.dataset.s; $$('#ts-pick button', s).forEach(x => x.classList.toggle('on', x === b)); $('#ts-help', s).textContent = st().help; commit(); };
        $('#ts-notes', s).oninput = e => { t.notes = e.target.value; commit(); };
        const ent = $('#ts-ent', s);
        const setEnt = v => { t.entries = Math.max(0, Math.min(20, v | 0)); ent.value = t.entries; net(); commit(); };
        s.querySelectorAll('[data-step]').forEach(b => b.onclick = () => setEnt((+t.entries || 0) + +b.dataset.step));
        ent.oninput = () => setEnt(parseInt(ent.value) || 0);
        $('#ts-cash', s).oninput = e => { const v = parseNum(e.target.value); t.cash = isNaN(v) ? 0 : v; net(); commit(); };
        $('#ts-place', s).oninput = e => { t.place = e.target.value; commit(); };
        $('[data-x="edit"]', s).onclick = () => { close(); setTimeout(() => tournamentForm(f, t), 230); };
      },
      onClose(){ changed ? save(f) : render(); },
    });
  }

  function tournamentForm(f, t){
    const isNew = !t;
    t = t || {id:uid(), date:f.start || todayISO(), time:'', num:'', name:'', buyin:0, status:'planned'};
    openSheet({
      title: isNew ? 'Ajouter un tournoi' : 'Modifier le tournoi',
      body:`<div class="form-grid">
        <div><label class="label">Date</label><input type="date" id="tf-date" value="${esc(t.date || '')}"></div>
        <div><label class="label">Heure</label><input type="time" id="tf-time" value="${esc(t.time || '')}"></div>
        <div><label class="label">N°</label><input id="tf-num" value="${esc(t.num || '')}" placeholder="85"></div>
        <div><label class="label">Buy-in (${curL(f.cur)})</label><input id="tf-bi" class="num" inputmode="decimal" value="${+t.buyin || ''}"></div>
        <div class="full"><label class="label">Nom</label><input id="tf-name" value="${esc(t.name || '')}" placeholder="Main Event – Day 1A"></div>
        <div><label class="label">Stack</label><input id="tf-stack" class="num" inputmode="numeric" value="${t.stack || ''}"></div>
        <div><label class="label">Niveaux (min)</label><input id="tf-lv" class="num" inputmode="numeric" value="${t.levels || ''}"></div>
        <div><label class="label">Fin late reg</label><input type="time" id="tf-late" value="${esc(t.late || '')}"></div>
        <div><label class="label">Infos (GTD…)</label><input id="tf-info" value="${esc(t.info || '')}"></div></div>`,
      foot:`${isNew ? '' : `<button class="btn btn-danger" data-x="del">${ICON.trash}</button>`}<button class="btn" data-close>Annuler</button><button class="btn btn-primary" data-x="ok">${isNew ? 'Ajouter' : 'Enregistrer'}</button>`,
      onMount(s, close){
        $('[data-x="ok"]', s).onclick = () => {
          const name = $('#tf-name', s).value.trim(); if (!name){ toast('Donne un nom au tournoi', true); return; }
          const n = v => { const x = parseNum(v); return isNaN(x) ? null : x; };
          Object.assign(t, {date:$('#tf-date', s).value, time:$('#tf-time', s).value, num:$('#tf-num', s).value.trim(), name,
            buyin:n($('#tf-bi', s).value) || 0, stack:n($('#tf-stack', s).value), levels:n($('#tf-lv', s).value), late:$('#tf-late', s).value, info:$('#tf-info', s).value.trim()});
          if (isNew) (f.tournaments = f.tournaments || []).push(t);
          save(f); close(); toast(isNew ? 'Tournoi ajouté' : 'Tournoi modifié');
        };
        const del = $('[data-x="del"]', s);
        if (del) del.onclick = async () => { if (!await confirmSheet('Supprimer ce tournoi ?', esc(t.name), 'Supprimer', true)) return;
          f.tournaments = f.tournaments.filter(x => x.id !== t.id); save(f); close(); };
      },
    });
  }

  function pasteSheet(f){
    openSheet({
      title:'Coller une liste de tournois', wide:true,
      body:`<p class="help" style="margin-bottom:10px">Copie les lignes depuis Google Sheets / Excel et colle-les ici. Colonnes attendues dans cet ordre :<br>
        <span class="code">Date · Heure · N° · Tournoi · Buy-in · Stack · Niveaux · Fin late reg · Infos</span><br>Dates acceptées : <span class="code">ven. 29/01</span>, <span class="code">29/01/2027</span>, <span class="code">2027-01-29</span>. La ligne d'en-tête est ignorée.</p>
        <textarea id="pp-text" rows="9" class="code" placeholder="ven. 29/01&#9;11:00&#9;85&#9;Main Event – Day 1E&#9;9 000&#9;25 000&#9;30&#9;16:00&#9;Prize pool NT$30M"></textarea>
        <div class="help" id="pp-prev" style="margin-top:8px"></div>`,
      foot:`<button class="btn" data-close>Annuler</button><button class="btn btn-primary" id="pp-go" disabled>Importer</button>`,
      onMount(s, close){
        let rows = [];
        $('#pp-text', s).oninput = e => {
          rows = parseRows(f, e.target.value);
          const dup = rows.filter(r => (f.tournaments || []).some(t => t.date === r.date && t.time === r.time && t.name === r.name)).length;
          $('#pp-prev', s).innerHTML = rows.length ? `<b>${rows.length}</b> tournoi${rows.length > 1 ? 's' : ''} détecté${rows.length > 1 ? 's' : ''}${dup ? ` (${dup} déjà présent${dup > 1 ? 's' : ''}, ignoré${dup > 1 ? 's' : ''})` : ''} · premier : ${esc(rows[0].name)} le ${fShort(rows[0].date)}` : 'Aucune ligne reconnue pour l\'instant.';
          $('#pp-go', s).disabled = !(rows.length - dup);
        };
        $('#pp-go', s).onclick = () => {
          const add = rows.filter(r => !(f.tournaments || []).some(t => t.date === r.date && t.time === r.time && t.name === r.name));
          f.tournaments = (f.tournaments || []).concat(add);
          if (!f.start || !f.end){ const ds = f.tournaments.map(t => t.date).filter(Boolean).sort(); f.start = f.start || ds[0]; f.end = f.end || ds[ds.length - 1]; }
          save(f); close(); toast(`${add.length} tournois importés ✓`);
        };
      },
    });
  }
  function parseDate(s, f){
    s = String(s || '').trim().toLowerCase();
    let m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;
    m = s.match(/(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?/);
    if (!m) return null;
    let y = m[3] ? +m[3] : null; if (y && y < 100) y += 2000;
    if (!y){
      const ref = f.start ? isoToDate(f.start) : new Date();
      y = ref.getFullYear();
      if (new Date(y, +m[2] - 1, +m[1]) < new Date(ref.getTime() - 120 * 864e5)) y++;
    }
    return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
  }
  function parseRows(f, text){
    const out = [];
    let lastDate = null;
    text.split(/\r?\n/).forEach(line => {
      if (!line.trim()) return;
      const c = line.includes('\t') ? line.split('\t') : line.split(/;|,(?=\S)/);
      if (c.length < 4) return;
      const date = parseDate(c[0], f) || (c[0].trim() ? null : lastDate);
      const time = (c[1] || '').trim().match(/^\d{1,2}[:h]\d{2}$/) ? c[1].trim().replace('h', ':').padStart(5, '0') : '';
      if (!date || !time) return;                       // header / junk line
      lastDate = date;
      const n = v => { const x = parseNum(v); return isNaN(x) ? null : x; };
      out.push({id:uid(), date, time, num:(c[2] || '').trim().replace(/^#/, ''), name:(c[3] || '').trim(),
        buyin:n(c[4]) || 0, stack:n(c[5]), levels:n(c[6]), late:(c[7] || '').trim(), info:(c[8] || '').trim(), status:''});
    });
    return out.filter(r => r.name);
  }

  function expenseSheet(f, e){
    const isNew = !e;
    e = e || {id:uid(), cat:'other', label:'', amount:'', cur:'home', status:'paid', date:todayISO() >= (f.start || '') && todayISO() <= (f.end || '') ? todayISO() : ''};
    openSheet({
      title: isNew ? 'Nouvelle dépense' : 'Modifier la dépense',
      body:`<div class="form-grid">
        <div class="full"><label class="label">Catégorie</label><div class="chips" id="ef-cat">${Object.entries(E_CATS).map(([k, v]) => `<button class="chip ${e.cat === k ? 'on' : ''}" data-v="${k}">${v.icon} ${v.label}</button>`).join('')}</div></div>
        <div class="full"><label class="label">Libellé</label><input id="ef-label" value="${esc(e.label || '')}" placeholder="ex : Taxi aéroport"></div>
        <div><label class="label">Montant</label><input id="ef-amt" class="num" inputmode="decimal" value="${e.amount === '' ? '' : esc(e.amount)}" placeholder="0"></div>
        <div><label class="label">Devise</label><div class="seg" id="ef-cur"><button class="${e.cur !== 'local' ? 'on' : ''}" data-v="home">${curL(f.home)}</button><button class="${e.cur === 'local' ? 'on' : ''}" data-v="local">${curL(f.cur)}</button></div></div>
        <div class="full"><label class="label">Statut</label><div class="seg" id="ef-st">${Object.entries(E_STATUS).map(([k, v]) => `<button class="${(e.status || 'est') === k ? 'on' : ''}" data-v="${k}">${v.label}</button>`).join('')}</div></div>
        <div><label class="label">Date</label><input type="date" id="ef-date" value="${esc(e.date || '')}"></div>
        <div><label class="label">Note</label><input id="ef-note" value="${esc(e.note || '')}"></div>
        <div class="full help num" id="ef-conv"></div></div>`,
      foot:`${isNew ? '' : `<button class="btn btn-danger" data-x="del">${ICON.trash}</button>`}<button class="btn" data-close>Annuler</button><button class="btn btn-primary" data-x="ok">${isNew ? 'Ajouter' : 'Enregistrer'}</button>`,
      onMount(s, close){
        const v = {cat:e.cat, cur:e.cur || 'home', status:e.status || 'est'};
        const pick = (id, key) => $(id, s).onclick = ev => { const b = ev.target.closest('[data-v]'); if (!b) return; v[key] = b.dataset.v; $$(id + ' [data-v]', s).forEach(x => x.classList.toggle('on', x === b)); conv(); };
        const conv = () => { const a = parseNum($('#ef-amt', s).value); $('#ef-conv', s).textContent = isNaN(a) ? '' : v.cur === 'local' ? `≈ ${fmt(H(f, a))} ${curL(f.home)}` : `≈ ${fmt(a * R(f))} ${curL(f.cur)}`; };
        pick('#ef-cat', 'cat'); pick('#ef-cur', 'cur'); pick('#ef-st', 'status');
        $('#ef-amt', s).oninput = conv; conv();
        if (isNew) setTimeout(() => $('#ef-label', s).focus(), 250);
        $('[data-x="ok"]', s).onclick = () => {
          const a = parseNum($('#ef-amt', s).value); if (isNaN(a)){ toast('Montant invalide', true); return; }
          Object.assign(e, v, {amount:a, label:$('#ef-label', s).value.trim() || E_CATS[v.cat].label, date:$('#ef-date', s).value, note:$('#ef-note', s).value.trim()});
          if (isNew) (f.expenses = f.expenses || []).push(e);
          save(f); close(); toast(isNew ? 'Dépense ajoutée' : 'Dépense modifiée');
        };
        const del = $('[data-x="del"]', s);
        if (del) del.onclick = () => { f.expenses = f.expenses.filter(x => x.id !== e.id); save(f); close(); toast('Dépense supprimée'); };
      },
    });
  }

  function eventSheet(f, ev){
    const isNew = !ev;
    ev = ev || {id:uid(), date:f.start || todayISO(), time:'', label:'', note:''};
    openSheet({
      title: isNew ? 'Ajouter une étape logistique' : 'Étape logistique',
      body:`<div class="form-grid">
        <div class="full"><label class="label">Quoi</label><input id="evf-l" value="${esc(ev.label)}" placeholder="ex : Arrivée aéroport, check-out…"></div>
        <div><label class="label">Date</label><input type="date" id="evf-d" value="${esc(ev.date || '')}"></div>
        <div><label class="label">Heure</label><input type="time" id="evf-t" value="${esc(ev.time || '')}"></div>
        <div class="full"><label class="label">Note</label><textarea id="evf-n" rows="2">${esc(ev.note || '')}</textarea></div></div>`,
      foot:`${isNew ? '' : `<button class="btn btn-danger" data-x="del">${ICON.trash}</button>`}<button class="btn" data-close>Annuler</button><button class="btn btn-primary" data-x="ok">${isNew ? 'Ajouter' : 'Enregistrer'}</button>`,
      onMount(s, close){
        $('[data-x="ok"]', s).onclick = () => {
          const label = $('#evf-l', s).value.trim(); if (!label){ toast('Décris l\'étape', true); return; }
          Object.assign(ev, {label, date:$('#evf-d', s).value, time:$('#evf-t', s).value, note:$('#evf-n', s).value.trim()});
          if (isNew) (f.events = f.events || []).push(ev);
          save(f); close();
        };
        const del = $('[data-x="del"]', s);
        if (del) del.onclick = () => { f.events = f.events.filter(x => x.id !== ev.id); save(f); close(); };
      },
    });
  }

  function festForm(f){
    const isNew = !f;
    const home = Settings.get().home;
    f = f || {id:uid(), name:'', location:'', venue:'', start:'', end:'', cur:'', home, rate:1, budget:0, tournaments:[], expenses:[], events:[]};
    openSheet({
      title: isNew ? 'Nouveau festival' : 'Réglages du festival',
      body:`<div class="form-grid">
        <div class="full"><label class="label">Nom</label><input id="ff-name" value="${esc(f.name)}" placeholder="ex : APT Taipei 2027"></div>
        <div><label class="label">Ville / pays</label><input id="ff-loc" value="${esc(f.location || '')}"></div>
        <div><label class="label">Salle</label><input id="ff-venue" value="${esc(f.venue || '')}"></div>
        <div><label class="label">Début</label><input type="date" id="ff-start" value="${esc(f.start || '')}"></div>
        <div><label class="label">Fin</label><input type="date" id="ff-end" value="${esc(f.end || '')}"></div>
        <div><label class="label">Devise des tournois</label><input id="ff-cur" maxlength="3" value="${esc(f.cur || '')}" placeholder="TWD" style="text-transform:uppercase"></div>
        <div><label class="label">Ma devise</label><input id="ff-home" maxlength="3" value="${esc(f.home || home)}" placeholder="HKD" style="text-transform:uppercase"></div>
        <div><label class="label" id="ff-rate-l">Taux</label><input id="ff-rate" class="num" inputmode="decimal" value="${esc(f.rate || 1)}"></div>
        <div><label class="label" id="ff-bud-l">Budget total</label><input id="ff-bud" class="num" inputmode="decimal" value="${+f.budget || ''}" placeholder="0"></div>
      </div>`,
      foot:`${isNew ? '' : `<button class="btn btn-danger" data-x="del">${ICON.trash}</button>`}<button class="btn" data-close>Annuler</button><button class="btn btn-primary" data-x="ok">${isNew ? 'Créer' : 'Enregistrer'}</button>`,
      onMount(s, close){
        const lbl = () => { const c = ($('#ff-cur', s).value || 'local').toUpperCase(), h = ($('#ff-home', s).value || '…').toUpperCase();
          $('#ff-rate-l', s).textContent = `Taux : ${curL(c)} pour 1 ${curL(h)}`; $('#ff-bud-l', s).textContent = `Budget total (${curL(h)})`; };
        $('#ff-cur', s).oninput = lbl; $('#ff-home', s).oninput = lbl; lbl();
        $('[data-x="ok"]', s).onclick = () => {
          const name = $('#ff-name', s).value.trim(); if (!name){ toast('Donne un nom au festival', true); return; }
          const rate = parseNum($('#ff-rate', s).value), bud = parseNum($('#ff-bud', s).value);
          const hc = ($('#ff-home', s).value.trim() || home).toUpperCase();
          Object.assign(f, {name, location:$('#ff-loc', s).value.trim(), venue:$('#ff-venue', s).value.trim(), start:$('#ff-start', s).value, end:$('#ff-end', s).value || $('#ff-start', s).value,
            cur:($('#ff-cur', s).value.trim() || hc).toUpperCase(), home:hc, rate: rate > 0 ? rate : 1, budget: isNaN(bud) ? 0 : bud});
          Settings.set({home:hc});
          save(f, true); close();
          if (isNew){ cur = {id:f.id, tab:'tournois'}; location.hash = `#/festivals/${f.id}/tournois`; } else render();
        };
        const del = $('[data-x="del"]', s);
        if (del) del.onclick = async () => {
          if (!await confirmSheet('Supprimer ce festival ?', `<b>${esc(f.name)}</b>, ses tournois, résultats et dépenses seront supprimés.`, 'Supprimer', true)) return;
          D.items[f.id] = {id:f.id, deleted:true, updatedAt:Date.now()}; persistAll(); Sync.markDirty('festivals');
          close(); location.hash = '#/festivals';
        };
      },
    });
  }

  async function fromTemplate(id){
    const tpl = FEST_TEMPLATES.find(t => t.id === id); if (!tpl) return;
    try {
      const d = await (await fetch(tpl.file + '?v=' + (window.APP_V || ''))).json();
      const home = Settings.get().home;
      const f = {id:uid(), template:d.template, name:d.name, location:d.location, venue:d.venue, start:d.start, end:d.end,
        cur:d.cur, home, rate:(d.rates && d.rates[home]) || 1, budget:0, source:d.source,
        tournaments:d.tournaments.map(t => Object.assign({status:''}, t)), expenses:[], events:[]};
      save(f, true);
      location.hash = `#/festivals/${f.id}/tournois`;
      toast('Festival ajouté — choisis tes tournois');
    } catch(e){ toast('Impossible de charger le modèle', true); }
  }

  function newSheet(){
    openSheet({
      title:'Nouveau festival',
      body:`<div class="stack-v">${FEST_TEMPLATES.map(t => `<button class="fest-card" data-f="tpl" data-v="${t.id}"><div class="name">${esc(t.name)}</div>
          <div class="meta">${esc(t.where)} · ${fRange(t.start, t.end)} · ${t.count} tournois</div></button>`).join('')}
        <button class="btn btn-block" data-f="blank">${ICON.plus} Festival vierge</button></div>
        <p class="help" style="margin-top:12px">Un festival vierge te laisse coller la liste des tournois depuis ton tableur.</p>`,
    });
  }

  /* ═════════ routing / events ═════════ */
  function render(){ cur.id ? renderFest() : renderList(); }
  function show(id, tab){
    if (id !== cur.id) cur.scrolled = false;
    cur.id = id || null;
    if (tab) cur.tab = tab;
    else if (id){ const f = get(id); cur.tab = f && phase(f).k === 'live' ? 'programme' : (cur.tab || 'programme'); }
    render();
  }

  async function onClick(e){
    const b = e.target.closest('[data-f]'); if (!b) return;
    const v = b.dataset.v, f = F();
    switch (b.dataset.f){
      case 'new': newSheet(); break;
      case 'tpl': closeSheet(); fromTemplate(v); break;
      case 'blank': closeSheet(); setTimeout(() => festForm(null), 50); break;
      case 'import': openSettings(); break;
      case 'edit': festForm(f); break;
      case 'tab': history.replaceState(null, '', `#/festivals/${f.id}/${v}`); cur.tab = v; render(); window.scrollTo({top:0}); break;
      case 't': { const t = f.tournaments.find(x => x.id === v); if (t) tournamentSheet(f, t); break; }
      case 't-new': tournamentForm(f, null); break;
      case 'paste': pasteSheet(f); break;
      case 'exp': { const x = f.expenses.find(y => y.id === v); if (x) expenseSheet(f, x); break; }
      case 'exp-new': expenseSheet(f, null); break;
      case 'ev': { const x = f.events.find(y => y.id === v); if (x) eventSheet(f, x); break; }
      case 'ev-new': eventSheet(f, null); break;
      case 'filt':
        if (v === 'sel0') filt.sel = false; else if (v === 'sel1') filt.sel = true; else filt[v] = !filt[v];
        tabTournois(f); break;
    }
  }

  function init(){
    $('#view-festivals').addEventListener('click', onClick);
    document.body.addEventListener('click', e => { const b = e.target.closest('.sheet [data-f="tpl"], .sheet [data-f="blank"]'); if (b) onClick(e); });
  }

  Sync.register('festivals', {
    get: () => D,
    set(d){ D = d && d.items ? d : {v:1, items:{}}; persistAll(); if (!$('#view-festivals').classList.contains('on')) return; if (_sheetStack.length) pendingRender = true; else render(); },
    isEmpty: d => !d || !Object.keys(d.items || {}).length,
    merge(a, b){
      const items = {...((b && b.items) || {})};
      Object.values((a && a.items) || {}).forEach(f => { if (!items[f.id] || (f.updatedAt || 0) >= (items[f.id].updatedAt || 0)) items[f.id] = f; });
      return {v:1, items};
    },
  });

  return {init, show, render, data: () => D,
    importData(d){ const m = {...D.items}; Object.values((d && d.items) || {}).forEach(f => { m[f.id] = f; }); D = {v:1, items:m}; persistAll(); Sync.markDirty('festivals'); }};
})();
