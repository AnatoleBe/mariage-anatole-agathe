/* Fonctionnalités validées après l'audit des wedding planners :
 * modules ajoutés, rappels, avancement par thème, assistant de démarrage, calculateurs,
 * recherche globale, fiche contacts du jour J, coucher du soleil, album photo partagé. */

const lowx = (s) => String(s || '').trim().toLowerCase();

/* ---------- 1. Modules validés : ajout automatique (identifiants fixes) ---------- */
function applyModuleUpdates(force = false) {
  if (typeof EXTRA_MODULES === 'undefined') return;
  const st = S();
  const dead = st._deleted || {};
  const deadMods = dead.modules || {}; const deadItems = dead.items || {};
  const newMods = []; const newItems = [];
  EXTRA_MODULES.forEach((m) => {
    let mod = st.modules.find((x) => x.id === m.id) || st.modules.find((x) => lowx(x.name) === lowx(m.name));
    if (!mod) {
      if (deadMods[m.id] && !force) return; // supprimé volontairement : on ne le recrée pas
      mod = { id: m.id, name: m.name, emoji: m.emoji, desc: m.desc, vis: m.vis || 'all', created: new Date().toISOString() };
      newMods.push(mod);
    }
    const have = new Set(st.items.filter((i) => i.module === mod.id).map((i) => lowx(i.title)));
    m.items.forEach((it) => {
      if (have.has(lowx(it.title)) || (deadItems[it.id] && !force) || st.items.some((x) => x.id === it.id)) return;
      newItems.push({ id: it.id, module: mod.id, title: it.title, status: 'todo', who: '', due: '', amount: '', link: '', notes: '', vis: mod.vis || 'all' });
    });
  });
  if (newMods.length) Store.upsertMany('modules', newMods, { seed: true });
  if (newItems.length) Store.upsertMany('items', newItems, { seed: true });
  if (newMods.length) setTimeout(() => toast(`${newMods.length} modules ajoutés (Plus → modules)`), 1400);
}

/* ---------- 2. Programme du jour J : moments clés ajoutés ---------- */
const EXTRA_DAYOF = [
  ['08:30', 'Arrivée des prestataires et installation du lieu', 'Lieu de réception'],
  ['20:00', 'Photos de couple au coucher du soleil', ''],
  ['21:00', 'Discours (entre les plats)', ''],
  ['01:00', 'Plat de nuit', ''],
  ['01:00', 'Navette retour n°1', ''],
  ['02:00', 'Navette retour n°2', ''],
  ['03:00', 'Heure limite de la musique (à confirmer avec le lieu)', ''],
  ['04:00', 'Navette retour n°3', ''],
];
function applyDayofUpdates(force = false) {
  const st = S(); const dead = (st._deleted && st._deleted.dayof) || {};
  const have = new Set(st.dayof.map((x) => lowx(x.title)));
  const add = EXTRA_DAYOF.map(([time, title, place]) => ({ id: 'dx' + simpleHash(title), time, title, place, who: '', notes: '', pub: false }))
    .filter((x) => !have.has(lowx(x.title)) && (force || !dead[x.id]) && !st.dayof.some((d) => d.id === x.id));
  if (add.length) Store.upsertMany('dayof', add, { seed: true });
}
function simpleHash(s) { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); }

