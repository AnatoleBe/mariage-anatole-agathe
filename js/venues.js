/* Comparateur de lieux : fiches, notes à deux, tableau comparatif, réservation */

ui.venues = { mode: 'cards' };

const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
function critScore(v, i) {
  const sc = v.scores || {};
  return avg(['p1', 'p2'].map((p) => +((sc[p] || {})['c' + i] || 0)).filter(Boolean));
}
function venueScore(v) {
  return avg(REF.venueCriteria.map((_, i) => critScore(v, i)).filter(Boolean));
}
function guestCount() {
  return num(S().settings.guestTarget) || S().guests.filter((g) => g.rsvp !== 'no').length;
}
function venueCost(v) { return num(v.rent) + num(v.ppp) * guestCount(); }
const starLine = (x) => (x
  ? `<span class="stars">${'★'.repeat(Math.round(x))}<span class="off">${'★'.repeat(5 - Math.round(x))}</span></span> <b>${x.toFixed(1)}</b>`
  : '<span class="muted small">Pas encore noté</span>');

const deaccent = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const FEEL_ORDER = { love: 0, like: 1, '': 2, miss1: 3, miss2: 4 };
ui.venues.feel = ui.venues.feel || 'all';
ui.venues.dept = ui.venues.dept || '';
ui.venues.sort = ui.venues.sort || 'feel';
ui.venues.q = ui.venues.q || '';

/* Lieux de la liste fournie (Excel + recherche) qui ne sont pas encore dans l'appli.
   Un lieu supprimé à la main n'est plus jamais reproposé (trace de suppression synchronisée). */
function deletedVenueKeys() {
  const keys = new Set();
  Object.values((S()._deleted && S()._deleted.venues) || {}).forEach((t) => {
    if (!t || t.reset) return; // « Tout réinitialiser » : la liste peut être reproposée
    if (t.key) keys.add(deaccent(t.key));
    if (t.ref) keys.add(t.ref);
  });
  return keys;
}
function venueDataSplit() {
  if (typeof VENUES_DATA === 'undefined') return { missing: [], deleted: [] };
  const have = new Set();
  S().venues.forEach((v) => { have.add(deaccent(v.name)); if (v.dataKey) have.add(v.dataKey); });
  const dead = deletedVenueKeys();
  const missing = []; const deleted = [];
  VENUES_DATA.forEach((v) => {
    const k = deaccent(v.name);
    if (have.has(k)) return;
    (dead.has(k) ? deleted : missing).push(v);
  });
  return { missing, deleted };
}
function missingVenueData() { return venueDataSplit().missing; }
/* identifiant fixe par lieu : le même lieu importé sur deux appareils ne fait qu'un */
const fromData = (v) => ({ ...v, id: 'v' + simpleHash(deaccent(v.name)), dataKey: deaccent(v.name), status: v.status || 'toVisit' });
function importVenueData() {
  const todo = missingVenueData();
  if (!todo.length) return;
  Store.upsertMany('venues', todo.map(fromData), { seed: true });
  toast(`${todo.length} lieu${todo.length > 1 ? 'x' : ''} ajouté${todo.length > 1 ? 's' : ''}`);
}
function restoreDeletedVenues() {
  const { deleted } = venueDataSplit();
  if (!deleted.length) return;
  openChoice({
    title: `${deleted.length} lieu${deleted.length > 1 ? 'x' : ''} supprimé${deleted.length > 1 ? 's' : ''}`,
    hint: 'Ils ne sont plus proposés dans « Lieux à ajouter ». Touchez un lieu pour le remettre dans la liste.',
    options: deleted.sort((a, b) => a.name.localeCompare(b.name)).map((v) => [deaccent(v.name), v.name + (v.city ? ' · ' + v.city : '')]),
    onPick: (k) => {
      const v = deleted.find((x) => deaccent(x.name) === k);
      if (!v) return;
      const vk = deaccent(v.name);
      Store.forget('venues', (t) => t.ref === vk || deaccent(t.key || '') === vk);
      Store.upsert('venues', fromData(v));
      toast(`${v.name} est de retour dans la liste`);
    },
    dots: false,
  });
}

