/* ═══════════════════════════════════════════════════════════
   App shell: routing (#/ranges, #/live[/id[/tab]], #/notes),
   settings (cloud sync, backup / restore), boot.
═══════════════════════════════════════════════════════════ */
'use strict';

function route(){
  const parts = (location.hash || '#/ranges').replace(/^#\/?/, '').split('/');
  if (parts[0] === 'festivals'){ location.replace('#/live' + (parts[1] ? '/' + parts.slice(1).join('/') : '')); return; }   // old links
  if (parts[0] === 'live') parts[0] = 'festivals';
  const view = ['festivals', 'notes', 'fiches'].includes(parts[0]) ? parts[0] : 'ranges';
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + view));
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === view));
  if (view === 'festivals') Fest.show(parts[1] || null, parts[2] || null);
  if (view === 'notes') Notes.show();
  if (view !== 'fiches') document.title = {festivals:'Live', notes:'Notes', ranges:'Ranges'}[view] + ' · PokerEquity';
  if (view === 'fiches') Fiches.show(parts[1] || null, parts[2] || null);
}

/* ── Settings sheet ── */
function openSettings(){
  const st = Sync.status();
  openSheet({
    title:'Réglages',
    body:`
      <div class="card-title" style="margin-bottom:6px">${ICON.cloud.replace('<svg', '<svg width="15" height="15"')} Synchronisation cloud</div>
      <p class="help" style="margin-bottom:10px">Utilise la même phrase secrète sur chaque appareil (téléphone, ordi) : tes ranges, ton live et tes notes se synchronisent automatiquement.</p>
      <div class="row"><input id="st-pass" type="password" autocomplete="off" placeholder="Phrase secrète (4 caractères min.)" value="${esc(Sync.pass())}">
        <button class="btn" id="st-eye" type="button" aria-label="Afficher">${ICON.eye}</button></div>
      <div class="row" style="margin-top:8px"><button class="btn btn-primary grow" id="st-sync">Synchroniser maintenant</button></div>
      <div class="help" id="st-status" style="margin-top:8px"></div>
      <div class="divider"></div>
      <div class="card-title" style="margin-bottom:6px">Sauvegarde / restauration</div>
      <p class="help" style="margin-bottom:10px">Copie un code contenant tes ranges, ton live (festivals, clubs) et tes notes, puis colle-le dans une autre version de l'app. Les anciens codes (ranges seules) sont acceptés.</p>
      <div class="row"><button class="btn grow" id="st-export">${ICON.copy} Copier ma sauvegarde</button><button class="btn grow" id="st-import">${ICON.paste} Restaurer…</button></div>
      <div id="st-box" hidden style="margin-top:10px"><textarea id="st-text" rows="5" class="code" placeholder="Colle ton code ici"></textarea>
        <button class="btn btn-primary btn-block" id="st-apply" style="margin-top:8px">Appliquer</button></div>
      <div class="help" id="st-bstatus" style="margin-top:8px"></div>
      <div class="divider"></div>
      <p class="help">Raccourcis (ordinateur) : ← → ou molette sur la grille pour changer de stack. Sur téléphone : glisse la grille vers la gauche / droite.</p>`,
    onMount(s){
      const status = () => {
        const x = Sync.status();
        $('#st-status', s).innerHTML = !Sync.enabled() ? 'Synchronisation désactivée.'
          : x.state === 'busy' ? 'Synchronisation…'
          : x.state === 'err' ? `<span class="neg">✗ ${esc(x.lastError)}</span>`
          : x.lastAt ? `✓ Synchronisé à ${x.lastAt.toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'})}` : 'Prête.';
      };
      status();
      const onState = () => status();
      document.addEventListener('sync-state', onState);
      $('#st-pass', s).addEventListener('change', e => { Sync.setPass(e.target.value); if (Sync.enabled()) Sync.syncAll(true); status(); });
      $('#st-eye', s).onclick = () => { const i = $('#st-pass', s); i.type = i.type === 'password' ? 'text' : 'password'; };
      $('#st-sync', s).onclick = () => { Sync.setPass($('#st-pass', s).value); Sync.syncAll(true); };
      $('#st-export', s).onclick = async () => {
        const data = JSON.stringify({app:'pkr', v:3, ranges:Ranges.store(), festivals:Fest.data(), notes:Notes.data()});
        $('#st-box', s).hidden = false; $('#st-apply', s).hidden = true;
        const ta = $('#st-text', s); ta.value = data; ta.select();
        try { await navigator.clipboard.writeText(data); $('#st-bstatus', s).textContent = '✓ Copié dans le presse-papier'; }
        catch { $('#st-bstatus', s).textContent = 'Sélectionne le texte ci-dessus et copie-le.'; }
      };
      $('#st-import', s).onclick = () => { $('#st-box', s).hidden = false; $('#st-apply', s).hidden = false; $('#st-text', s).value = ''; $('#st-text', s).focus(); $('#st-bstatus', s).textContent = ''; };
      $('#st-apply', s).onclick = () => {
        let o;
        try { o = JSON.parse($('#st-text', s).value.trim()); } catch { $('#st-bstatus', s).innerHTML = '<span class="neg">✗ Code illisible.</span>'; return; }
        if (!o || typeof o !== 'object' || Array.isArray(o)){ $('#st-bstatus', s).innerHTML = '<span class="neg">✗ Format invalide.</span>'; return; }
        let nr = 0, nf = 0, nn = 0;
        const ranges = o.app === 'pkr' ? o.ranges : o;           // old codes = plain ranges object
        if (ranges && typeof ranges === 'object'){ Ranges.storeSet(Object.assign(Ranges.store(), ranges)); nr = Object.keys(ranges).length; if (nr) Sync.markDirty('ranges'); Ranges.refresh(); }
        if (o.app === 'pkr' && o.festivals){ Fest.importData(o.festivals); nf = Object.keys(o.festivals.items || {}).length; Fest.render(); }
        if (o.app === 'pkr' && o.notes){ Notes.importData(o.notes); nn = Object.values(o.notes.items || {}).filter(n => n && !n.deleted).length; }
        $('#st-bstatus', s).textContent = `✓ Restauré : ${nr} range${nr > 1 ? 's' : ''}, ${nf} élément${nf > 1 ? 's' : ''} live, ${nn} note${nn > 1 ? 's' : ''}.`;
        $('#st-box', s).hidden = true;
        route();
      };
      s._off = () => document.removeEventListener('sync-state', onState);
    },
    onClose(){ $$('.sheet').forEach(x => x._off && x._off()); },
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // inject nav icons
  $$('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', ICON[el.dataset.icon] || ''));
  Ranges.init();
  Fest.init();
  Notes.init();
  Fiches.init();
  $$('[data-settings]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openSettings(); }));
  window.addEventListener('hashchange', route);
  route();
  Sync.refreshDot();
  if (Sync.enabled()) Sync.syncAll(false);
});