/* ---------- 3. Rappels : retards, 7 prochains jours, paiements ---------- */
function upcoming() {
  const now = today(); const in7 = new Date(now.getTime() + 7 * 864e5);
  const tasks = V('tasks').filter((t) => !isDone(t)).map((t) => ({ t, due: taskDue(t) })).filter((x) => x.due);
  const items = V('items').filter((x) => !isDone(x) && x.due).map((x) => ({ i: x, due: new Date(x.due + 'T00:00:00') }));
  const pays = canSee('budget') ? S().expenses.filter((e) => e.due && num(e.paid) < (num(e.actual) || num(e.estimated))).map((e) => ({ e, due: new Date(e.due + 'T00:00:00') })) : [];
  const late = [...tasks.filter((x) => x.due < now), ...items.filter((x) => x.due < now)];
  const soon = [...tasks.filter((x) => x.due >= now && x.due <= in7), ...items.filter((x) => x.due >= now && x.due <= in7)];
  const paySoon = pays.filter((x) => x.due <= in7);
  return { late, soon, paySoon };
}
function remindersCard() {
  if (!weddingDate()) return '';
  const { late, soon, paySoon } = upcoming();
  if (!late.length && !soon.length && !paySoon.length) return '';
  const notif = 'Notification' in window && Notification.permission === 'default';
  return `<div class="card reminders">
    <div class="split"><b>🔔 Le point de la semaine</b>${notif ? '<button class="link" data-a="notif-on">Activer les notifications</button>' : ''}</div>
    ${late.length ? `<div class="split small"><span class="late">En retard</span><button class="link" data-a="rem-go" data-v="late">${late.length} étape${late.length > 1 ? 's' : ''}</button></div>` : ''}
    ${soon.length ? `<div class="split small"><span>À faire dans les 7 jours</span><b>${soon.length}</b></div>` : ''}
    ${paySoon.length ? `<div class="split small"><span>Paiements dans les 7 jours</span><button class="link" data-go="budget">${paySoon.length} · ${money(paySoon.reduce((a, x) => a + (num(x.e.actual) || num(x.e.estimated)) - num(x.e.paid), 0))}</button></div>` : ''}
  </div>`;
}
/* Notification locale à l'ouverture de l'appli (une fois par jour) */
function notifyToday() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const key = 'wedding-app-notified-v1'; const d = new Date().toISOString().slice(0, 10);
  if (localStorage.getItem(key) === d) return;
  const { late, soon, paySoon } = upcoming();
  const parts = [late.length ? `${late.length} en retard` : '', soon.length ? `${soon.length} cette semaine` : '', paySoon.length ? `${paySoon.length} paiement(s) à venir` : ''].filter(Boolean);
  if (!parts.length) return;
  try { new Notification('Notre mariage', { body: 'Étapes : ' + parts.join(' · '), icon: 'img/icon-192.png' }); localStorage.setItem(key, d); } catch (e) { /* non pris en charge */ }
}

/* ---------- 4. Avancement par thème (accueil) ---------- */
function themeProgress() {
  const tasks = V('tasks').filter((t) => t.status !== 'skip');
  if (!tasks.length) return '';
  const cats = taskCats().map((c) => { const ts = tasks.filter((t) => t.cat === c); return { c, n: ts.length, d: ts.filter((t) => t.status === 'done').length }; }).filter((x) => x.n);
  return `<details class="card mini fold"><summary>📊 Avancement par thème</summary>
    ${cats.map((x) => `<div class="catline"><span>${esc(x.c)}</span><small>${x.d}/${x.n}</small>${bar(pct(x.d, x.n), 'thin')}</div>`).join('')}</details>`;
}