function venueCard(v, rank) {
  const sc = venueScore(v);
  const cost = venueCost(v);
  const cap = num(v.capacity);
  const tooSmall = cap && cap < guestCount();
  const meta = [
    v.city ? esc(v.city) + (v.dept ? ` (${esc(v.dept)})` : '') : '',
    v.distance ? `${num(v.distance)} km` : '',
    v.pool === 'oui' ? '🏊 piscine' : v.pool === 'non' ? '🚫 pas de piscine' : v.pool === 'incertain' ? '🏊 piscine ?' : '',
    num(v.beds) ? `🛏 ${num(v.beds)} couchages` : v.lodging === 'oui' ? '🛏 hébergement' : v.lodging === 'non' ? 'pas d\'hébergement' : v.lodging ? '🛏 ' + esc(v.lodging) : '',
    cap ? `<span class="${tooSmall ? 'late' : ''}">👥 ${cap}</span>` : v.capacityNote ? '👥 ' + esc(v.capacityNote) : '',
  ].filter(Boolean).join(' · ');
  const hasFacts = cost || v.rain;
  return `<div class="card venue feel-${v.feel || 'none'} ${v.status === 'rejected' ? 'dim' : ''}" data-a="edit-venue" data-id="${v.id}">
    ${v.photo ? `<div class="venue-ph" style="background-image:url('${esc(v.photo)}')"></div>` : ''}
    <div class="venue-top"><b class="venue-n">${rank === 0 && sc && v.status !== 'rejected' ? '🏆 ' : ''}${esc(v.name)}</b>
      <span class="venue-tags">${v.feel ? `<span class="feel f-${v.feel}">${label(REF.venueFeel, v.feel)}</span>` : v.source === 'recherche' ? '<span class="feel f-new">🔎 Trouvé par la recherche</span>' : ''}${v.status && v.status !== 'toVisit' ? `<span class="st vn-${v.status}">${label(REF.venueStatus, v.status)}</span>` : ''}</span></div>
    <small class="muted venue-meta">${meta}</small>
    ${hasFacts ? `<div class="facts">
      <div><small>Coût estimé</small><b>${cost ? money(cost) : '—'}</b></div>
      <div><small>Location</small><b>${v.rent ? money(v.rent) : '—'}</b></div>
      <div><small>Prix / pers.</small><b>${v.ppp ? money(v.ppp) : '—'}</b></div>
      <div><small>Plan B</small><b>${esc(v.rain || '—')}</b></div></div>` : ''}
    ${v.notes ? `<p class="venue-note">${esc(v.notes)}</p>` : ''}
    ${v.pros || v.cons ? `<div class="proscons">${v.pros ? `<p class="pro">＋ ${esc(v.pros)}</p>` : ''}${v.cons ? `<p class="con">－ ${esc(v.cons)}</p>` : ''}</div>` : ''}
    <div class="split venue-f"><span class="venue-stars">${starLine(sc)}</span>
      <span class="row-btns">
        ${v.website ? `<a class="icbtn" href="${esc(v.website)}" target="_blank" rel="noopener" data-stop title="Site internet">🌐</a>` : ''}
        ${v.phone ? `<a class="icbtn" href="tel:${esc(v.phone)}" data-stop>${icon('phone')}</a>` : ''}
        ${v.address || v.city ? `<a class="icbtn" href="${mapLink(v.address || v.name + ' ' + v.city)}" target="_blank" rel="noopener" data-stop>${icon('map')}</a>` : ''}
        <button class="btn sm light" data-a="rate-venue" data-id="${v.id}">Noter</button>
      </span></div>
  </div>`;
}

