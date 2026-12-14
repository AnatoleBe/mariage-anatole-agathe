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

function viewVenues() {
  const all = S().venues;
  const list = [...all].sort((a, b) => (a.status === 'rejected') - (b.status === 'rejected') || venueScore(b) - venueScore(a));
  const mode = ui.venues.mode;
  const head = `
  <div class="chips">${[['cards', 'Fiches'], ['compare', 'Comparer']].map(([k, l]) => `<button class="pill ${mode === k ? 'on' : ''}" data-a="vmode" data-v="${k}">${l}</button>`).join('')}</div>
  <details class="card mini fold"><summary>Les questions à poser lors de la visite</summary>
    <ul class="qlist">${REF.venueQuestions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></details>`;

  if (!all.length) return head + empty('Ajoutez les lieux que vous repérez ou visitez, notez-les chacun de votre côté, puis comparez-les.');

  if (mode === 'compare') return head + venueCompare(list.filter((v) => v.status !== 'rejected'));

  const n = names();
  return head + list.map((v, rank) => {
    const sc = venueScore(v);
    const cost = venueCost(v);
    const cap = num(v.capacity);
    const tooSmall = cap && cap < guestCount();
    return `<div class="card venue ${v.status === 'rejected' ? 'dim' : ''}" data-a="edit-venue" data-id="${v.id}">
      ${v.photo ? `<div class="venue-ph" style="background-image:url('${esc(v.photo)}')"></div>` : ''}
      <div class="split"><b class="venue-n">${rank === 0 && sc && v.status !== 'rejected' ? '🏆 ' : ''}${esc(v.name)}</b><span class="st vn-${v.status}">${label(REF.venueStatus, v.status)}</span></div>
      <small class="muted">${[v.city, v.distance ? num(v.distance) + ' km' : '', v.visitDate ? 'visite ' + fdate(v.visitDate) : ''].filter(Boolean).map(esc).join(' · ')}</small>
      <div class="facts">
        <div><small>Capacité</small><b class="${tooSmall ? 'late' : ''}">${cap || '—'}</b></div>
        <div><small>Coût estimé</small><b>${cost ? money(cost) : '—'}</b></div>
        <div><small>Couchages</small><b>${num(v.beds) || '—'}</b></div>
        <div><small>Plan B</small><b>${esc(v.rain || '—')}</b></div>
      </div>
      <div class="split venue-f"><span>${starLine(sc)}</span>
        <span class="row-btns">
          ${v.phone ? `<a class="icbtn" href="tel:${esc(v.phone)}" data-stop>${icon('phone')}</a>` : ''}
          ${v.address ? `<a class="icbtn" href="${mapLink(v.address)}" target="_blank" rel="noopener" data-stop>${icon('map')}</a>` : ''}
          <button class="btn sm light" data-a="rate-venue" data-id="${v.id}">Noter</button>
        </span></div>
      ${v.pros || v.cons ? `<div class="proscons">${v.pros ? `<p class="pro">＋ ${esc(v.pros)}</p>` : ''}${v.cons ? `<p class="con">－ ${esc(v.cons)}</p>` : ''}</div>` : ''}
    </div>`;
  }).join('') + `<p class="muted small center">Notes : moyenne des avis de ${esc(n.p1)} et ${esc(n.p2)} sur ${REF.venueCriteria.length} critères.</p>`;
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
      { k: 'status', l: 'Statut', type: 'select', opts: REF.venueStatus, half: true },
      { k: 'visitDate', l: 'Date de visite', type: 'date', half: true },
      { k: 'city', l: 'Ville', half: true },
      { k: 'distance', l: 'Distance (km)', type: 'number', half: true },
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
  'edit-venue': (d) => venueForm(find('venues', d.id)),
  'rate-venue': (d) => rateForm(find('venues', d.id)),
});