/* ---------- 5. Assistant de démarrage ---------- */
const CEREMONIES = ['Pas encore décidé', 'Civile seule', 'Civile + religieuse catholique', 'Civile + protestante', 'Civile + juive', 'Civile + musulmane', 'Civile + laïque'];
const WIZ_OPTIONS = ['Chapiteau', 'Feu d\'artifice', 'Enfants invités', 'Un époux étranger ou né à l\'étranger', 'Dîner de bienvenue la veille', 'Brunch le lendemain', 'Voyage de noces'];
function wizardForm() {
  const s = S().settings;
  openForm({
    title: '✨ Personnaliser l\'organisation',
    value: { ...s, ceremony: s.ceremony || 'Pas encore décidé', options: splitList(s.wizOptions || 'Enfants invités,Brunch le lendemain,Voyage de noces') },
    fields: [
      { info: 'Quelques questions pour adapter le rétroplanning et les modules. Rien n\'est supprimé : ce qui ne vous concerne pas est simplement mis de côté (réversible).' },
      { k: 'p1', l: 'Prénom 1', half: true }, { k: 'p2', l: 'Prénom 2', half: true },
      { k: 'date', l: 'Date du mariage', type: 'date', half: true }, { k: 'guestTarget', l: 'Nombre d\'invités', type: 'number', half: true },
      { k: 'budget', l: 'Budget total (€)', type: 'number', half: true },
      { k: 'receptionAddr', l: 'Ville / adresse de la réception', half: true },
      { k: 'ceremony', l: 'Cérémonie', type: 'select', opts: CEREMONIES },
      { k: 'options', l: 'Votre mariage comprend…', type: 'checks', opts: WIZ_OPTIONS },
    ],
    onSave: (v) => {
      const { options, ...rest } = v;
      Store.setSettings({ ...rest, wizOptions: options.join(','), wizardDone: true,
        ceremonyType: /laïque/.test(v.ceremony) ? 'Laïque' : /catholique|protestante|juive|musulmane/.test(v.ceremony) ? 'Religieuse' : v.ceremony === 'Civile seule' ? 'Aucune' : 'À décider' });
      applyWizard(v.ceremony, options);
    },
  });
}
function applyWizard(ceremony, options) {
  const undecided = ceremony === 'Pas encore décidé';
  const want = {
    'Cérémonie religieuse': undecided || /catholique/.test(ceremony),
    'Cérémonie protestante': undecided || /protestante/.test(ceremony),
    'Mariage juif': undecided || /juive/.test(ceremony),
    'Mariage musulman (nikah)': undecided || /musulmane/.test(ceremony),
    'Cérémonie laïque': undecided || /laïque/.test(ceremony),
    'Conjoint étranger ou né à l\'étranger': options.includes('Un époux étranger ou né à l\'étranger'),
    'Dîner de bienvenue (veille)': options.includes('Dîner de bienvenue la veille'),
    'Brunch du lendemain': options.includes('Brunch le lendemain'),
    'Enfants': options.includes('Enfants invités'),
    'Voyage de noces': options.includes('Voyage de noces'),
  };
  const upd = S().modules.filter((m) => m.name in want && !!m.archived === want[m.name]).map((m) => ({ ...m, archived: !want[m.name] }));
  if (upd.length) Store.upsertMany('modules', upd);
  // étapes religieuses : « non concerné » si la cérémonie n'est pas religieuse (réversible)
  const relig = /paroisse|prêtre|baptême|préparation au mariage|mariage religieux|cérémonie religieuse|officiant religieux|temple|synagogue|mosquée|dispense/i;
  const skipRelig = !undecided && !/catholique|protestante|juive|musulmane/.test(ceremony);
  const tUpd = V('tasks').filter((t) => relig.test(t.title) && ((skipRelig && t.status === 'todo') || (!skipRelig && t.status === 'skip' && t.autoSkip)))
    .map((t) => (skipRelig ? { ...t, status: 'skip', autoSkip: true } : { ...t, status: 'todo', autoSkip: false }));
  if (tUpd.length) Store.upsertMany('tasks', tUpd);
  toast(`Organisation personnalisée${upd.length ? ` · ${upd.filter((m) => m.archived).length} module(s) mis de côté` : ''}`);
}
function wizardBanner() {
  if (isFamily() || S().settings.wizardDone) return '';
  return `<button class="card wizard-cta" data-a="wizard"><b>✨ Personnalisez votre organisation en 1 minute</b><small>Date, cérémonie, options : l'appli adapte le rétroplanning et les modules.</small></button>`;
}