function viewVenues() {
  const f = ui.venues; const all = S().venues;
  const { missing, deleted } = venueDataSplit();
  let list = [...all];
  if (f.feel !== 'all') list = list.filter((v) => (v.feel || '') === f.feel);
  if (f.dept) list = list.filter((v) => v.dept === f.dept);
  if (f.q) { const q = deaccent(f.q); list = list.filter((v) => deaccent(`${v.name} ${v.city} ${v.notes || ''}`).includes(q)); }
  const sorters = {
    feel: (a, b) => FEEL_ORDER[a.feel || ''] - FEEL_ORDER[b.feel || ''] || venueScore(b) - venueScore(a) || num(a.distance) - num(b.distance),
    distance: (a, b) => (num(a.distance) || 999) - (num(b.distance) || 999),
    score: (a, b) => venueScore(b) - venueScore(a),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  list.sort((a, b) => (a.status === 'rejected') - (b.status === 'rejected') || sorters[f.sort](a, b));
  const count = (k) => all.filter((v) => (v.feel || '') === k).length;
  const head = `
  <div class="chips">${[['cards', 'Fiches'], ['compare', 'Comparer']].map(([k, l]) => `<button class="pill ${f.mode === k ? 'on' : ''}" data-a="vmode" data-v="${k}">${l}</button>`).join('')}</div>
  ${missing.length ? `<div class="card import-card"><div><b>📥 ${missing.length} lieu${missing.length > 1 ? 'x' : ''} à ajouter</b>
    <small class="muted">Votre liste Excel et les lieux trouvés par la recherche (piscine, environ 150 personnes, moins de 100 km de Vedène).</small></div>
    <button class="btn" data-a="import-venues">Ajouter</button></div>` : ''}
  ${deleted.length ? `<p class="muted small deleted-note">🗑 ${deleted.length} lieu${deleted.length > 1 ? 'x' : ''} supprimé${deleted.length > 1 ? 's' : ''} : plus jamais reproposé${deleted.length > 1 ? 's' : ''}. <button class="link" data-a="restore-venues">Revoir</button></p>` : ''}
  <details class="card mini fold"><summary>Les questions à poser lors de la visite</summary>
    <ul class="qlist">${REF.venueQuestions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></details>`;

  if (!all.length) return head + empty('Ajoutez les lieux que vous repérez ou visitez, notez-les chacun de votre côté, puis comparez-les.');
  if (f.mode === 'compare') return head + venueCompare(list.filter((v) => v.status !== 'rejected').slice(0, 12)) + (list.length > 12 ? '<p class="muted small">Comparaison limitée aux 12 premiers lieux du filtre en cours.</p>' : '');

  const n = names();
  return head + `
  <div class="chips feel-chips">
    <button class="pill ${f.feel === 'all' ? 'on' : ''}" data-a="vfeel" data-v="all">Tous <small>${all.length}</small></button>
    ${REF.venueFeel.map(([k, l]) => count(k) ? `<button class="pill pf-${k || 'none'} ${f.feel === k ? 'on' : ''}" data-a="vfeel" data-v="${k}"><i class="fdot f-${k || 'none'}"></i>${l} <small>${count(k)}</small></button>` : '').join('')}
  </div>
  <div class="filters">
    <input class="search" type="search" placeholder="Rechercher un lieu, une commune…" value="${esc(f.q)}" data-c="vq">
    <select data-c="vdept"><option value="">Tous les départements</option>${REF.departments.map(([k, l]) => `<option value="${k}" ${f.dept === k ? 'selected' : ''}>${k} · ${l}</option>`).join('')}</select>
    <select data-c="vsort">${[['feel', 'Trier : appréciation'], ['distance', 'Trier : distance'], ['score', 'Trier : note'], ['name', 'Trier : nom']].map(([k, l]) => `<option value="${k}" ${f.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
  </div>
  <p class="muted small">${list.length} lieu${list.length > 1 ? 'x' : ''} affiché${list.length > 1 ? 's' : ''} · distances à vol d'oiseau depuis Vedène</p>
  <div class="venue-grid">${list.map((v, i) => venueCard(v, f.sort === 'score' ? i : -1)).join('') || empty('Aucun lieu ne correspond.')}</div>
  <p class="muted small center">Notes : moyenne des avis de ${esc(n.p1)} et ${esc(n.p2)} sur ${REF.venueCriteria.length} critères.</p>`;
}

function venueCompare(list) {
  if (!list.length) return empty('Aucun lieu à comparer.');
  const N = guestCount();
  const rows = [
    ['Statut', (v) => label(REF.venueStatus, v.status)],
    ['Ville', (v) => v.city || '—'],
    ['Capacité assise', (v) => num(v.capacity) || '—', (v) => num(v.capacity), 'max'],
    ['Location', (v) => (v.rent ? money(v.rent) : '—'), (v) => num(v.rent), 'min'],
    ['Prix / pers.', (v) => (v.ppp ? money(v.ppp) : '—'), (v) => num(v.ppp), 'min'],
    [`Coût pour ${N} invités`, (v) => (venueCost(v) ? money(venueCost(v)) : '—'), venueCost, 'min'],
    ['Couchages', (v) => num(v.beds) || '—', (v) => num(v.beds), 'max'],
    ['Distance', (v) => (v.distance ? num(v.distance) + ' km' : '—'), (v) => num(v.distance), 'min'],
    ['Plan B pluie', (v) => v.rain || '—'],
    ['Traiteur', (v) => v.catering || '—'],
    ['Fin de soirée', (v) => v.endTime || '—'],
    ...REF.venueCriteria.map((c, i) => [c, (v) => (critScore(v, i) ? critScore(v, i).toFixed(1) : '—'), (v) => critScore(v, i), 'max']),
    ['Note globale', (v) => (venueScore(v) ? venueScore(v).toFixed(1) + ' / 5' : '—'), venueScore, 'max', 'total'],
  ];
  const cell = (r, v) => {
    const [, show, val, dir] = r;
    let best = false;
    if (val && list.length > 1) {
      const vals = list.map(val).filter((x) => x > 0);
      if (vals.length > 1 && val(v) > 0) best = val(v) === (dir === 'max' ? Math.max(...vals) : Math.min(...vals));
    }
    return `<td class="${best ? 'best' : ''}">${esc(show(v))}</td>`;
  };
  return `<div class="cmp-wrap"><table class="cmp">
    <thead><tr><th></th>${list.map((v) => `<th data-a="edit-venue" data-id="${v.id}">${esc(v.name)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr class="${r[4] || ''}"><th>${esc(r[0])}</th>${list.map((v) => cell(r, v)).join('')}</tr>`).join('')}</tbody>
  </table></div><p class="muted small">En vert : la meilleure valeur de chaque ligne. Faites glisser le tableau horizontalement.</p>`;
}

function venueForm(v) {
  const isNew = !v;
  v = v || { name: '', status: 'toVisit' };
  openForm({
    title: isNew ? 'Nouveau lieu' : v.name,
    value: v,
    fields: [
      { k: 'name', l: 'Nom du lieu', req: true },
      { k: 'feel', l: 'Notre avis', type: 'select', opts: REF.venueFeel, half: true },
      { k: 'status', l: 'Statut', type: 'select', opts: REF.venueStatus, half: true },
      { k: 'city', l: 'Commune', half: true },
      { k: 'dept', l: 'Département', type: 'select', opts: [['', '—'], ...REF.departments.map(([k, l]) => [k, k + ' · ' + l])], half: true },
      { k: 'distance', l: 'Distance de Vedène (km)', type: 'number', half: true },
      { k: 'visitDate', l: 'Date de visite', type: 'date', half: true },
      { k: 'pool', l: 'Piscine', type: 'select', opts: [['', '—'], ['oui', 'Oui'], ['non', 'Non'], ['incertain', 'À vérifier']], half: true },
      { k: 'capacityNote', l: 'Capacité (précisions)', half: true },
      { k: 'address', l: 'Adresse' },
      { k: 'photo', l: 'Photo (lien d\'image)', type: 'url' },
      { sep: 'Capacité & prix' },
      { k: 'capacity', l: 'Capacité assise', type: 'number', half: true },
      { k: 'beds', l: 'Couchages', type: 'number', half: true },
      { k: 'rent', l: 'Location du lieu (€)', type: 'number', half: true },
      { k: 'ppp', l: 'Prix par personne (€)', type: 'number', half: true },
      { k: 'catering', l: 'Traiteur', type: 'select', opts: REF.catering, half: true },
      { k: 'rain', l: 'Plan B pluie', type: 'select', opts: ['', 'Oui', 'Partiel', 'Non'], half: true },
      { k: 'endTime', l: 'Fin de soirée (ex. 4h, libre)', half: true },
      { k: 'dates', l: 'Dates disponibles', half: true },
      { sep: 'Contact' },
      { k: 'contact', l: 'Interlocuteur' },
      { k: 'phone', l: 'Téléphone', type: 'tel', half: true },
      { k: 'email', l: 'E-mail', type: 'email', half: true },
      { k: 'website', l: 'Site / Instagram', type: 'url' },
      { sep: 'Impressions' },
      { k: 'pros', l: 'Points forts', type: 'textarea', rows: 2 },
      { k: 'cons', l: 'Points faibles', type: 'textarea', rows: 2 },
      { k: 'notes', l: 'Notes', type: 'textarea' },
    ],
    onSave: (val) => Store.upsert('venues', { ...v, ...val }),
    onDelete: isNew ? null : () => Store.remove('venues', v.id),
    extra: isNew || v.status === 'booked' ? null : { label: '💍 Réserver ce lieu', fn: (val) => bookVenue({ ...v, ...val }) },
  });
}

function rateForm(v) {
  const n = names(); const sc = v.scores || {};
  const opts = [['', '—'], ['1', '★'], ['2', '★★'], ['3', '★★★'], ['4', '★★★★'], ['5', '★★★★★']];
  const value = {}; const fields = [];
  REF.venueCriteria.forEach((c, i) => {
    fields.push({ sep: c });
    ['p1', 'p2'].forEach((p) => {
      value[`${p}_c${i}`] = (sc[p] || {})['c' + i] || '';
      fields.push({ k: `${p}_c${i}`, l: n[p], type: 'select', opts, half: true });
    });
  });
  openForm({
    title: 'Noter · ' + v.name,
    value, fields,
    onSave: (val) => {
      const scores = { p1: {}, p2: {} };
      Object.entries(val).forEach(([k, x]) => { if (x) { const [p, c] = k.split('_'); scores[p][c] = +x; } });
      Store.upsert('venues', { ...v, scores });
    },
  });
}

function bookVenue(v) {
  if (!confirm(`Réserver « ${v.name} » ?\nIl deviendra le lieu de réception, sera ajouté aux prestataires et au budget.`)) return;
  S().venues.filter((x) => x.id !== v.id && x.status === 'booked').forEach((x) => Store.upsert('venues', { ...x, status: 'fav' }));
  Store.upsert('venues', { ...v, status: 'booked' });
  Store.setSettings({ receptionPlace: v.name, receptionAddr: v.address || v.city || '' });
  if (!S().vendors.some((x) => x.venue === v.id)) {
    const vend = Store.upsert('vendors', {
      id: uid(), name: v.name, cat: 'Lieu de réception', status: 'booked', price: v.rent || '', contact: v.contact || '',
      phone: v.phone || '', email: v.email || '', website: v.website || '', venue: v.id, notes: '',
    });
    Store.upsert('expenses', {
      id: uid(), label: v.name, cat: 'Lieu de réception', vendor: vend.id, estimated: v.rent || '', actual: v.rent || '', paid: '', due: '', payer: '',
    });
  }
  const t = S().tasks.find((x) => /réserver le lieu/i.test(x.title));
  if (t && !t.done) Store.upsert('tasks', { ...t, done: true });
  toast('Lieu réservé 🎉');
}

ROUTES.venues = { title: 'Comparateur de lieux', tab: 'more', back: 'more' };
VIEWS.venues = viewVenues;
FABS.venues = () => venueForm();
Object.assign(ACTIONS, {
  vmode: (d) => { ui.venues.mode = d.v; render(); },
  vfeel: (d) => { ui.venues.feel = d.v; render(); },
  'import-venues': importVenueData,
  'restore-venues': restoreDeletedVenues,
  'edit-venue': (d) => venueForm(find('venues', d.id)),
  'rate-venue': (d) => rateForm(find('venues', d.id)),
});
