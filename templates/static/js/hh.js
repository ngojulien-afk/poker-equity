/* ═══════════════════════════════════════════════════════════
   HAND HISTORIES: model, import (screenshot reading result,
   GG / Natural8 / PokerStars text), replayer, share-as-message.

   hand = {v:1, src, site, event, id, date, sb, bb, ante,
           players:[{name, pos, stack, hero, cards:[c,c]|[], showed}],
           board:[c…], actions:[{st, p, a, to}], winners:[{p, amt}],
           warnings:[…]}
     st  = 'pre' | 'flop' | 'turn' | 'river'
     a   = 'fold' | 'check' | 'call' | 'bet' | 'raise'
     to  = the player's total on this street after the action
           (blinds included, antes excluded)
     stack = starting stack, before antes and blinds (null if unknown)
═══════════════════════════════════════════════════════════ */
'use strict';

const HH = (() => {
  const STREETS = ['pre', 'flop', 'turn', 'river'];
  const ST_LABEL = {pre:'Préflop', flop:'Flop', turn:'Turn', river:'River'};
  const BOARD_AT = {pre:0, flop:3, turn:4, river:5};
  // clockwise from the small blind
  const POS_CW = ['SB', 'BB', 'UTG', 'UTG+1', 'UTG+2', 'MP', 'MP+1', 'LJ', 'HJ', 'CO', 'BTN'];
  const EMOJI_SUIT = {s:'♠️', h:'♥️', d:'♦️', c:'♣️'};

  /* ── small helpers ── */
  const num = v => { if (typeof v === 'number') return v; const n = parseNum(String(v ?? '').replace(/[$€£¥]/g, '')); return isNaN(n) ? null : n; };
  function normCard(c){
    if (!c) return null;
    let s = String(c).trim().replace(/♠/g, 's').replace(/♥/g, 'h').replace(/♦/g, 'd').replace(/♣/g, 'c');
    const m = s.match(/^(10|[2-9TJQKA])\s*([shdc])$/i);
    if (!m) return null;
    return (m[1] === '10' ? 'T' : m[1].toUpperCase()) + m[2].toLowerCase();
  }
  const normCards = a => (Array.isArray(a) ? a : String(a || '').split(/[\s,]+/)).map(normCard).filter(Boolean);
  function normPos(p){
    p = String(p || '').toUpperCase().replace(/\s+/g, '');
    if (['BU', 'D', 'BUTTON', 'DEALER'].includes(p)) return 'BTN';
    const m = p.match(/^(UTG|MP)\+?(\d)$/);
    if (m) return `${m[1]}+${m[2]}`;
    return p;
  }
  const posRank = p => { const i = POS_CW.indexOf(p); return i < 0 ? 99 : i; };
  /* positions from seat order, button known: earliest first */
  const NON_BLIND = {1:['BTN'], 2:['CO','BTN'], 3:['HJ','CO','BTN'], 4:['UTG','HJ','CO','BTN'], 5:['UTG','UTG+1','MP','CO','BTN'],
    6:['UTG','UTG+1','MP','HJ','CO','BTN'], 7:['UTG','UTG+1','UTG+2','MP','HJ','CO','BTN'], 8:['UTG','UTG+1','UTG+2','MP','MP+1','HJ','CO','BTN']};
  function positionsFromButton(n){            // index 0 = first seat after the button
    if (n === 2) return ['BB', 'BTN'];        // heads-up: the button is the small blind (labelled BTN)
    const rest = NON_BLIND[n - 2] || NON_BLIND[8];
    return ['SB', 'BB', ...rest];
  }

  /* ── validation + derived info ── */
  function analyze(h){
    // per action: verb, amount added, pot before, % of pot, all-in flag
    const n = h.players.length;
    const info = [];
    let st = null, bets, maxBet, raises, pot = (h.ante || 0) * n;
    const stack = h.players.map(p => p.stack == null ? null : p.stack - (h.ante || 0));
    const startStreet = s => {
      if (bets) pot += bets.reduce((a, b) => a + b, 0);
      st = s; bets = Array(n).fill(0); maxBet = 0; raises = 0;
      if (s === 'pre'){
        h.players.forEach((p, i) => {
          const b = p.pos === 'SB' ? h.sb : p.pos === 'BB' ? h.bb : 0;
          if (b){ bets[i] = b; if (stack[i] != null) stack[i] -= b; }
        });
        maxBet = h.bb; raises = 1;
      }
    };
    startStreet('pre');
    h.actions.forEach(a => {
      while (a.st !== st) startStreet(STREETS[STREETS.indexOf(st) + 1]);
      const potBefore = pot + bets.reduce((x, y) => x + y, 0);
      const add = ['call', 'bet', 'raise'].includes(a.a) ? Math.max(0, (a.to || 0) - bets[a.p]) : 0;
      let verb = a.a;
      if (a.a === 'raise' || (a.a === 'bet' && st === 'pre')){
        raises++;
        if (st === 'pre') verb = raises === 2 ? (h.actions.some(x => x.st === 'pre' && x.a === 'call' && x !== a && h.actions.indexOf(x) < h.actions.indexOf(a)) ? 'iso' : 'open') : `${raises}-bet`;
        else verb = raises === 2 ? 'raise' : `${raises}-bet`;
      } else if (a.a === 'bet'){ raises = 1; }
      else if (a.a === 'call' && st === 'pre' && raises === 1) verb = 'limp';
      if (stack[a.p] != null) stack[a.p] -= add;
      const allin = stack[a.p] != null && stack[a.p] <= 0 && add > 0;
      const pct = a.a === 'bet' && st !== 'pre' && potBefore > 0 ? Math.round(add / potBefore * 100) : null;
      if (a.to > maxBet) maxBet = a.to;
      bets[a.p] = Math.max(bets[a.p], a.to || 0);
      info.push({st, verb, add, to:a.to, potBefore, pct, allin});
    });
    if (bets) pot += bets.reduce((a, b) => a + b, 0);
    return {info, finalPot:pot};
  }

  function potAtStart(h){
    // pot at the start of each street (what Natural8 shows in its column headers)
    const n = h.players.length, out = {pre:(h.ante || 0) * n + (h.sb || 0) + (h.bb || 0)};
    let pot = (h.ante || 0) * n, bets = Array(n).fill(0);
    h.players.forEach((p, i) => { bets[i] = p.pos === 'SB' ? h.sb : p.pos === 'BB' ? h.bb : 0; });
    let st = 'pre';
    const close = () => { pot += bets.reduce((a, b) => a + b, 0); bets = Array(n).fill(0); };
    h.actions.forEach(a => {
      while (a.st !== st){ close(); st = STREETS[STREETS.indexOf(st) + 1]; out[st] = pot; }
      if (a.to != null && a.a !== 'fold' && a.a !== 'check') bets[a.p] = Math.max(bets[a.p], a.to);
    });
    close();
    STREETS.forEach(s => { if (out[s] == null && h.board.length >= BOARD_AT[s] && BOARD_AT[s]) out[s] = pot; });
    out.end = pot;
    return out;
  }

  function validate(h, potsShown){
    const w = [...(h.warnings || [])];
    if (!h.players.some(p => p.hero)) w.push('Je n’ai pas trouvé ton pseudo parmi les joueurs.');
    const all = [...h.board, ...h.players.flatMap(p => p.cards || [])];
    if (new Set(all).size !== all.length) w.push('Une carte apparaît deux fois.');
    const pots = potAtStart(h);
    (potsShown || []).forEach(x => {
      const s = x.street, v = num(x.amount);
      if (pots[s] != null && v != null && Math.abs(pots[s] - v) > Math.max(2, v * 0.002))
        w.push(`Pot ${ST_LABEL[s] || s} : ${fmt(v)} affiché, ${fmt(pots[s])} recalculé — vérifie les montants.`);
    });
    const won = h.winners.reduce((a, x) => a + (x.amt || 0), 0);
    if (won && Math.abs(won - pots.end) > Math.max(2, pots.end * 0.002)) w.push(`Gains (${fmt(won)}) ≠ pot recalculé (${fmt(pots.end)}).`);
    h.warnings = w;
    return h;
  }

  /* ── import: result of the screenshot reading (see app.py) ── */
  function fromShot(j, nick){
    const clean = s => String(s || '').replace(/(\.\.|…)$/, '').trim();
    let players = (j.players || []).map(p => ({name:String(p.name || '?').trim(), pos:normPos(p.position), shown:num(p.stack_shown),
      hero:!!p.is_hero, cards:normCards(p.cards), showed:false}));
    if (nick){
      const nk = nick.toLowerCase();
      players.forEach(p => { const b = clean(p.name).toLowerCase(); if (b && (nk === b || nk.startsWith(b))){ p.hero = true; p.name = nick; } });
    }
    if (players.filter(p => p.hero).length > 1) players.forEach((p, i) => { if (i !== players.findIndex(x => x.hero)) p.hero = false; });
    players.sort((a, b) => posRank(a.pos) - posRank(b.pos));
    const find = name => {
      const b = clean(name).toLowerCase();
      let i = players.findIndex(p => p.name.toLowerCase() === String(name || '').trim().toLowerCase());
      if (i < 0) i = players.findIndex(p => clean(p.name).toLowerCase() === b);
      if (i < 0 && b) i = players.findIndex(p => p.name.toLowerCase().startsWith(b) || b.startsWith(clean(p.name).toLowerCase()));
      if (i < 0 && nick && /^(hero|moi|me)$/i.test(b)) i = players.findIndex(p => p.hero);
      return i;
    };
    const h = {v:1, src:'screenshot', site:j.site || 'Natural8', event:j.event || '', id:j.hand_id || '', date:'',
      sb:num(j.small_blind) || 0, bb:num(j.big_blind) || 0,
      ante:num(j.ante_per_player) || (num(j.ante_total) && players.length ? num(j.ante_total) / players.length : 0),
      players, board:normCards(j.board).slice(0, 5), actions:[], winners:[], warnings:[...(j.warnings || [])]};
    const SMAP = {preflop:'pre', pre:'pre', flop:'flop', turn:'turn', river:'river'};
    const bets = {};
    let st = 'pre';
    const contrib = i => (bets[st] || {})[i] || 0;
    const setC = (i, v) => { (bets[st] = bets[st] || {})[i] = v; };
    players.forEach((p, i) => { if (p.pos === 'SB') setC(i, h.sb); if (p.pos === 'BB') setC(i, h.bb); });
    (j.actions || []).forEach(x => {
      const p = find(x.player);
      if (p < 0){ h.warnings.push(`Action ignorée : joueur « ${x.player} » inconnu.`); return; }
      st = SMAP[String(x.street || '').toLowerCase()] || st;
      let a = String(x.action || '').toLowerCase();
      const shown = num(x.amount_shown), total = num(x.street_total_after);
      const maxBet = Math.max(0, ...Object.values(bets[st] || {}));
      let to = null;
      if (a === 'fold' || a === 'check'){ h.actions.push({st, p, a}); return; }
      if (a === 'allin') a = (total ?? 0) > maxBet || (total == null && (shown || 0) + contrib(p) > maxBet) ? (maxBet > 0 ? 'raise' : 'bet') : 'call';
      if (a === 'call') to = total ?? (shown != null ? contrib(p) + shown : maxBet);
      else if (a === 'raise') to = total ?? shown;
      else if (a === 'bet') to = total ?? (contrib(p) + (shown || 0));
      if (to == null){ h.warnings.push(`Montant manquant pour ${players[p].name}.`); return; }
      setC(p, to);
      h.actions.push({st, p, a, to});
    });
    (j.showdown || []).forEach(s => { const p = find(s.player); if (p >= 0){ const c = normCards(s.cards); if (c.length) players[p].cards = c; if (!players[p].hero) players[p].showed = true; } });
    players.forEach(p => { if (!p.hero && p.cards.length) p.showed = true; });
    (j.winners || []).forEach(x => { const p = find(x.player); if (p >= 0) h.winners.push({p, amt:num(x.amount) || 0}); });
    // stacks on the screenshot are what is left at the end, before the pot is pushed
    players.forEach((p, i) => {
      const put = (h.ante || 0) + STREETS.reduce((s, k) => s + ((bets[k] || {})[i] || 0), 0);
      p.stack = p.shown == null ? null : p.shown + put;
      delete p.shown;
    });
    return validate(h, (j.pots_shown || []).map(x => ({street:SMAP[String(x.street).toLowerCase()] || x.street, amount:x.amount})));
  }

  /* ── import: text hand history (GGPoker / Natural8 PokerCraft, PokerStars & co) ── */
  function fromText(text, nick){
    const lines = String(text || '').replace(/\r/g, '').split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) throw new Error('Historique vide.');
    const N = s => num(String(s).replace(/,/g, ''));
    const h = {v:1, src:'text', site:'', event:'', id:'', date:'', sb:0, bb:0, ante:0, players:[], board:[], actions:[], winners:[], warnings:[]};
    const head = lines[0];
    let m;
    if ((m = head.match(/^(.*?)\s*Hand\s*#\s*([A-Z]*\d+)/i))){ h.id = m[2]; h.site = /pokerstars/i.test(m[1]) ? 'PokerStars' : /poker hand/i.test(head) ? 'GGPoker / Natural8' : m[1].trim(); }
    if ((m = head.match(/Tournament\s*#?\d*,?\s*(.*?)\s*Hold'?em/i)) && m[1]) h.event = m[1].replace(/^[,\s]+|[,\s-]+$/g, '');
    if ((m = head.match(/\(\s*\$?([\d.,]+)\s*\/\s*\$?([\d.,]+)\s*(?:\(\s*([\d.,]+)\s*\))?/))){ h.sb = N(m[1]); h.bb = N(m[2]); if (m[3]) h.ante = N(m[3]); }
    if ((m = head.match(/(\d{4})[\/-](\d{2})[\/-](\d{2})/))) h.date = `${m[1]}-${m[2]}-${m[3]}`;
    let button = null;
    const seats = [];
    const byName = {};
    let st = null;
    const bets = {pre:{}, flop:{}, turn:{}, river:{}};
    let heroName = null;
    for (const l of lines.slice(1)){
      if ((m = l.match(/Seat #(\d+) is the button/i))){ button = +m[1]; continue; }
      if ((m = l.match(/^Seat (\d+): (.+?) \(\s*\$?([\d.,]+)(?: in chips)?/i)) && st === null){ seats.push({seat:+m[1], name:m[2].trim(), stack:N(m[3])}); continue; }
      if (/^\*\*\* HOLE CARDS/i.test(l)){ st = 'pre'; continue; }
      if ((m = l.match(/^\*\*\* (FLOP|TURN|RIVER|FIRST FLOP|FIRST TURN|FIRST RIVER) \*\*\*\s*(.*)$/i))){
        st = m[1].toLowerCase().replace('first ', '');
        const groups = [...m[2].matchAll(/\[([^\]]+)\]/g)].map(g => normCards(g[1]));
        h.board = groups.flat().slice(0, 5);
        continue;
      }
      if (/^\*\*\* (SHOW ?DOWN|SUMMARY)/i.test(l)){ if (/SUMMARY/i.test(l)) break; continue; }
      if ((m = l.match(/^Dealt to (.+?) \[([^\]]+)\]/i))){ heroName = m[1].trim(); byName[heroName + '#cards'] = normCards(m[2]); continue; }
      if ((m = l.match(/^(.+?): posts (?:the )?ante \$?([\d.,]+)/i))){ h.ante = Math.max(h.ante, N(m[2])); continue; }
      if ((m = l.match(/^(.+?): posts small blind \$?([\d.,]+)/i))){ h.sb = h.sb || N(m[2]); byName[m[1].trim() + '#pos'] = 'SB'; continue; }
      if ((m = l.match(/^(.+?): posts big blind \$?([\d.,]+)/i))){ h.bb = h.bb || N(m[2]); byName[m[1].trim() + '#pos'] = 'BB'; continue; }
      if ((m = l.match(/^Uncalled bet \(\$?([\d.,]+)\) returned to (.+)$/i))){ byName[m[2].trim() + '#ret'] = N(m[1]); continue; }
      if ((m = l.match(/^(.+?): shows \[([^\]]+)\]/i))){ byName[m[1].trim() + '#show'] = normCards(m[2]); continue; }
      if ((m = l.match(/^(.+?) collected \$?([\d.,]+)/i))){ const k = m[1].trim() + '#won'; byName[k] = (byName[k] || 0) + N(m[2]); continue; }
      if (st && (m = l.match(/^(.+?): (folds|checks|calls \$?([\d.,]+)|bets \$?([\d.,]+)|raises \$?([\d.,]+) to \$?([\d.,]+))/i))){
        const name = m[1].trim(), verb = m[2].split(' ')[0].toLowerCase();
        const a = {folds:'fold', checks:'check', calls:'call', bets:'bet', raises:'raise'}[verb];
        const prev = bets[st][name] || 0;
        const to = a === 'call' ? prev + N(m[3]) : a === 'bet' ? prev + N(m[4]) : a === 'raise' ? N(m[6]) : null;
        if (to != null) bets[st][name] = to;
        h.actions.push({st, name, a, to});
      }
    }
    if (!seats.length) throw new Error('Format non reconnu : aucune ligne « Seat 1: … » trouvée.');
    // seat order clockwise starting after the button
    seats.sort((a, b) => a.seat - b.seat);
    let bi = seats.findIndex(s => s.seat === button);
    if (bi < 0){ const sbI = seats.findIndex(s => byName[s.name + '#pos'] === 'SB'); bi = sbI > 0 ? sbI - 1 : seats.length - 1; }
    const order = [...seats.slice(bi + 1), ...seats.slice(0, bi + 1)];
    const pos = positionsFromButton(order.length);
    const nk = (nick || '').toLowerCase();
    h.players = order.map((s, i) => ({name:s.name, pos:byName[s.name + '#pos'] || pos[i], stack:s.stack,
      hero:s.name === heroName || (!!nk && s.name.toLowerCase() === nk), cards:byName[s.name + '#cards'] || byName[s.name + '#show'] || [], showed:!!byName[s.name + '#show'] && s.name !== heroName}));
    h.players.forEach(p => { if (p.hero && nick && /^hero$/i.test(p.name)) p.name = nick; });
    const idx = name => order.findIndex(s => s.name === name);
    // uncalled bet returned: lower that player's last total
    order.forEach(s => {
      const ret = byName[s.name + '#ret'];
      if (!ret) return;
      for (let k = h.actions.length - 1; k >= 0; k--){ const a = h.actions[k]; if (a.name === s.name && a.to != null){ a.to -= ret; break; } }
    });
    h.actions = h.actions.map(a => ({st:a.st, p:idx(a.name), a:a.a, ...(a.to != null ? {to:a.to} : {})})).filter(a => a.p >= 0);
    order.forEach((s, i) => { const w = byName[s.name + '#won']; if (w) h.winners.push({p:i, amt:w}); });
    return validate(h, []);
  }

  /* ── replay steps & state ── */
  function steps(h){
    const out = [{t:'deal', st:'pre'}];
    let st = 'pre';
    h.actions.forEach((a, i) => {
      while (a.st !== st){ st = STREETS[STREETS.indexOf(st) + 1]; out.push({t:'street', st}); }
      out.push({t:'act', i});
    });
    const last = h.board.length >= 5 ? 'river' : h.board.length >= 4 ? 'turn' : h.board.length >= 3 ? 'flop' : 'pre';
    while (STREETS.indexOf(st) < STREETS.indexOf(last)){ st = STREETS[STREETS.indexOf(st) + 1]; out.push({t:'street', st}); }
    if (h.players.some(p => p.showed)) out.push({t:'show'});
    if (h.winners.length) out.push({t:'win'});
    return out;
  }

  function stateAt(h, S, k){
    const n = h.players.length;
    const s = {st:'pre', board:[], pot:0, bets:Array(n).fill(0), stack:h.players.map(p => p.stack), folded:Array(n).fill(false),
      label:Array(n).fill(''), show:false, win:null, last:null};
    const take = (i, x) => { if (s.stack[i] != null) s.stack[i] -= x; };
    h.players.forEach((p, i) => {
      if (h.ante){ s.pot += h.ante; take(i, h.ante); }
      const b = p.pos === 'SB' ? h.sb : p.pos === 'BB' ? h.bb : 0;
      if (b){ s.bets[i] = b; take(i, b); }
    });
    const A = analyze(h).info;
    for (let j = 1; j <= k && j < S.length; j++){
      const x = S[j];
      if (x.t === 'street'){
        s.pot += s.bets.reduce((a, b) => a + b, 0); s.bets = Array(n).fill(0); s.label = Array(n).fill('');
        s.st = x.st; s.board = h.board.slice(0, BOARD_AT[x.st]); s.last = null;
      } else if (x.t === 'act'){
        const a = h.actions[x.i], inf = A[x.i];
        if (a.a === 'fold') s.folded[a.p] = true;
        else if (a.a !== 'check'){ const add = Math.max(0, a.to - s.bets[a.p]); take(a.p, add); s.bets[a.p] = a.to; }
        s.label[a.p] = shortLabel(h, a, inf);
        s.last = x.i;
      } else if (x.t === 'show'){
        s.show = true; s.last = null;
      } else if (x.t === 'win'){
        s.pot += s.bets.reduce((a, b) => a + b, 0); s.bets = Array(n).fill(0);
        s.win = h.winners; s.label = Array(n).fill(''); s.show = true;
        h.winners.forEach(w => { s.label[w.p] = 'Gagne ' + amt(h, w.amt); });
      }
    }
    s.next = S[k + 1] && S[k + 1].t === 'act' ? h.actions[S[k + 1].i].p : null;
    return s;
  }

  /* ── wording ── */
  let unit = (() => { try { return Settings.get().hhUnit || 'bb'; } catch { return 'bb'; } })();
  const setUnit = u => { unit = u; try { Settings.set({hhUnit:u}); } catch {} };
  function amt(h, x, u){
    u = u || unit;
    if (x == null) return '—';
    if (u === 'bb' && h.bb) return `${fmt1(x / h.bb)} bb`;
    return fmt(x);
  }
  const VERB = {fold:'fold', check:'check', call:'call', bet:'bet', raise:'raise', limp:'limp', open:'open', iso:'iso-raise'};
  function shortLabel(h, a, inf){
    const v = VERB[inf.verb] || inf.verb;
    if (a.a === 'fold' || a.a === 'check') return cap(v);
    const shown = a.a === 'call' ? inf.add : a.to;
    return `${cap(v)} ${amt(h, shown)}${inf.allin ? ' · all-in' : ''}`;
  }
  function longLabel(h, i, inf, u){
    const a = h.actions[i];
    const v = VERB[inf.verb] || inf.verb;
    if (a.a === 'fold' || a.a === 'check') return v;
    if (a.a === 'call') return `call${inf.allin ? ' all-in' : ''}`;
    return `${v} ${amt(h, a.to, u)}${inf.pct != null ? ` (${inf.pct} %)` : ''}${inf.allin ? ' all-in' : ''}`;
  }
  const heroIdx = h => h.players.findIndex(p => p.hero);
  const effStack = h => {
    const hi = heroIdx(h); if (hi < 0 || h.players[hi].stack == null) return null;
    const opp = h.players.filter((p, i) => i !== hi && h.actions.some(a => a.p === i && a.a !== 'fold') && p.stack != null).map(p => p.stack);
    return opp.length ? Math.min(h.players[hi].stack, Math.max(...opp)) : h.players[hi].stack;
  };
  /* the opponent who went furthest with the hero */
  function mainVillain(h){
    const hi = heroIdx(h);
    const alive = h.players.map((p, i) => i).filter(i => i !== hi && !h.actions.some(a => a.p === i && a.a === 'fold') && h.actions.some(a => a.p === i));
    if (alive.length) return alive[0];
    const lastFolder = [...h.actions].reverse().find(a => a.p !== hi && a.a === 'fold');
    return lastFolder ? lastFolder.p : -1;
  }

  /* Opponents are never named in summaries and messages: "Vilain", plus the
     position when more than one opponent is in the hand ("Vilain BTN"). */
  function namer(h, upTo = Infinity, me = 'Moi'){
    const hi = heroIdx(h);
    const opp = [...new Set(h.actions.filter((a, i) => i < upTo && a.p !== hi && a.a !== 'fold').map(a => a.p))];
    const multi = opp.length > 1;
    const name = p => p === hi ? me : !multi && opp.includes(p) ? 'Vilain' : `Vilain ${h.players[p].pos || ''}`.trim();
    return {name, opp, multi};
  }

  /* Fill the note's own fields so lists, search and the share text work */
  function toNote(h, n){
    const hi = heroIdx(h), vi = mainVillain(h);
    n.hh = h;
    n.hero = [...(hi >= 0 ? h.players[hi].cards : []), null, null].slice(0, 2);
    n.vill = [...(vi >= 0 && h.players[vi].showed ? h.players[vi].cards : []), null, null].slice(0, 2);
    n.board = [...h.board, null, null, null, null, null].slice(0, 5);
    n.heroPos = hi >= 0 ? h.players[hi].pos : '';
    n.villPos = vi >= 0 ? h.players[vi].pos : '';
    const eff = effStack(h);
    n.stack = eff != null && h.bb ? String(Math.round(eff / h.bb * 10) / 10) : '';
    if (!n.villain && vi >= 0) n.villain = h.players[vi].name;
    if (!n.title) n.title = [h.event, h.site].filter(Boolean).join(' · ');
    if (h.date) n.date = h.date;
    const A = analyze(h).info;
    n.act = {pre:'', flop:'', turn:'', river:''};
    STREETS.forEach(st => { n.act[st] = streetLine(h, A, st, {u:'bb'}).replace(/\*/g, ''); });
    return n;
  }

  /* one street as "Moi open 2 bb · Vilain 3-bet 5.1 bb · 5 folds · Moi call" */
  function streetLine(h, A, st, {u, upTo = Infinity, me = 'Moi'} = {}){
    const hi = heroIdx(h);
    const N = namer(h, upTo, me), who = N.name;
    const parts = [];
    let folds = 0;
    const flush = () => { if (folds){ parts.push(folds === 1 ? '1 fold' : `${folds} folds`); folds = 0; } };
    h.actions.forEach((a, i) => {
      if (a.st !== st || i >= upTo) return;
      if (a.a === 'fold' && a.p !== hi && !N.opp.includes(a.p)){ folds++; return; }
      flush();
      const txt = `${who(a.p)} ${longLabel(h, i, A[i], u)}`;
      parts.push(a.p === hi ? `*${txt}*` : txt);
    });
    flush();
    return parts.join(' · ');
  }

  const eCard = c => c ? (c[0] === 'T' ? '10' : c[0]) + EMOJI_SUIT[c[1]] : '';
  const eCards = a => (a || []).filter(Boolean).map(eCard).join(' ');

  /* Message for WhatsApp & co: short lines, one per street */
  function shareText(n, {u = unit, result = true, quiz = false, note = true} = {}){
    const out = [];
    const tags = n.tags && n.tags.length ? n.tags.map(t => '#' + t.replace(/\s+/g, '')).join(' ') : '';
    if (n.type === 'read'){
      out.push(`👤 *${n.villain || 'Joueur'}*${n.tags && n.tags.length ? ' — ' + n.tags.join(', ') : ''}`);
      if (n.text && n.text.trim()) out.push(n.text.trim());
      if (n.hero && n.hero.some(Boolean) || n.board && n.board.some(Boolean)) out.push('', ...liveLines(n));
      return out.join('\n');
    }
    const h = n.hh;
    if (!h){
      const head = [n.heroPos && n.villPos ? `${n.heroPos} vs ${n.villPos}` : n.heroPos, n.stack ? `${n.stack} bb eff.` : ''].filter(Boolean).join(' · ');
      out.push(`🃏 *${(n.title || '').trim() || 'Spot'}*${head && (n.title || '').trim() ? '\n' + head : head ? ' — ' + head : ''}`);
      out.push(...liveLines(n));
      if (note && n.text && n.text.trim()) out.push('', '💭 ' + n.text.trim());
      if (tags) out.push(tags);
      return out.join('\n');
    }
    const A = analyze(h).info;
    const hi = heroIdx(h);
    const pots = potAtStart(h);
    let upTo = Infinity;
    if (quiz && hi >= 0){ const lastHero = h.actions.map((a, i) => a.p === hi ? i : -1).filter(i => i >= 0).pop(); if (lastHero != null) upTo = lastHero; }
    const blinds = `${short(h.sb)}/${short(h.bb)}${h.ante ? ` ante ${short(h.ante)}` : ''}`;
    out.push(`♠️ *${h.event || 'Main'}*${h.site ? ` (${h.site})` : ''}`);
    out.push(`${blinds} · ${h.players.length} joueurs`);
    out.push('');
    if (hi >= 0){ const p = h.players[hi]; out.push(`🙋 Moi ${p.pos} · ${amt(h, p.stack, u)} · *${eCards(p.cards) || '?'}*`); }
    const N = namer(h, upTo);
    const vs = N.opp.length ? N.opp : [mainVillain(h)].filter(i => i >= 0);
    vs.forEach(i => { const p = h.players[i]; out.push(`🆚 Vilain ${p.pos} · ${amt(h, p.stack, u)}`); });
    out.push('');
    const lastSt = upTo < Infinity ? h.actions[upTo].st : null;
    for (const st of STREETS){
      const has = h.actions.some((a, i) => a.st === st && i < upTo);
      const dealt = st === 'pre' || h.board.length >= BOARD_AT[st];
      if (!dealt) break;
      if (lastSt && STREETS.indexOf(st) > STREETS.indexOf(lastSt)) break;
      const cards = st === 'pre' ? '' : ' ' + eCards(st === 'flop' ? h.board.slice(0, 3) : [h.board[BOARD_AT[st] - 1]]);
      const pot = st === 'pre' ? '' : ` (pot ${amt(h, pots[st], u)})`;
      const line = streetLine(h, A, st, {u, upTo});
      out.push(`*${ST_LABEL[st]}*${pot}${cards}${line ? ' : ' + line : has ? '' : ''}`);
    }
    if (quiz && upTo < Infinity){
      const st = h.actions[upTo].st;
      const facing = h.actions.slice(0, upTo).filter(a => a.st === st && ['bet', 'raise'].includes(a.a)).pop();
      out.push('', facing ? `❓ À moi : call, fold ou raise ?` : `❓ À moi : check ou bet ? Quelle taille ?`);
    } else if (result){
      const lines = [];
      const winBy = {};
      h.winners.forEach(w => { winBy[w.p] = (winBy[w.p] || 0) + w.amt; });
      h.players.forEach((p, i) => {
        const shows = p.showed && p.cards.length ? ` montre ${eCards(p.cards)}` : '';
        if (i === hi && winBy[i] != null) lines.push(`✅ Je gagne ${amt(h, winBy[i], u)}`);
        else if (winBy[i] != null) lines.push(`🏁 ${N.name(i)}${shows}${shows ? ' et' : ''} gagne ${amt(h, winBy[i], u)}`);
        else if (shows) lines.push(`🏁 ${N.name(i)}${shows}`);
      });
      if (lines.length) out.push('', ...lines);
    }
    if (note && n.text && n.text.trim()) out.push('', '💭 ' + n.text.trim());
    if (tags) out.push(tags);
    return out.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  function liveLines(n){
    const out = [];
    if (n.hero && n.hero.some(Boolean)) out.push(`🙋 Moi : *${eCards(n.hero)}*${n.vill && n.vill.some(Boolean) ? `  🆚 ${eCards(n.vill)}` : ''}`);
    const act = n.act || {};
    const rows = [['pre', 'Préflop', []], ['flop', 'Flop', n.board.slice(0, 3)], ['turn', 'Turn', [n.board[3]]], ['river', 'River', [n.board[4]]]];
    rows.forEach(([k, l, cs]) => {
      const c = eCards(cs), t = (act[k] || '').trim();
      if (c || t) out.push(`*${l}*${c ? ' ' + c : ''}${t ? ' : ' + t : ''}`);
    });
    return out;
  }
  const short = x => { if (x == null) return '?'; if (x >= 1e6) return fmt1(x / 1e6) + 'M'; if (x >= 1000) return fmt1(x / 1000) + 'k'; return fmt1(x); };

  /* ═════════ Replayer (sheet) ═════════ */
  function replay(n){
    const h = n.hh;
    if (!h) return;
    const S = steps(h);
    const A = analyze(h).info;
    let k = 0, timer = null;
    const hi = heroIdx(h);
    const np = h.players.length;
    // seats around an ellipse, hero at the bottom
    const rot = hi >= 0 ? hi : 0;
    const geo = h.players.map((p, i) => {
      const t = Math.PI / 2 + ((i - rot + np) % np) * (2 * Math.PI / np);
      return {x:50 + 41 * Math.cos(t), y:50 + 40 * Math.sin(t), bx:50 + 24 * Math.cos(t), by:50 + 22 * Math.sin(t)};
    });
    const card = (c, size = '') => cardHTML(c, size);
    const back = size => `<span class="pc back ${size}"></span>`;

    function seatHTML(s, i){
      const p = h.players[i], g = geo[i];
      const isHero = i === hi;
      const reveal = isHero || (s.show && p.showed);
      const cards = s.folded[i] ? '' : `<div class="rp-cards">${(p.cards.length === 2 || isHero) && reveal ? p.cards.map(c => card(c, 'sm')).join('') : back('sm') + back('sm')}</div>`;
      const win = s.win && s.win.some(w => w.p === i);
      return `<div class="rp-seat ${isHero ? 'hero' : ''} ${s.folded[i] ? 'folded' : ''} ${s.next === i ? 'next' : ''} ${win ? 'win' : ''} ${s.last != null && h.actions[s.last].p === i ? 'acting' : ''}" style="left:${g.x}%;top:${g.y}%">
        ${cards}
        <div class="rp-box"><div class="rp-name">${esc(isHero ? 'Moi' : p.name)}</div>
          <div class="rp-stack">${s.stack[i] == null ? '—' : amt(h, Math.max(0, s.stack[i]))}</div>
          <span class="rp-pos">${esc(p.pos || '')}</span></div>
        ${s.label[i] ? `<div class="rp-act">${esc(s.label[i])}</div>` : ''}
      </div>
      ${s.bets[i] ? `<div class="rp-bet" style="left:${g.bx}%;top:${g.by}%"><i></i>${amt(h, s.bets[i])}</div>` : ''}`;
    }

    function nowText(s){
      const x = S[k];
      if (x.t === 'deal') return `Blindes ${amt(h, h.sb)} / ${amt(h, h.bb)}${h.ante ? `, ante ${amt(h, h.ante)}` : ''} — cartes distribuées`;
      if (x.t === 'street') return `${ST_LABEL[x.st]} — pot ${amt(h, s.pot)}`;
      if (x.t === 'act'){ const a = h.actions[x.i]; return `${a.p === hi ? 'Moi' : esc(h.players[a.p].name)} : ${longLabel(h, x.i, A[x.i])}`; }
      if (x.t === 'show') return 'Abattage';
      if (x.t === 'win') return h.winners.map(w => `${w.p === hi ? 'Je gagne' : esc(h.players[w.p].name) + ' gagne'} ${amt(h, w.amt)}`).join(' · ');
      return '';
    }

    function logHTML(){
      let html = '', st = null;
      S.forEach((x, j) => {
        if (x.t === 'deal'){ html += `<div class="rp-lst"><b>Préflop</b></div>`; st = 'pre'; return; }
        if (x.t === 'street'){ st = x.st; const cs = h.board.slice(st === 'flop' ? 0 : BOARD_AT[st] - 1, BOARD_AT[st]);
          html += `<button class="rp-lst ${j <= k ? 'done' : ''}" data-step="${j}"><b>${ST_LABEL[st]}</b><span class="pcs">${cs.map(c => card(c, 'xs')).join('')}</span></button>`; return; }
        if (x.t === 'act'){ const a = h.actions[x.i];
          html += `<button class="rp-li ${a.p === hi ? 'me' : ''} ${j === k ? 'on' : ''} ${j > k ? 'todo' : ''} ${a.a === 'fold' ? 'fold' : ''}" data-step="${j}"><span>${a.p === hi ? 'Moi' : esc(h.players[a.p].name)}</span><em>${esc(longLabel(h, x.i, A[x.i]))}</em></button>`; return; }
        if (x.t === 'show') html += `<button class="rp-li ${j === k ? 'on' : ''} ${j > k ? 'todo' : ''}" data-step="${j}"><span>Abattage</span><em>${h.players.filter(p => p.showed).map(p => `${esc(p.name)} ${p.cards.map(c => card(c, 'xs')).join('')}`).join(' ')}</em></button>`;
        if (x.t === 'win') html += `<button class="rp-li win ${j === k ? 'on' : ''} ${j > k ? 'todo' : ''}" data-step="${j}"><span>${h.winners.map(w => w.p === hi ? 'Moi' : esc(h.players[w.p].name)).join(', ')}</span><em>gagne ${h.winners.map(w => amt(h, w.amt)).join(' + ')}</em></button>`;
      });
      return html;
    }

    let root = null;
    function draw(){
      if (!root) return;
      const s = stateAt(h, S, k);
      $('.rp-felt', root).innerHTML = `
        <div class="rp-center"><div class="rp-board">${[0, 1, 2, 3, 4].map(i => s.board[i] ? card(s.board[i]) : '<span class="pc slotb"></span>').join('')}</div>
        <div class="rp-pot">Pot ${amt(h, s.pot + (S[k].t === 'win' ? 0 : s.bets.reduce((a, b) => a + b, 0)))}</div></div>
        ${h.players.map((p, i) => seatHTML(s, i)).join('')}`;
      $('.rp-now', root).innerHTML = nowText(s);
      $('.rp-step', root).textContent = `${k + 1} / ${S.length}`;
      $('.rp-log', root).innerHTML = logHTML();
      $('[data-rp="prev"]', root).disabled = $('[data-rp="first"]', root).disabled = k === 0;
      $('[data-rp="next"]', root).disabled = $('[data-rp="last"]', root).disabled = k === S.length - 1;
      $('[data-rp="play"]', root).innerHTML = timer ? '❚❚' : '▶';
      $$('[data-u]', root).forEach(b => b.classList.toggle('on', b.dataset.u === unit));
      const on = $('.rp-log .on', root);
      if (on){ const L = $('.rp-log', root); const t = on.offsetTop - L.offsetTop - L.clientHeight / 2 + on.clientHeight / 2; L.scrollTo({top:Math.max(0, t), behavior:'smooth'}); }
    }
    const go = j => { k = Math.max(0, Math.min(S.length - 1, j)); draw(); };
    const stop = () => { clearInterval(timer); timer = null; };
    const play = () => {
      if (timer){ stop(); draw(); return; }
      if (k >= S.length - 1) k = 0;
      timer = setInterval(() => { if (k >= S.length - 1){ stop(); draw(); return; } go(k + 1); }, 1150);
      draw();
    };
    const onKey = e => {
      if (!root || _sheetStack[_sheetStack.length - 1] !== root.closest('.sheet-backdrop')) return;
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight'){ e.preventDefault(); stop(); go(k + 1); }
      else if (e.key === 'ArrowLeft'){ e.preventDefault(); stop(); go(k - 1); }
      else if (e.key === ' '){ e.preventDefault(); play(); }
    };
    const blinds = `${short(h.sb)}/${short(h.bb)}${h.ante ? ` (${short(h.ante)})` : ''}`;
    openSheet({
      title: esc(h.event || n.title || 'Main'),
      sub: esc([h.site, blinds, h.id ? '#' + h.id : ''].filter(Boolean).join(' · ')),
      wide: true,
      body: `<div class="rp">
        <div class="rp-felt"></div>
        <div class="rp-now"></div>
        <div class="rp-ctrl">
          <button class="btn btn-sm" data-rp="first" aria-label="Début">⏮</button>
          <button class="btn btn-sm" data-rp="prev" aria-label="Précédent">◀</button>
          <button class="btn btn-sm btn-primary rp-play" data-rp="play" aria-label="Lecture">▶</button>
          <button class="btn btn-sm" data-rp="next" aria-label="Suivant">▶▶</button>
          <button class="btn btn-sm" data-rp="last" aria-label="Fin">⏭</button>
          <span class="rp-step num"></span>
          <span class="grow"></span>
          <div class="seg rp-units"><button data-u="bb">bb</button><button data-u="chips">jetons</button></div>
        </div>
        ${h.warnings && h.warnings.length ? `<div class="rp-warn">⚠︎ ${h.warnings.map(esc).join('<br>⚠︎ ')}</div>` : ''}
        <div class="rp-log"></div>
      </div>`,
      foot: `<button class="btn" data-rp="share">${ICON.share} Partager</button><button class="btn btn-primary" data-close>Fermer</button>`,
      onMount(s){
        root = s;
        s.addEventListener('click', e => {
          const b = e.target.closest('[data-rp], [data-step], [data-u]');
          if (!b) return;
          if (b.dataset.step != null){ stop(); go(+b.dataset.step); return; }
          if (b.dataset.u){ setUnit(b.dataset.u); draw(); return; }
          switch (b.dataset.rp){
            case 'first': stop(); go(0); break;
            case 'prev': stop(); go(k - 1); break;
            case 'next': stop(); go(k + 1); break;
            case 'last': stop(); go(S.length - 1); break;
            case 'play': play(); break;
            case 'share': stop(); shareSheet(n); break;
          }
        });
        // swipe on the table to step
        let sx = null;
        const felt = $('.rp-felt', s);
        felt.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, {passive:true});
        felt.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40){ stop(); go(k + (dx < 0 ? 1 : -1)); } });
        document.addEventListener('keydown', onKey);
        draw();
      },
      onClose(){ stop(); document.removeEventListener('keydown', onKey); root = null; },
    });
  }

  /* ═════════ Share sheet ═════════ */
  function shareSheet(n){
    const o = {u:unit, result:true, quiz:false, note:true};
    const isHH = !!n.hh;
    openSheet({
      title: 'Partager la main',
      sub: 'Format message, prêt pour WhatsApp',
      body: `
        <div class="share-opts">
          ${isHH ? `<div class="seg" id="sh-u"><button data-v="bb">En bb</button><button data-v="chips">En jetons</button></div>
          <label class="check"><input type="checkbox" id="sh-res" checked> Montrer le résultat</label>
          <label class="check"><input type="checkbox" id="sh-quiz"> Quiz : couper avant ma dernière décision</label>` : ''}
          <label class="check"><input type="checkbox" id="sh-note" checked> Inclure ma note</label>
        </div>
        <div class="share-preview" id="sh-prev"></div>`,
      foot: `<button class="btn" id="sh-copy">${ICON.copy} Copier</button><button class="btn btn-primary" id="sh-go">${ICON.share} WhatsApp</button>`,
      onMount(s){
        const text = () => shareText(n, o);
        const render = () => {
          // preview rendered like WhatsApp (*bold*)
          $('#sh-prev', s).innerHTML = esc(text()).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
          $$('#sh-u button', s).forEach(b => b.classList.toggle('on', b.dataset.v === o.u));
          const q = $('#sh-quiz', s), r = $('#sh-res', s);
          if (q && r) r.disabled = q.checked;
        };
        s.addEventListener('click', e => { const b = e.target.closest('#sh-u button'); if (b){ o.u = b.dataset.v; render(); } });
        s.addEventListener('change', e => {
          if (e.target.id === 'sh-res') o.result = e.target.checked;
          if (e.target.id === 'sh-quiz') o.quiz = e.target.checked;
          if (e.target.id === 'sh-note') o.note = e.target.checked;
          render();
        });
        $('#sh-copy', s).onclick = async () => {
          try { await navigator.clipboard.writeText(text()); toast('Copié ✓ — colle-le dans WhatsApp'); }
          catch { toast('Copie impossible : sélectionne le texte', true); }
        };
        $('#sh-go', s).onclick = async () => {
          const t = text();
          if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)){
            try { await navigator.share({text:t}); return; } catch (e){ if (e && e.name === 'AbortError') return; }
          }
          window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
        };
        render();
      },
    });
  }

  return {fromShot, fromText, toNote, replay, shareSheet, shareText, steps, stateAt, analyze, potAtStart, normCard, unit:() => unit};
})();