/* ---------- 6. Calculateurs ---------- */
ui.calc = ui.calc || null;
function calcDefaults() {
  const yes = S().guests.filter((g) => g.rsvp === 'yes');
  const adults = yes.filter((g) => !isChild(g)).length || num(S().settings.guestTarget) || 150;
  const kids = yes.filter(isChild).length;
  const hot = !!(ui.weather && ui.weather.tmax >= 28) || [6, 7, 8].includes((weddingDate() || new Date()).getMonth());
  return { adults, kids, hours: 9, cocktail: 2, hot };
}
function calcResults(c) {
  const all = c.adults + c.kids; const heat = c.hot ? 1.5 : 1;
  const r = (x) => Math.ceil(x);
  const pl = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
  return [
    ['💧 Eau', `${r(c.adults * 1.5 * heat + c.kids)} L`, c.hot ? 'Chaleur : +50 %, prévoir des fontaines au vin d\'honneur' : '1,5 L par adulte sur la journée'],
    ['🥤 Softs et jus', `${r(all * 0.5 * heat)} L`, '0,5 L par personne'],
    ['🍷 Vin au dîner', pl(r(c.adults * 0.5), 'bouteille'), '1 bouteille pour 2 adultes'],
    ['🥂 Champagne', pl(r(c.adults / 6 + (c.cocktail >= 2 ? c.adults / 4 : 0)), 'bouteille'), 'Toast + gâteau (1 pour 6) et vin d\'honneur long'],
    ['🍸 Vin d\'honneur', pl(r(c.adults * (c.cocktail <= 1 ? 8 : c.cocktail <= 2 ? 12 : 16)), 'pièce'), `${c.cocktail <= 1 ? 8 : c.cocktail <= 2 ? 12 : 16} pièces par adulte pour ${c.cocktail} h`],
    ['🧊 Glaçons', `${r(all * (c.hot ? 1 : 0.5))} kg`, c.hot ? '1 kg par personne par forte chaleur' : '0,5 kg par personne'],
    ['🎂 Parts de gâteau', `${all + r(all * 0.05)}`, 'Invités + 5 %'],
    ['🪑 Chaises', `${all + r(all * 0.05)}`, 'Invités + 5 % (prestataires, imprévus)'],
    ['🚻 Toilettes', `${Math.max(2, r(all / (c.hours > 6 ? 50 : 75)))}`, '1 pour 50 invités sur une longue soirée'],
    ['🌙 Plat de nuit', `${r(c.adults * 0.6)} portions`, 'Environ 60 % des adultes encore présents'],
  ];
}
const TIPS = [['Serveurs (par personne)', '10 à 20 €'], ['Maître d\'hôtel / chef de rang', '30 à 50 €'], ['DJ / musiciens', '50 à 100 €'], ['Photographe, vidéaste', '50 à 100 €'],
  ['Chauffeur, navettes (par chauffeur)', '20 à 40 €'], ['Coiffure, maquillage', '10 à 15 % du prix'], ['Officiant laïque', 'petit cadeau ou 50 €'], ['Wedding planner / coordinateur', 'cadeau ou 5 à 10 %']];
function viewCalc() {
  const c = ui.calc || (ui.calc = calcDefaults());
  return `<p class="muted small">Estimations indicatives de wedding planners, à ajuster avec le traiteur et le lieu.</p>
  <div class="card calc-in">
    <label>Adultes<input type="number" inputmode="numeric" data-calc="adults" value="${c.adults}"></label>
    <label>Enfants<input type="number" inputmode="numeric" data-calc="kids" value="${c.kids}"></label>
    <label>Durée de la soirée (h)<input type="number" inputmode="numeric" data-calc="hours" value="${c.hours}"></label>
    <label>Vin d'honneur (h)<input type="number" inputmode="decimal" step="0.5" data-calc="cocktail" value="${c.cocktail}"></label>
    <label class="checkline"><input type="checkbox" data-calc="hot" ${c.hot ? 'checked' : ''}><span>Forte chaleur</span></label>
  </div>
  <div class="list" id="calc-out">${calcRows(c)}</div>
  <h2 class="h">Pourboires usuels</h2>
  <div class="list">${TIPS.map(([k, v]) => `<div class="row"><div class="grow"><b>${k}</b></div><span>${v}</span></div>`).join('')}</div>
  <p class="muted small">Glissez les pourboires dans des enveloppes nominatives confiées à un témoin.</p>`;
}
const calcRows = (c) => calcResults(c).map(([k, v, n]) => `<div class="row"><div class="grow"><b>${k}</b><small>${esc(n)}</small></div><b class="calc-v">${v}</b></div>`).join('');
document.addEventListener('input', (e) => {
  const k = e.target.dataset && e.target.dataset.calc; if (!k || !ui.calc) return;
  ui.calc[k] = e.target.type === 'checkbox' ? e.target.checked : num(e.target.value);
  const out = document.getElementById('calc-out'); if (out) out.innerHTML = calcRows(ui.calc);
});
document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.calc === 'hot') { ui.calc.hot = e.target.checked; const out = document.getElementById('calc-out'); if (out) out.innerHTML = calcRows(ui.calc); } });

/* ---------- 7. Recherche dans toute l'appli ---------- */
ui.search = ui.search || '';
function searchResults(q) {
  const n = deaccent(q); if (n.length < 2) return '';
  const hit = (...xs) => deaccent(xs.filter(Boolean).join(' ')).includes(n);
  const groups = [
    ['✅ Étapes', V('tasks').filter((t) => hit(t.title, t.notes, t.cat)).map((t) => [t.title, t.cat, 'edit-task', t.id])],
    ['👥 Invités', canSee('guests') ? S().guests.filter((g) => hit(g.first, g.last, g.group, g.notes)).map((g) => [guestName(g), g.group, 'edit-guest', g.id]) : []],
    ['🤝 Prestataires', canSee('vendors') ? S().vendors.filter((v) => hit(v.name, v.cat, v.contact, v.notes)).map((v) => [v.name, v.cat, 'edit-vendor', v.id]) : []],
    ['🏰 Lieux', canSee('venues') ? S().venues.filter((v) => hit(v.name, v.city, v.notes)).map((v) => [v.name, v.city, 'edit-venue', v.id]) : []],
    ['💶 Dépenses', canSee('budget') ? S().expenses.filter((e) => hit(e.label, e.cat)).map((e) => [e.label, e.cat, 'edit-expense', e.id]) : []],
    ['📌 Modules', V('items').filter((i) => hit(i.title, i.notes)).map((i) => [i.title, (find('modules', i.module) || {}).name, 'search-item', i.id])],
    ['⏰ Jour J', S().dayof.filter((d) => hit(d.title, d.place, d.who)).map((d) => [`${d.time} ${d.title}`, d.place, 'edit-dayof', d.id])],
    ['📝 Notes', V('notes').filter((x) => hit(x.title, x.content)).map((x) => [x.title, x.tag, 'edit-note', x.id])],
  ].filter(([, r]) => r.length);
  if (!groups.length) return '<div class="empty"><p>Aucun résultat.</p></div>';
  return groups.map(([t, r]) => `<h2 class="h">${t} <small>${r.length}</small></h2><div class="list">${r.slice(0, 30).map(([a, b, act, id]) =>
    `<div class="row" data-a="${act}" data-id="${id}"><div class="grow"><b>${esc(a)}</b>${b ? `<small>${esc(b)}</small>` : ''}</div></div>`).join('')}</div>`).join('');
}
function viewSearch() {
  setTimeout(() => { const i = document.querySelector('[data-search]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 50);
  return `<input class="search" type="search" placeholder="Rechercher une étape, un invité, un prestataire, un lieu…" value="${esc(ui.search)}" data-search>
    <div id="search-out">${searchResults(ui.search)}</div>`;
}
document.addEventListener('input', (e) => {
  if (!e.target.matches || !e.target.matches('[data-search]')) return;
  ui.search = e.target.value;
  const out = document.getElementById('search-out'); if (out) out.innerHTML = searchResults(ui.search);
});

/* ---------- 8. Fiche contacts du jour J (imprimable) ---------- */
function viewContacts() {
  const s = S().settings;
  const vendors = S().vendors.filter((v) => BOOKED.includes(v.status)).sort((a, b) => (a.arrival || '99').localeCompare(b.arrival || '99'));
  const party = S().party;
  return `<div class="filters"><span class="muted small">${s.date ? fdate(s.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''} · ${esc(s.receptionPlace || '')}</span>
    <button class="btn ghost sm" data-a="print">🖨️ Imprimer</button></div>
  <h2 class="h">Prestataires</h2>
  <div class="list">${vendors.map((v) => `<div class="row"><div class="grow"><b>${esc(v.name)}</b><small>${[v.cat, v.contact, v.arrival ? 'arrivée ' + v.arrival : '', v.referent ? 'accueilli par ' + v.referent : ''].filter(Boolean).map(esc).join(' · ')}</small></div>
    ${v.phone ? `<a class="btn sm light" href="tel:${esc(v.phone)}">${esc(v.phone)}</a>` : '<small class="muted">pas de numéro</small>'}</div>`).join('')
    || '<div class="empty"><p>Les prestataires « réservés » apparaîtront ici avec leur téléphone et leur heure d\'arrivée.</p></div>'}</div>
  <h2 class="h">Cortège & proches</h2>
  <div class="list">${party.map((p) => `<div class="row"><div class="grow"><b>${esc(p.name)}</b><small>${esc(p.role)}</small></div>
    ${p.phone ? `<a class="btn sm light" href="tel:${esc(p.phone)}">${esc(p.phone)}</a>` : ''}</div>`).join('') || '<div class="empty"><p>Ajoutez les témoins dans « Témoins & cortège ».</p></div>'}</div>
  ${s.albumUrl ? `<h2 class="h">Album photo partagé</h2><div class="card"><a href="${esc(s.albumUrl)}" target="_blank" rel="noopener">${esc(s.albumUrl)}</a></div>` : ''}`;
}

/* ---------- 9. Coucher du soleil (calcul astronomique, sans connexion) ---------- */
function sunsetAt(dateStr, lat, lon) {
  if (!dateStr || lat == null) return '';
  const d = new Date(dateStr + 'T12:00:00Z');
  const rad = Math.PI / 180;
  const n = Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
  const g = (2 * Math.PI / 365) * (n - 1);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
  const utcMin = 720 - 4 * (lon - ha) - eqt;
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + utcMin * 60000);
  return t.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
}
function sunsetLine() {
  const w = ui.weather; const s = S().settings;
  if (!s.date || !w || w.lat == null) return '';
  return `<small class="muted">🌅 Coucher du soleil le jour J : <b>${sunsetAt(s.date, w.lat, w.lon)}</b> · lumière dorée pour les photos environ 45 min avant</small>`;
}

/* ---------- 10. Album photo partagé ---------- */
function albumCard() {
  const s = S().settings;
  return `<div class="card album"><div class="split"><b>📷 Album photo partagé</b><button class="link" data-a="album-edit">${s.albumUrl ? 'Modifier' : 'Ajouter le lien'}</button></div>
    ${s.albumUrl ? `<p class="small"><a href="${esc(s.albumUrl)}" target="_blank" rel="noopener">${esc(s.albumUrl)}</a></p>
      <button class="btn sm light" data-a="album-share">Partager le lien aux invités</button>`
      : '<p class="small muted">Créez un album partagé (Google Photos, iCloud…) et collez son lien : les invités y déposent leurs photos.</p>'}</div>`;
}

/* ---------- 11. Missions suggérées (cortège) ---------- */
const EXTRA_MISSIONS = ['Responsable des photos de groupe (appeler les personnes)', 'Gardien de l\'urne et des cadeaux', 'Référent des prestataires le jour J', 'Responsable des navettes et des retours',
  'Équipe installation et démontage', 'Relever la traîne et aider la mariée', 'Accompagner les grands-parents', 'Responsable du kit de secours'];
function suggestMissions(p) {
  const base = [...(REF.roleMissions[p.role] || []), ...EXTRA_MISSIONS];
  const have = new Set((p.missions || []).map((m) => lowx(m.text)));
  const add = base.filter((m) => !have.has(lowx(m))).map((text) => ({ text, done: false }));
  if (!add.length) { toast('Toutes les missions suggérées sont déjà là'); return; }
  Store.upsert('party', { ...p, missions: [...(p.missions || []), ...add] });
  toast(`${add.length} missions ajoutées`);
}

/* ---------- Enregistrement ---------- */
ROUTES.calc = { title: 'Calculateurs', tab: 'more', back: 'more' };
ROUTES.search = { title: 'Recherche', tab: 'more', back: 'home' };
ROUTES.contacts = { title: 'Contacts du jour J', tab: 'more', back: 'dayof' };
VIEWS.calc = viewCalc; VIEWS.search = viewSearch; VIEWS.contacts = viewContacts;
Object.assign(ACTIONS, {
  wizard: wizardForm,
  'notif-on': () => Notification.requestPermission().then((p) => { toast(p === 'granted' ? 'Notifications activées' : 'Notifications refusées'); render(); }),
  'rem-go': () => { ui.tasks.filter = 'open'; go('tasks'); },
  'search-item': (d) => { const it = find('items', d.id); if (it) { ui.mod = it.module; itemForm(it); } },
  'album-edit': () => openForm({ title: 'Album photo partagé', value: S().settings, fields: [{ k: 'albumUrl', l: 'Lien de l\'album (Google Photos, iCloud, Dropbox…)', type: 'url' }], onSave: (v) => Store.setSettings(v) }),
  'album-share': () => share(`Déposez vos photos du mariage de ${names().p1} & ${names().p2} ici : ${S().settings.albumUrl}`, S().settings.albumUrl),
  'party-suggest': (d) => suggestMissions(find('party', d.id)),
  'module-restore': (d) => { const m = find('modules', d.id); if (m) Store.upsert('modules', { ...m, archived: false }); },
});

/* ---------- 12. Tâches : « mes tâches », sous-tâches, dépendances ---------- */
function isMine(t) {
  const m = lowx(me()); if (!m) return false;
  const n = names(); const who = t.who || 'both';
  if (m === lowx(n.p1)) return who === 'p1' || who === 'both';
  if (m === lowx(n.p2)) return who === 'p2' || who === 'both';
  const p = S().party.find((x) => lowx(x.name).split(' ')[0] === m.split(' ')[0]);
  return (p && (who === 'm:' + p.id || who === 'party')) || who === 'family' || who === 'parents';
}
const blockers = (t) => (t.dependsOn || []).map((id) => find('tasks', id)).filter((x) => x && x.status !== 'done');
const blockedChip = (t) => (!isDone(t) && blockers(t).length ? '<span class="st ts-blocked">🔒 bloquée</span>' : '');
function subBadge(t) {
  const s = t.subtasks || []; if (!s.length) return '';
  return `<span class="cbadge">☑ ${s.filter((x) => x.done).length}/${s.length}</span>`;
}

/* ---------- 13. Invités : repas, navettes, hébergement, contraintes ---------- */
function guestLogistics(yes) {
  const count = (arr) => arr.reduce((a, k) => { if (k) a[k] = (a[k] || 0) + 1; return a; }, {});
  const meals = count(yes.map((g) => g.meal));
  const shuttles = count(S().guests.filter((g) => g.rsvp !== 'no').map((g) => (g.shuttle && g.shuttle !== 'Pas besoin' ? g.shuttle : '')));
  const lodgingTodo = S().guests.filter((g) => g.rsvp !== 'no' && g.needsLodging && !g.lodging).length;
  const pmr = S().guests.filter((g) => g.rsvp !== 'no' && (g.flags || []).includes('Mobilité réduite (PMR)')).length;
  const line = (lbl, obj) => (Object.keys(obj).length ? `<div class="split"><span>${lbl}</span><b>${Object.entries(obj).map(([k, v]) => `${v} ${esc(k.toLowerCase())}`).join(', ')}</b></div>` : '');
  return `${line('Menus (pour le traiteur)', meals)}${line('Navettes', shuttles)}
    ${lodgingTodo ? `<div class="split"><span>Hébergements à trouver</span><b class="late">${lodgingTodo}</b></div>` : ''}
    ${pmr ? `<div class="split"><span>Personnes à mobilité réduite</span><b>${pmr}</b></div>` : ''}`;
}
/* Placement : « à placer avec » non respecté */
function withWarnings(layouts) {
  const tableOf = {}; layouts.forEach(({ t, occ, over }) => [...occ, ...over].filter(Boolean).forEach((g) => { tableOf[g.id] = t; }));
  const pairs = []; const seen = new Set();
  S().guests.forEach((g) => (g.with || []).forEach((id) => {
    const h = find('guests', id); if (!h || h.rsvp === 'no' || g.rsvp === 'no') return;
    const key = [g.id, id].sort().join('|'); if (seen.has(key)) return; seen.add(key);
    if (tableOf[g.id] && tableOf[id] && tableOf[g.id] !== tableOf[id]) pairs.push([g, h]);
  }));
  if (!pairs.length) return '';
  return `<div class="card">${pairs.map(([a, b]) => `<p class="warn">⚠ ${esc(guestName(a))} et ${esc(guestName(b))} devraient être à la même table</p>`).join('')}</div>`;
}

/* ---------- 14. Prestataires : documents et comparateur de devis ---------- */
function docsOf(v) {
  return String(v.docs || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [a, b] = l.split('|').map((x) => x.trim());
    return b ? { name: a, url: b } : { name: /^https?:/.test(a) ? 'Document' : a, url: /^https?:/.test(a) ? a : '' };
  });
}
ui.vendors.cat = ui.vendors.cat || '';
function vendorCompareView() {
  const cats = [...new Set(S().vendors.map((v) => v.cat))].filter((c) => S().vendors.filter((v) => v.cat === c).length > 0);
  const cat = ui.vendors.cat && cats.includes(ui.vendors.cat) ? ui.vendors.cat : cats.find((c) => S().vendors.filter((v) => v.cat === c).length > 1) || cats[0] || '';
  const list = S().vendors.filter((v) => v.cat === cat && v.status !== 'rejected');
  const N = guestCount();
  const rows = [
    ['Statut', (v) => label(REF.vendorStatus, v.status)],
    ['Prix du devis', (v) => (v.price ? money(v.price) : '—'), (v) => num(v.price), 'min'],
    [`Par invité (${N})`, (v) => (v.price && N ? money(num(v.price) / N) : '—'), (v) => (N ? num(v.price) / N : 0), 'min'],
    ['Coup de cœur', (v) => (v.rating ? '★'.repeat(+v.rating) : '—'), (v) => +v.rating || 0, 'max'],
    ['Inclus', (v) => v.included || '—'],
    ['Non inclus', (v) => v.excluded || '—'],
    ['Acompte', (v) => (v.deposit ? money(v.deposit) : '—')],
    ['Annulation', (v) => v.cancel || '—'],
    ['Documents', (v) => docsOf(v).map((d) => d.name).join(', ') || '—'],
  ];
  const cell = ([, show, val, dir], v) => {
    let best = false;
    if (val && list.length > 1) { const vals = list.map(val).filter((x) => x > 0); if (vals.length > 1 && val(v) > 0) best = val(v) === (dir === 'max' ? Math.max(...vals) : Math.min(...vals)); }
    return `<td class="${best ? 'best' : ''}">${esc(show(v))}</td>`;
  };
  return `<div class="chips"><button class="pill" data-a="vcompare-off">← Fiches</button><button class="pill on">⚖️ Comparer les devis</button></div>
  <div class="filters"><select data-c="vcat">${cats.map((c) => `<option ${c === cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
  ${list.length ? `<div class="cmp-wrap"><table class="cmp cmp-wrap-text"><thead><tr><th></th>${list.map((v) => `<th data-a="edit-vendor" data-id="${v.id}">${esc(v.name)}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((r) => `<tr><th>${esc(r[0])}</th>${list.map((v) => cell(r, v)).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="muted small">En vert : le meilleur prix et le coup de cœur. Renseignez « Inclus / Non inclus » dans chaque fiche pour comparer à prestation égale.</p>`
    : empty('Ajoutez au moins deux prestataires de la même catégorie pour les comparer.')}`;
}
Object.assign(ACTIONS, {
  vcompare: () => { ui.vendors.mode = 'compare'; render(); },
  'vcompare-off': () => { ui.vendors.mode = 'cards'; render(); },
});
document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.c === 'vcat') { ui.vendors.cat = e.target.value; render(); } });
