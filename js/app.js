/* Application « Notre Mariage » — vues, formulaires et navigation */

/* ---------- Utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(+n || 0);
const num = (v) => +String(v ?? '').replace(',', '.') || 0;
const fdate = (d, opt = { day: 'numeric', month: 'short', year: 'numeric' }) => (d ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? d + 'T00:00:00' : d).toLocaleDateString('fr-FR', opt) : '');
const pct = (a, b) => (b ? Math.min(100, Math.round((a / b) * 100)) : 0);
const S = () => Store.state;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const label = (pairs, v) => (pairs.find((p) => p[0] === v) || [v, v])[1];
const mapLink = (addr) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`;

function weddingDate() { const d = S().settings.date; return d ? new Date(d + 'T00:00:00') : null; }
function daysLeft() { const w = weddingDate(); return w ? Math.round((w - today()) / 864e5) : null; }
function monthsLeft() { const d = daysLeft(); return d === null ? null : d / 30.44; }
function taskDue(t) {
  if (t.dueDate) return new Date(t.dueDate + 'T00:00:00');
  const w = weddingDate(); return w ? new Date(w.getTime() - num(t.months) * 30.44 * 864e5) : null;
}
function effMonths(t) {
  const w = weddingDate();
  return t.dueDate && w ? (w - new Date(t.dueDate + 'T00:00:00')) / (30.44 * 864e5) : num(t.months);
}
function periodOf(m) { return REF.periods.find((p) => m >= p.min) || REF.periods[REF.periods.length - 1]; }
function names() { const s = S().settings; return { p1: s.p1 || 'Partenaire 1', p2: s.p2 || 'Partenaire 2' }; }
function whoOptions() { const n = names(); return [['both', 'Les deux'], ['p1', n.p1], ['p2', n.p2], ['party', 'Témoins'], ['family', 'Famille'], ['parents', 'Parents'], ...S().party.map((p) => ['m:' + p.id, p.name])]; }
function sideOptions() { const n = names(); return [['p1', 'Côté ' + n.p1], ['p2', 'Côté ' + n.p2], ['both', 'Commun']]; }
/* ---------- Profils : mariés / famille ---------- */
const PROFILE_KEY = 'wedding-app-profile-v1';
function profile() { return ui.preview ? 'family' : localStorage.getItem(PROFILE_KEY) || 'couple'; }
const isFamily = () => profile() === 'family';
const splitList = (x) => String(x || '').split(',').filter(Boolean);
function canSee(route) {
  const s = S().settings;
  if (splitList(s.hiddenModules).includes(route)) return false;
  if (isFamily() && splitList(s.familyHidden).includes(route)) return false;
  return true;
}
const visible = (it) => !it.vis || it.vis === 'all' || it.vis === profile();
const V = (col) => S()[col].filter(visible);
const isDone = (t) => t.status === 'done' || t.status === 'skip';

function bar(p, cls = '') { return `<div class="bar ${cls}"><span style="width:${p}%"></span></div>`; }

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- Icônes ---------- */
const ICON = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  tasks: '<path d="M10 6h10M10 12h10M10 18h10M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5 2.5-2.5M3.5 18l1.5 1.5 2.5-2.5"/>',
  guests: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16 4.5a3.5 3.5 0 0 1 0 7M22 20c0-2.6-1.6-4.4-4-5.2"/>',
  budget: '<rect x="2" y="5" width="20" height="15" rx="2"/><path d="M2 10h20M16 15h2"/>',
  more: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 7l10 7 10-7"/>',
  map: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[n]}</svg>`;

/* ---------- État de l'interface ---------- */
const ui = {
  route: 'home',
  tasks: { filter: 'open', cat: '', who: '' },
  guests: { filter: 'all', side: '', q: '' },
  budget: { tab: 'overview' },
  vendors: { filter: 'all' },
  deco: { filter: '' },
};

const ROUTES = {
  home: { title: 'Notre mariage', tab: 'home' },
  tasks: { title: 'Rétroplanning', tab: 'tasks' },
  guests: { title: 'Invités', tab: 'guests' },
  budget: { title: 'Budget', tab: 'budget' },
  more: { title: 'Organisation', tab: 'more' },
  vendors: { title: 'Prestataires', tab: 'more', back: 'more' },
  party: { title: 'Témoins & cortège', tab: 'more', back: 'more' },
  tables: { title: 'Plan de table', tab: 'more', back: 'more' },
  deco: { title: 'Déco & thème', tab: 'more', back: 'more' },
  dayof: { title: 'Programme du jour J', tab: 'more', back: 'more' },
  notes: { title: 'Notes & idées', tab: 'more', back: 'more' },
  settings: { title: 'Infos & partage', tab: 'more', back: 'more' },
};

function go(route) {
  if (route !== 'guests') ui.guests.sel = null;
  if (route.startsWith('mod:')) { ui.mod = route.slice(4); route = 'mod'; }
  if (!canSee(route)) route = 'home';
  ui.route = route;
  history.replaceState(null, '', '#' + (route === 'mod' ? 'mod:' + ui.mod : route));
  render();
  window.scrollTo(0, 0);
}

/* ---------- Rendu principal ---------- */
function render() {
  if (!VIEWS[ui.route] || !canSee(ui.route)) ui.route = 'home';
  const r = ROUTES[ui.route] || ROUTES.home;
  renderSync();
  applyTheme();
  renderSide();
  $('#title').textContent = r.titleFn ? r.titleFn() : r.title;
  $('#back').hidden = !r.back;
  const who = $('#who'); who.hidden = !isFamily(); who.textContent = ui.preview ? 'Aperçu famille ✕' : 'Famille';
  document.querySelectorAll('.tabbar button').forEach((b) => {
    b.classList.toggle('active', b.dataset.go === r.tab);
    b.hidden = !canSee(b.dataset.go);
  });
  $('#main').innerHTML = VIEWS[ui.route]();
  restoreDetails();
  const fab = FABS[ui.route];
  $('#fab').hidden = !fab || (ui.route === 'guests' && !!ui.guests.sel);
}

/* Barre latérale (ordinateur) : tous les modules en accès direct */
function renderSide() {
  const side = $('#side'); if (!side) return;
  const n = names(); const d = daysLeft();
  const active = (k) => (k === ui.route || (ui.route === 'mod' && k === 'mod:' + ui.mod) ? 'on' : '');
  const items = [['home', '🏠', 'Accueil'], ...BUILTIN_MODULES.map(([k, e, t]) => [k, e, t])].filter(([k]) => k === 'home' || canSee(k));
  const mods = customModules().map((m) => ['mod:' + m.id, m.emoji || '📌', m.name]);
  const link = ([k, e, t]) => `<button class="side-l ${active(k)}" data-go="${esc(k)}"><span class="emo">${esc(e)}</span><span>${esc(t)}</span></button>`;
  side.innerHTML = `
    <div class="side-h"><small>Le mariage de</small><b>${esc(n.p1)} &amp; ${esc(n.p2)}</b>${d !== null && d >= 0 ? `<span>J-${d}</span>` : ''}</div>
    <nav>${items.map(link).join('')}
      ${mods.length ? `<small class="side-sep">Vos modules</small>${mods.map(link).join('')}` : ''}
      <small class="side-sep">Réglages</small>
      ${!isFamily() ? link(['modules', '🧩', 'Gérer les modules']) : ''}
      ${link(['settings', '⚙️', 'Infos & partage'])}
    </nav>`;
}

/* Encarts dépliables (« Avancement par thème », « Détails pour le traiteur »…) :
   ils restent ouverts quand l'écran se rafraîchit (synchro, météo, commentaires) */
ui.openDetails = ui.openDetails || new Set();
const detailsKey = (d) => ui.route + '|' + ((d.querySelector('summary') || {}).textContent || '').trim();
function restoreDetails() {
  document.querySelectorAll('#main details').forEach((d) => { if (ui.openDetails.has(detailsKey(d))) d.open = true; });
}
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!d.matches || !d.matches('#main details')) return;
  if (d.open) ui.openDetails.add(detailsKey(d)); else ui.openDetails.delete(detailsKey(d));
}, true);

function renderSync() {
  const st = Store.status;
  const el = $('#sync');
  el.className = 'sync ' + st;
  el.title = { local: 'Données sur cet appareil uniquement', connecting: 'Connexion…', online: Store.diag.mode === 'rest' ? 'Synchronisé (relève toutes les 20 s)' : 'Synchronisé en temps réel', offline: 'Hors ligne — sera synchronisé plus tard' }[st];
}

/* Détail de la synchronisation (Réglages) : pour vérifier qu'un appareil reçoit bien les données */
function syncDiag() {
  const d = Store.diag; const s = S();
  const ago = d.lastRx ? Math.round((Date.now() - d.lastRx) / 1000) : null;
  const agoTxt = ago === null ? 'jamais' : ago < 60 ? `il y a ${ago} s` : `il y a ${Math.round(ago / 60)} min`;
  const code = (Store.sync || {}).code || '';
  return `<div class="sync-diag small">
    <div class="split"><span>Dernière réception</span><b>${agoTxt}</b></div>
    <div class="split"><span>Mode</span><b>${d.mode === 'rest' ? 'relève toutes les 20 s' : 'temps réel'}</b></div>
    <div class="split"><span>Modifications en attente d'envoi</span><b>${d.pending}</b></div>
    <div class="split"><span>Code utilisé</span><b>${esc(code.slice(0, 4))}…${esc(code.slice(-3))} (${code.length} caractères)</b></div>
    <div class="split"><span>Sur cet appareil</span><b>${s.tasks.filter((t) => t.status === 'done').length} étapes validées · ${s.venues.length} lieux · ${Object.keys((s._deleted && s._deleted.venues) || {}).length} suppressions de lieux</b></div>
    ${d.lastErr ? `<p class="late">⚠️ ${esc(d.lastErr)}</p>` : ''}
    <p class="muted">Les chiffres doivent être les mêmes sur tous vos appareils. Sinon, vérifiez que le code est identique partout.</p>
    <button class="btn light full" data-a="sync-now">🔄 Synchroniser maintenant</button>
  </div>`;
}

/* ---------- Accueil / tableau de bord ---------- */
function viewHome() {
  const s = S().settings; const n = names();
  const d = daysLeft();
  const tasks = V('tasks').filter((t) => t.status !== 'skip'); const done = tasks.filter((t) => t.status === 'done').length;
  const review = tasks.filter((t) => t.status === 'review');
  const guests = S().guests; const yes = guests.filter((g) => g.rsvp === 'yes').length;
  const pending = guests.filter((g) => g.rsvp === 'pending').length;
  const b = budgetTotals();
  const vendors = S().vendors.filter((v) => v.status !== 'rejected');
  const booked = vendors.filter((v) => ['booked', 'deposit', 'paid'].includes(v.status)).length;
  const party = S().party; const missions = party.flatMap((p) => p.missions || []);
  const deco = S().deco; const decoReady = deco.filter((x) => ['done', 'bought'].includes(x.status)).length;
  const overall = pct(done, tasks.length);

  let countdown;
  if (d === null) countdown = `<button class="btn light" data-a="edit-settings">Choisir la date du mariage</button>`;
  else if (d > 0) countdown = `<div class="count"><b>J-${d}</b><span>${fdate(s.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></div>`;
  else if (d === 0) countdown = `<div class="count"><b>C'est le grand jour !</b></div>`;
  else countdown = `<div class="count"><b>Mariés depuis ${-d} jour${-d > 1 ? 's' : ''}</b></div>`;

  const next = tasks.filter((t) => !isDone(t) && t.status !== 'review').sort((a, b2) => effMonths(b2) - effMonths(a)).slice(0, 5);
  const ml = monthsLeft();
  const tip = REF.tips.find((t) => (ml ?? 99) >= t.min);
  const payments = S().expenses
    .filter((e) => e.due && num(e.paid) < num(e.actual || e.estimated))
    .sort((a, b2) => a.due.localeCompare(b2.due)).slice(0, 4);

  const card = (route, title, val, sub, p) => !canSee(route) ? '' : `
    <button class="kpi" data-go="${route}">
      <span class="kpi-t">${title}</span><b>${val}</b><small>${sub}</small>${bar(p)}
    </button>`;

  const place = (lbl, name, addr, time) => name || addr ? `
    <div class="place"><div><small>${lbl}${time ? ' · ' + esc(time) : ''}</small><b>${esc(name || addr)}</b>${name && addr ? `<span>${esc(addr)}</span>` : ''}</div>
    ${addr ? `<a class="icbtn" href="${mapLink(addr)}" target="_blank" rel="noopener">${icon('map')}</a>` : ''}</div>` : '';
  const places = place('Mairie', s.mairieName, s.mairieAddr, s.mairieTime)
    + place('Cérémonie' + (s.ceremonyType ? ' ' + s.ceremonyType.toLowerCase() : ''), s.ceremonyPlace, s.ceremonyAddr, s.ceremonyTime)
    + place('Réception', s.receptionPlace, s.receptionAddr, '');

  return `
  <section class="hero">
    <p class="hero-k">Le mariage de</p>
    <h1>${esc(n.p1)} <em>&amp;</em> ${esc(n.p2)}</h1>
    ${s.lastName ? `<p class="hero-ln">${esc(s.lastName)}</p>` : ''}
    ${countdown}
    <div class="ring" style="--p:${overall}"><span>${overall}%</span></div>
    <p class="hero-sub">de l'organisation terminée</p>
  </section>

  ${wizardBanner()}
  ${dayBanner()}
  ${remindersCard()}
  ${weatherCard()}
  ${tip ? `<div class="tip"><b>Le conseil du wedding planner</b><p>${esc(tip.text)}</p></div>` : ''}

  <div class="kpis">
    ${card('tasks', 'Étapes', `${done}/${tasks.length}`, 'tâches terminées', overall)}
    ${card('guests', 'Invités', `${yes}`, `confirmés · ${pending} en attente`, pct(yes, guests.length))}
    ${card('budget', 'Budget', money(b.committed), s.budget ? `engagés sur ${money(s.budget)}` : 'définir le budget', pct(b.committed, num(s.budget)))}
    ${card('vendors', 'Prestataires', `${booked}/${vendors.length}`, 'réservés', pct(booked, vendors.length))}
    ${card('party', 'Cortège', `${party.length}`, `${missions.filter((m) => m.done).length}/${missions.length} missions`, pct(missions.filter((m) => m.done).length, missions.length))}
    ${card('deco', 'Déco', `${decoReady}/${deco.length}`, 'éléments prêts', pct(decoReady, deco.length))}
    ${moduleKpis(card)}
  </div>
  ${themeProgress()}

  ${review.length ? `<h2 class="h">À valider <small>${review.length}</small></h2><div class="list">${review.map(taskRow).join('')}</div>` : ''}
  ${activityFeed()}

  <h2 class="h">Prochaines étapes <button class="link" data-go="tasks">Tout voir</button></h2>
  <div class="list">${next.map(taskRow).join('') || empty('Tout est fait, bravo !')}</div>

  ${payments.length && canSee('budget') ? `<h2 class="h">Paiements à venir <button class="link" data-go="budget">Budget</button></h2>
  <div class="list">${payments.map(expenseRow).join('')}</div>` : ''}

  <h2 class="h">Les lieux <button class="link" data-a="edit-settings">Modifier</button></h2>
  <div class="card">${places || `<p class="muted">Renseignez la mairie, la cérémonie et la réception.</p>`}</div>
  `;
}

const empty = (txt, action = '') => `<div class="empty"><p>${txt}</p>${action}</div>`;

/* ---------- Rétroplanning ---------- */
/* Ajoute au rétroplanning les étapes validées après l'audit (identifiants fixes : jamais de doublon entre téléphones) */
function applyChecklistUpdates() {
  if (typeof EXTRA_TASKS === 'undefined') return;
  const lowT = (x) => String(x || '').trim().toLowerCase();
  const tasks = S().tasks;
  const dead = (S()._deleted && S()._deleted.tasks) || {};
  const deadKeys = new Set(Object.values(dead).map((d) => d && d.key).filter(Boolean));
  const titles = new Set(tasks.map((t) => lowT(t.title)));
  const add = EXTRA_TASKS
    .filter((t) => !titles.has(lowT(t.title)) && !tasks.some((x) => x.id === t.id) && !dead[t.id] && !deadKeys.has('t|' + lowT(t.title)))
    .map((t) => ({ id: t.id, title: t.title, cat: t.cat, months: t.months, why: t.why, status: 'todo', done: false, who: 'both', notes: '', vis: 'all' }));
  const adj = [];
  (typeof TASK_ADJUST === 'undefined' ? [] : TASK_ADJUST).forEach((a) => {
    const t = tasks.find((x) => lowT(x.title) === lowT(a.title));
    if (t && num(t.months) === a.from) adj.push({ ...t, months: a.to, why: t.why || a.why });
  });
  if (add.length) Store.upsertMany('tasks', add, { seed: true });
  if (adj.length && Store.ready) Store.upsertMany('tasks', adj);
  if (add.length) setTimeout(() => toast(`${add.length} nouvelles étapes ajoutées au rétroplanning`), 600);
}

function taskCats() { return [...new Set([...REF.taskCats, ...S().tasks.map((t) => t.cat).filter(Boolean)])]; }

function statusDot(t, action = 'task-status') {
  const st = t.status || 'todo';
  return `<button class="check st-${st}" data-a="${action}" data-id="${t.id}" aria-label="Changer le statut"></button>`;
}

function taskRow(t) {
  const due = taskDue(t);
  const done = isDone(t);
  const late = !done && due && due < today();
  const who = t.who && t.who !== 'both' ? `<span class="chip">${esc(label(whoOptions(), t.who))}</span>` : '';
  const st = !['todo', 'done'].includes(t.status) ? `<span class="st ts-${t.status}">${label(REF.taskStatus, t.status)}</span>` : '';
  const lock = t.vis && t.vis !== 'all' ? (t.vis === 'family' ? ' 🎁' : ' 🔒') : '';
  return `<div class="row task ${done ? 'done' : ''}" data-a="edit-task" data-id="${t.id}">
    ${statusDot(t)}
    <div class="grow"><b>${esc(t.title)}${lock}</b>
      <small>${esc(t.cat)}${due ? ' · ' + (late ? '<span class="late">en retard · </span>' : '') + fdate(due, t.dueDate ? undefined : { month: 'short', year: 'numeric' }) : ''}</small></div>
    <div class="tags">${blockedChip(t)}${st}${who}${subBadge(t)}${commentBadge('tasks:' + t.id)}</div></div>`;
}

function viewTasks() {
  const f = ui.tasks; const all = V('tasks');
  const match = (t) => (f.filter === 'open' ? !isDone(t) : f.filter === 'mine' ? !isDone(t) && isMine(t) : f.filter === 'all' ? true : t.status === f.filter);
  let list = all.filter(match);
  if (f.cat) list = list.filter((t) => t.cat === f.cat);
  if (f.who) list = list.filter((t) => t.who === f.who);
  list.sort((a, b) => effMonths(b) - effMonths(a));
  const groups = {};
  list.forEach((t) => { const p = periodOf(effMonths(t)).label; (groups[p] = groups[p] || []).push(t); });
  const ml = monthsLeft(); const current = ml === null ? null : periodOf(ml).label;
  const counted = all.filter((t) => t.status !== 'skip');
  const done = counted.filter((t) => t.status === 'done').length;
  const count = (k) => all.filter((t) => t.status === k).length;

  const cats = taskCats().map((c) => { const ts = counted.filter((t) => t.cat === c); return { c, n: ts.length, d: ts.filter((t) => t.status === 'done').length }; }).filter((x) => x.n);

  return `
  <div class="card"><div class="split"><b>${done} / ${counted.length} étapes validées</b><span>${pct(done, counted.length)}%</span></div>${bar(pct(done, counted.length))}
    <div class="stcount">${REF.taskStatus.filter(([k]) => k !== 'skip').map(([k, l]) => `<span><i class="dot st-${k}"></i>${l} <b>${count(k)}</b></span>`).join('')}</div>
    <button class="link small agenda" data-a="export-ics">📅 Ajouter les échéances à mon agenda</button>
    <details class="cats"><summary>Avancement par thème</summary>
    ${cats.map((x) => `<div class="catline"><span>${esc(x.c)}</span><small>${x.d}/${x.n}</small>${bar(pct(x.d, x.n), 'thin')}</div>`).join('')}
    </details></div>
  <div class="chips">
    ${[['open', 'À traiter'], ...(me() ? [['mine', '👤 Mes tâches']] : []), ['doing', 'En cours'], ['waiting', 'En attente'], ['review', 'À valider'], ['done', 'Validées'], ['skip', 'Non concernées'], ['all', 'Toutes']].map(([k, l]) => `<button class="pill ${f.filter === k ? 'on' : ''}" data-a="tf" data-v="${k}">${l}</button>`).join('')}
  </div>
  <div class="filters">
    <select data-c="tcat"><option value="">Tous les thèmes</option>${taskCats().map((c) => `<option ${f.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
    <select data-c="twho"><option value="">Tout le monde</option>${whoOptions().map(([k, l]) => `<option value="${k}" ${f.who === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
  </div>
  ${Object.entries(groups).map(([p, ts]) => `<h2 class="h">${p}${p === current ? ' <span class="now">maintenant</span>' : ''}</h2><div class="list">${ts.map(taskRow).join('')}</div>`).join('') || empty('Aucune tâche ici.')}
  <p class="muted small center">Touchez le rond d'une tâche pour changer son statut, la ligne pour la modifier ou la supprimer.</p>
  `;
}

function taskForm(t) {
  const isNew = !t;
  t = t || { title: '', cat: 'Essentiel', months: Math.max(0, Math.round(monthsLeft() ?? 6)), who: 'both', notes: '', status: 'todo', vis: 'all' };
  openForm({
    title: isNew ? 'Nouvelle tâche' : 'Tâche',
    value: t,
    fields: [
      ...(t.why ? [{ info: '💡 Pourquoi : ' + t.why }] : []),
      { k: 'title', l: 'Intitulé', req: true },
      { k: 'status', l: 'Statut', type: 'select', opts: REF.taskStatus, half: true },
      { k: 'who', l: 'Responsable', type: 'select', opts: whoOptions(), half: true },
      { k: 'cat', l: 'Thème (choisissez ou tapez un nouveau)', list: taskCats() },
      { k: 'months', l: 'Mois avant le mariage', type: 'number', step: '0.1', half: true },
      { k: 'dueDate', l: 'ou date précise', type: 'date', half: true },
      { k: 'vis', l: 'Visible par', type: 'select', opts: REF.visibility },
      { k: 'notes', l: 'Notes', type: 'textarea' },
      { k: 'subtasks', l: 'Sous-tâches', type: 'checklist' },
      ...(blockers(t).length ? [{ info: '🔒 Bloquée tant que ces étapes ne sont pas validées : ' + blockers(t).map((x) => x.title).join(' · ') }] : []),
      { k: 'dependsOn', l: 'Bloquée tant que ces étapes ne sont pas validées (optionnel)', type: 'multi', opts: V('tasks').filter((x) => x.id !== t.id).sort((a, b) => effMonths(b) - effMonths(a)).map((x) => [x.id, x.title]) },
      ...(t.cat === 'Administratif' ? [{ link: 'https://www.service-public.fr/particuliers/vosdroits/F930', label: '🔗 Démarches officielles du mariage (service-public.fr)' }] : []),
    ],
    onSave: (v) => Store.upsert('tasks', { ...t, ...v, months: num(v.months), done: v.status === 'done' }),
    onDelete: isNew ? null : () => Store.remove('tasks', t.id),
    saveAndNew: isNew ? () => taskForm() : null,
    thread: isNew ? null : 'tasks:' + t.id,
  });
}

function pickStatus(col, id) {
  const it = find(col, id);
  openChoice({
    title: it.title, options: REF.taskStatus, current: it.status || 'todo',
    onPick: (k) => Store.upsert(col, { ...it, status: k, done: k === 'done' }),
  });
}

/* ---------- Invités ---------- */
function guestName(g) { return `${g.first || ''} ${g.last || ''}`.trim() || 'Sans nom'; }

const isChild = (g) => !!g.type && g.type !== 'Adulte';
const hasAge = (g) => g.age !== '' && g.age != null;
function ageText(g) {
  if (!hasAge(g)) return isChild(g) ? g.type.toLowerCase() : '';
  const a = num(g.age);
  return a < 1 ? 'moins d\'1 an' : `${a} an${a >= 2 ? 's' : ''}`;
}
const parentsOf = (c) => (c.parents || []).map((id) => find('guests', id)).filter(Boolean);
const childrenOf = (g) => S().guests.filter((c) => (c.parents || []).includes(g.id));
/* Tranches utiles pour le traiteur (menu enfant) et l'animation */
function kidBand(g) {
  const a = hasAge(g) ? num(g.age) : g.type === 'Bébé' ? 1 : 6;
  return a < 3 ? 'Bébés (0-2 ans)' : a < 12 ? 'Enfants (3-11 ans)' : 'Ados (12-17 ans)';
}

function guestRow(g) {
  const side = g.side === 'p1' ? names().p1 : g.side === 'p2' ? names().p2 : '';
  const table = g.table ? S().tables.find((t) => t.id === g.table) : null;
  const child = isChild(g);
  const par = child ? parentsOf(g) : [];
  const kids = child ? [] : childrenOf(g);
  const info = child
    ? [par.length ? 'Enfant de ' + par.map((p) => p.first).join(' & ') : 'Enfant', ageText(g)]
    : [side, partnerOf(g) ? '💑 avec ' + partnerOf(g).first : '', kids.length ? `👶 ${kids.length} enfant${kids.length > 1 ? 's' : ''}${kids.some(hasAge) ? ' (' + kids.map((k) => hasAge(k) ? ageText(k) : '?').join(', ') + ')' : ''}` : ''];
  const sel = ui.guests.sel;
  const on = sel && sel.has(g.id);
  return `<div class="row ${child ? 'child' : ''} ${on ? 'selected' : ''}" data-a="${sel ? 'gsel-toggle' : 'edit-guest'}" data-id="${g.id}">
    ${sel ? `<span class="gcheck ${on ? 'on' : ''}"></span>` : `<div class="avatar ${g.side || ''} ${child ? 'kid' : ''}">${child ? '👶' : esc((g.first || '?')[0].toUpperCase())}</div>`}
    <div class="grow"><b>${esc(guestName(g))}</b>
      <small>${[...info, g.diet && g.diet !== 'Aucun' ? g.diet : '', table ? table.name : ''].filter(Boolean).map(esc).join(' · ')}</small></div>
    ${sel ? `<span class="rsvp ${g.rsvp}">${label(REF.rsvp, g.rsvp)}</span>` : `<button class="rsvp ${g.rsvp}" data-a="cycle-rsvp" data-id="${g.id}">${label(REF.rsvp, g.rsvp)}</button>`}</div>`;
}

function viewGuests() {
  const f = ui.guests; const all = S().guests;
  const st = (r) => all.filter((g) => g.rsvp === r).length;
  const yes = all.filter((g) => g.rsvp === 'yes');
  const kids = yes.filter(isChild).length;
  const bands = {};
  yes.filter(isChild).forEach((g) => { const b = kidBand(g); bands[b] = (bands[b] || 0) + 1; });
  const target = num(S().settings.guestTarget);
  const diets = {};
  yes.filter((g) => g.diet && g.diet !== 'Aucun').forEach((g) => { diets[g.diet] = (diets[g.diet] || 0) + 1; });

  let list = all;
  if (f.filter === 'kids') list = list.filter(isChild);
  else if (f.filter !== 'all') list = list.filter((g) => g.rsvp === f.filter);
  if (f.side) list = list.filter((g) => g.side === f.side);
  if (f.q) { const q = f.q.toLowerCase(); list = list.filter((g) => (guestName(g) + ' ' + (g.group || '')).toLowerCase().includes(q)); }
  list = [...list].sort((a, b) => guestName(a).localeCompare(guestName(b)));
  const groups = {};
  const seen = new Set();
  const inList = new Set(list.map((g) => g.id));
  const place = (g, key) => {
    if (seen.has(g.id)) return;
    seen.add(g.id);
    const k = key || g.group || 'Sans groupe';
    (groups[k] = groups[k] || []).push(g);
    if (f.filter !== 'kids') {
      const pt = g.partner && list.find((x) => x.id === g.partner && !isChild(x));
      if (pt) place(pt, k);
      list.filter((c) => (c.parents || []).includes(g.id)).forEach((c) => place(c, k));
    }
  };
  list.filter((g) => f.filter === 'kids' || !(g.parents || []).some((p) => inList.has(p))).forEach((g) => place(g));
  list.forEach((g) => place(g));
  ui.guests.visible = list.map((g) => g.id);
  ui.guests.groupView = Object.fromEntries(Object.entries(groups).map(([k, gs]) => [k, gs.map((g) => g.id)]));

  const followUp = {
    std: all.filter((g) => !g.saveDate).length,
    inv: all.filter((g) => !g.invitation).length,
    thanks: all.filter((g) => g.gift && !g.thanks).length,
  };

  return `
  <div class="stats">
    <div><b>${all.length}</b><small>invités${target ? ' / ' + target : ''}</small></div>
    <div class="ok"><b>${st('yes')}</b><small>confirmés</small></div>
    <div class="wait"><b>${st('pending')}</b><small>en attente</small></div>
    <div class="ko"><b>${st('no')}</b><small>déclinés</small></div>
  </div>
  <details class="card mini fold"><summary>Détails pour le traiteur &amp; suivi des envois</summary>
    <div class="split"><span>Adultes confirmés</span><b>${yes.length - kids}</b></div>
    <div class="split"><span>Enfants confirmés</span><b>${kids}</b></div>
    ${Object.entries(bands).sort().map(([b, n]) => `<div class="split sub"><span>↳ ${b}</span><b>${n}</b></div>`).join('')}
    ${REF.guestEvents.map((e) => { const ev = yes.filter((g) => (g.events || []).includes(e)); const k = ev.filter((g) => g.type !== 'Adulte').length;
      return `<div class="split"><span>${e}</span><b>${ev.length - k} adultes · ${k} enfants</b></div>`; }).join('')}
    ${Object.keys(diets).length ? `<div class="split"><span>Régimes (pour le traiteur)</span><b>${Object.entries(diets).map(([k, v]) => `${v} ${esc(k.toLowerCase())}`).join(', ')}</b></div>` : ''}
    <div class="split"><span>Save-the-date à envoyer</span><b>${followUp.std}</b></div>
    <div class="split"><span>Faire-part à envoyer</span><b>${followUp.inv}</b></div>
    <div class="split"><span>Remerciements à envoyer</span><b>${followUp.thanks}</b></div>
    ${guestLogistics(yes)}
  </details>
  <input class="search" type="search" placeholder="Rechercher un invité ou un groupe…" value="${esc(f.q)}" data-c="gq">
  <div class="chips">
    ${[['all', 'Tous'], ['yes', 'Confirmés'], ['pending', 'En attente'], ['no', 'Déclinés'], ['kids', '👶 Enfants']].map(([k, l]) => `<button class="pill ${f.filter === k ? 'on' : ''}" data-a="gf" data-v="${k}">${l}</button>`).join('')}
  </div>
  <div class="filters">
    <select data-c="gside"><option value="">Tous les côtés</option>${sideOptions().map(([k, l]) => `<option value="${k}" ${f.side === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    <button class="btn ghost sm" data-a="export-guests">Exporter (CSV)</button>
    ${all.length ? `<button class="btn sm ${f.sel ? '' : 'ghost'}" data-a="gsel-mode">${f.sel ? 'Terminer' : '☑ Sélectionner'}</button>` : ''}
  </div>
  ${Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0])).map(([gname, gs]) => {
    const nSel = f.sel ? gs.filter((g) => f.sel.has(g.id)).length : 0;
    return `<h2 class="h gh">${f.sel ? `<button class="gcheck ${nSel === gs.length ? 'on' : nSel ? 'half' : ''}" data-a="gsel-group" data-g="${esc(gname)}" aria-label="Cocher tout le groupe"></button>` : ''}
      <span class="gname">${esc(gname)}</span> <small>${gs.length}</small>
      <button class="link gren" data-a="group-rename" data-g="${esc(gname)}" aria-label="Renommer le groupe">✎</button></h2>
      <div class="list">${gs.map(guestRow).join('')}</div>`;
  }).join('')
    || empty(all.length ? 'Aucun invité ne correspond.' : 'Ajoutez vos premiers invités avec le bouton +.')}
  ${f.sel ? `<div class="selbar">
    <span><b>${f.sel.size}</b> sélectionné${f.sel.size > 1 ? 's' : ''}</span>
    <button class="link" data-a="gsel-all">${list.every((g) => f.sel.has(g.id)) && list.length ? 'Tout décocher' : 'Tout cocher'}</button>
    <button class="btn sm" data-a="gsel-actions" ${f.sel.size ? '' : 'disabled'}>Actions</button>
  </div>` : ''}
  `;
}

function guestForm(g, preset = {}) {
  const isNew = !g;
  g = g || { first: '', last: '', side: 'both', group: ui.lastGroup || '', type: 'Adulte', rsvp: 'pending', events: [...REF.guestEvents], diet: 'Aucun', age: '', parents: [], ...preset };
  const adults = S().guests.filter((x) => x.id !== g.id && !isChild(x)).sort((a, b) => guestName(a).localeCompare(guestName(b)));
  const save = (v) => {
    const out = { ...g, ...v, seat: v.table === g.table ? g.seat ?? '' : '' };
    if (hasAge(out) && num(out.age) < 18 && out.type === 'Adulte') out.type = num(out.age) < 3 ? 'Bébé' : 'Enfant';
    if ((out.parents || []).length && out.type === 'Adulte' && !hasAge(out)) out.type = 'Enfant';
    if (!isChild(out)) { out.age = ''; out.parents = []; } else out.partner = '';
    ui.lastGroup = out.group;
    const prev = g.partner || '';
    const saved = Store.upsert('guests', out);
    linkPartner(saved, prev);
    return saved;
  };
  const groups = guestGroups();
  openForm({
    title: isNew ? 'Nouvel invité' : guestName(g),
    value: g,
    fields: [
      { k: 'first', l: 'Prénom', req: true, half: true },
      { k: 'last', l: 'Nom', half: true },
      { k: 'side', l: 'Côté', type: 'select', opts: sideOptions(), half: true },
      { k: 'type', l: 'Adulte / enfant', type: 'select', opts: REF.guestTypes, half: true },
      { k: 'age', l: 'Âge de l\'enfant (le jour J)', type: 'number', half: true },
      { k: 'parents', l: 'Enfant de (parents invités)', type: 'multi', opts: adults.map((x) => [x.id, guestName(x)]) },
      { k: 'partner', l: 'Conjoint(e) / partenaire', type: 'select', opts: [['', '— Aucun —'], ...adults.map((x) => [x.id, guestName(x) + (x.partner && x.partner !== g.id && find('guests', x.partner) ? ' (déjà en couple)' : '')])] },
      { k: 'group', l: 'Groupe / foyer', type: 'combo', opts: groups, newLabel: '➕ Créer un nouveau groupe…', placeholder: 'Nom du nouveau groupe (ex. Famille Martin)' },
      { k: 'rsvp', l: 'Réponse', type: 'select', opts: REF.rsvp },
      { k: 'events', l: 'Invité à', type: 'checks', opts: REF.guestEvents },
      { k: 'diet', l: 'Régime alimentaire', type: 'select', opts: REF.diets, half: true },
      { k: 'meal', l: 'Menu choisi', type: 'select', opts: REF.meals, half: true },
      { sep: 'Logistique' },
      { k: 'needsLodging', l: 'Cherche un hébergement', type: 'check' },
      { k: 'lodging', l: 'Hébergement attribué (lieu, chambre)', half: true },
      { k: 'shuttle', l: 'Navette', type: 'select', opts: REF.shuttles, half: true },
      { sep: 'Placement' },
      { k: 'flags', l: 'Contraintes', type: 'checks', opts: REF.seatFlags },
      { k: 'with', l: 'À placer avec (même table)', type: 'multi', opts: S().guests.filter((x) => x.id !== g.id).map((x) => [x.id, guestName(x)]) },
      { k: 'table', l: 'Table', type: 'select', opts: [['', '— Non placé —'], ...S().tables.map((t) => [t.id, t.name])] },
      { k: 'avoid', l: 'À éloigner de (incompatibilités)', type: 'multi', opts: S().guests.filter((x) => x.id !== g.id).map((x) => [x.id, guestName(x)]) },
      { k: 'phone', l: 'Téléphone', type: 'tel', half: true },
      { k: 'email', l: 'E-mail', type: 'email', half: true },
      { k: 'address', l: 'Adresse postale (faire-part)', type: 'textarea' },
      { sep: 'Suivi' },
      { k: 'saveDate', l: 'Save-the-date envoyé', type: 'check' },
      { k: 'invitation', l: 'Faire-part envoyé', type: 'check' },
      { k: 'gift', l: 'Cadeau reçu' },
      { k: 'thanks', l: 'Remerciement envoyé', type: 'check' },
      { k: 'notes', l: 'Notes', type: 'textarea' },
    ],
    onSave: (v) => { save(v); },
    onDelete: isNew ? null : () => {
      const p = g.partner && find('guests', g.partner);
      if (p && p.partner === g.id) Store.upsert('guests', { ...p, partner: '' });
      Store.remove('guests', g.id);
    },
    saveAndNew: isNew ? () => guestForm() : null,
    extras: [isChild(g) || partnerOf(g) ? null : {
      label: '💑 Ajouter son conjoint / sa conjointe',
      fn: (v) => {
        const p = save(v);
        if (isChild(p) || partnerOf(p)) return;
        setTimeout(() => guestForm(null, { last: p.last, side: p.side, group: p.group, rsvp: p.rsvp, events: p.events, type: 'Adulte', partner: p.id }), 300);
      },
    }],
    extra: isChild(g) ? null : {
      label: '👶 Ajouter un enfant de cet invité',
      fn: (v) => {
        const p = save(v);
        if (isChild(p)) return;
        const other = partnerOf(p) ? [p.partner] : S().guests.filter((x) => x.id !== p.id && !isChild(x) && x.last && x.last === p.last && x.group === p.group).slice(0, 1).map((x) => x.id);
        setTimeout(() => guestForm(null, { last: p.last, side: p.side, group: p.group, rsvp: p.rsvp, events: p.events, type: 'Enfant', parents: [p.id, ...other] }), 300);
      },
    },
  });
}

const partnerOf = (g) => (g && g.partner ? find('guests', g.partner) : null);

/* Lien de couple toujours réciproque : A ↔ B */
function linkPartner(saved, prev) {
  const updates = [];
  if (prev && prev !== saved.partner) {
    const old = find('guests', prev);
    if (old && old.partner === saved.id) updates.push({ ...old, partner: '' });
  }
  if (saved.partner) {
    const p = find('guests', saved.partner);
    if (p && p.partner !== saved.id) {
      const ex = p.partner && find('guests', p.partner);
      if (ex && ex.id !== saved.id && ex.partner === p.id) updates.push({ ...ex, partner: '' });
      updates.push({ ...p, partner: saved.id });
    }
  }
  if (updates.length) Store.upsertMany('guests', updates);
}

function guestGroups() {
  return [...new Set(S().guests.map((x) => x.group).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function renameGroup(name) {
  const members = S().guests.filter((g) => (g.group || 'Sans groupe') === name);
  const next = (prompt(`Nouveau nom du groupe « ${name} » (${members.length} invité${members.length > 1 ? 's' : ''}) :`, name === 'Sans groupe' ? '' : name) || '').trim();
  if (!next || next === name) return;
  const merge = guestGroups().includes(next) ? ` Il sera fusionné avec le groupe existant « ${next} ».` : '';
  if (merge && !confirm(`Renommer « ${name} » en « ${next} » ?${merge}`)) return;
  Store.upsertMany('guests', members.map((g) => ({ ...g, group: next })));
  toast(`Groupe renommé en « ${next} »`);
}

const BULK_ACTIONS = [
  ['std1', '✉️ Save-the-date envoyé'], ['std0', '✉️ Save-the-date pas encore envoyé'],
  ['inv1', '💌 Faire-part envoyé'], ['inv0', '💌 Faire-part pas encore envoyé'],
  ['evAdd', '📅 Inviter à un événement…'], ['evDel', '📅 Retirer d\'un événement…'],
  ['rsvp', '✅ Changer la réponse…'], ['group', '👥 Changer de groupe…'], ['side', '↔️ Changer de côté…'],
  ['thx1', '🙏 Remerciement envoyé'], ['del', '🗑️ Supprimer les invités sélectionnés'],
];

function bulkGuests() {
  const ids = [...ui.guests.sel];
  const n = ids.length;
  const apply = (fn, msg) => {
    const items = ids.map((id) => find('guests', id)).filter(Boolean).map((g) => fn({ ...g }));
    Store.upsertMany('guests', items);
    toast(`${msg} · ${items.length} invité${items.length > 1 ? 's' : ''}`);
  };
  const pick = (title, options, fn) => openChoice({ title, options, dots: false, onPick: fn });
  pick(`${n} invité${n > 1 ? 's' : ''} sélectionné${n > 1 ? 's' : ''}`, BULK_ACTIONS, (k) => {
    if (k === 'std1') apply((g) => ({ ...g, saveDate: true }), 'Save-the-date envoyé');
    if (k === 'std0') apply((g) => ({ ...g, saveDate: false }), 'Save-the-date à envoyer');
    if (k === 'inv1') apply((g) => ({ ...g, invitation: true }), 'Faire-part envoyé');
    if (k === 'inv0') apply((g) => ({ ...g, invitation: false }), 'Faire-part à envoyer');
    if (k === 'thx1') apply((g) => ({ ...g, thanks: true }), 'Remerciement envoyé');
    if (k === 'evAdd') pick('Inviter à…', REF.guestEvents.map((e) => [e, e]), (e) => apply((g) => ({ ...g, events: [...new Set([...(g.events || []), e])] }), `Invités à : ${e}`));
    if (k === 'evDel') pick('Retirer de…', REF.guestEvents.map((e) => [e, e]), (e) => apply((g) => ({ ...g, events: (g.events || []).filter((x) => x !== e) }), `Retirés de : ${e}`));
    if (k === 'rsvp') pick('Réponse', REF.rsvp, (r) => apply((g) => ({ ...g, rsvp: r }), `Réponse : ${label(REF.rsvp, r)}`));
    if (k === 'side') pick('Côté', sideOptions(), (sd) => apply((g) => ({ ...g, side: sd }), 'Côté modifié'));
    if (k === 'group') {
      pick('Changer de groupe', [...guestGroups().map((x) => [x, x]), ['__new', '➕ Créer un nouveau groupe…'], ['__none', '— Aucun groupe —']], (grp) => {
        const name = grp === '__new' ? (prompt('Nom du nouveau groupe :') || '').trim() : grp === '__none' ? '' : grp;
        if (grp === '__new' && !name) return;
        apply((g) => ({ ...g, group: name }), name ? `Groupe : ${name}` : 'Groupe retiré');
      });
    }
    if (k === 'del' && confirm(`Supprimer définitivement ${n} invité${n > 1 ? 's' : ''} ?`)) {
      Store.removeMany('guests', ids); ui.guests.sel = new Set(); render(); toast(`${n} invité${n > 1 ? 's' : ''} supprimé${n > 1 ? 's' : ''}`);
    }
  });
}

function exportGuests() {
  const cols = ['Prénom', 'Nom', 'Côté', 'Groupe', 'Menu', 'Navette', 'Hébergement', 'Contraintes', 'Conjoint(e)', 'Adulte / enfant', 'Âge', 'Enfant de', 'Réponse', 'Invité à', 'Régime', 'Table', 'Téléphone', 'E-mail', 'Adresse', 'Notes'];
  const rows = S().guests.map((g) => [g.first, g.last, label(sideOptions(), g.side), g.group, g.meal, g.shuttle, g.lodging || (g.needsLodging ? 'à trouver' : ''), (g.flags || []).join(', '), partnerOf(g) ? guestName(partnerOf(g)) : '', g.type, hasAge(g) ? num(g.age) : '', parentsOf(g).map(guestName).join(' & '), label(REF.rsvp, g.rsvp),
    (g.events || []).join(', '), g.diet, (S().tables.find((t) => t.id === g.table) || {}).name, g.phone, g.email, g.address, g.notes]);
  const csv = [cols, ...rows].map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
  download('invites.csv', '﻿' + csv, 'text/csv');
}

function download(name, content, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---------- Budget ---------- */
const engaged = (e) => num(e.actual) || num(e.estimated);

/* Répartition cible : celle du wedding planner, ou la vôtre si vous l'avez personnalisée */
const customSplit = () => (S().settings.budgetSplit || []).filter((x) => x && x.name);
function budgetCatList() {
  const custom = customSplit();
  const pctOf = (name, def) => { const c = custom.find((x) => x.name === name); return c ? num(c.pct) : custom.length ? 0 : def; };
  const list = REF.budgetCats.map((c) => ({ name: c.name, pct: pctOf(c.name, c.pct), reco: c.pct }));
  custom.filter((x) => !list.some((c) => c.name === x.name)).forEach((x) => list.push({ name: x.name, pct: num(x.pct), reco: 0 }));
  [...new Set(S().expenses.map((e) => e.cat).filter(Boolean))].filter((n) => !list.some((c) => c.name === n))
    .forEach((name) => list.push({ name, pct: 0, reco: 0 }));
  return list;
}

function splitForm() {
  const cats = budgetCatList(); const total = num(S().settings.budget);
  const value = {}; cats.forEach((c, i) => { value['p' + i] = c.pct || ''; });
  openForm({
    title: 'Répartition du budget',
    value,
    fields: [
      { sep: `Pourcentage du budget par poste${total ? ' (sur ' + money(total) + ')' : ''}` },
      ...cats.map((c, i) => ({ k: 'p' + i, l: c.name, hint: c.reco ? `conseillé ${c.reco} %` : 'poste ajouté', type: 'inline', unit: '%', step: '0.5' })),
      { sep: 'Ajouter un poste' },
      { k: 'newName', l: 'Nom du poste', half: true },
      { k: 'newPct', l: 'Pourcentage', type: 'number', step: '0.5', half: true },
    ],
    onSave: (v) => {
      const used = new Set(S().expenses.map((e) => e.cat));
      const split = cats.map((c, i) => ({ name: c.name, pct: num(v['p' + i]) }))
        .filter((x) => x.pct > 0 || REF.budgetCats.some((c) => c.name === x.name) || used.has(x.name));
      if (v.newName) split.push({ name: v.newName, pct: num(v.newPct) });
      Store.setSettings({ budgetSplit: split });
      const sum = split.reduce((a, x) => a + x.pct, 0);
      toast(Math.round(sum * 10) / 10 === 100 ? 'Répartition enregistrée ✓' : `Répartition enregistrée — total ${Math.round(sum * 10) / 10} % (au lieu de 100 %)`);
    },
    extra: customSplit().length ? { label: '↺ Revenir à la répartition conseillée', fn: () => { Store.setSettings({ budgetSplit: [] }); toast('Répartition conseillée rétablie'); } } : null,
  });
  /* Total recalculé pendant la saisie */
  const form = $('#sheet form');
  const box = document.createElement('div'); box.className = 'split-total';
  form.querySelector('.sheet-body').prepend(box);
  const upd = () => {
    const sum = Math.round([...form.querySelectorAll('input[name^="p"]'), form.elements.newPct].reduce((a, i) => a + num(i.value), 0) * 10) / 10;
    box.className = 'split-total ' + (sum === 100 ? 'ok' : 'ko');
    box.innerHTML = `Total : <b>${sum} %</b>${sum === 100 ? ' ✓' : sum < 100 ? ` — reste ${Math.round((100 - sum) * 10) / 10} % à répartir` : ` — ${Math.round((sum - 100) * 10) / 10} % de trop`}${total ? ` · ${money(total * sum / 100)}` : ''}`;
  };
  form.addEventListener('input', upd); upd();
}

function budgetTotals() {
  const ex = S().expenses;
  const committed = ex.reduce((a, e) => a + engaged(e), 0);
  const paid = ex.reduce((a, e) => a + num(e.paid), 0);
  return { committed, paid, toPay: committed - paid, estimated: ex.reduce((a, e) => a + num(e.estimated), 0) };
}

function expenseRow(e) {
  const tot = engaged(e); const p = num(e.paid);
  const stat = p >= tot && tot > 0 ? ['paid', 'Soldé'] : p > 0 ? ['part', 'Acompte ' + money(p)] : ['due', 'À payer'];
  const late = e.due && p < tot && new Date(e.due) < today();
  return `<div class="row" data-a="edit-expense" data-id="${e.id}">
    <div class="grow"><b>${esc(e.label)}</b><small>${esc(e.cat)}${e.due ? ' · ' + (late ? '<span class="late">échu le </span>' : 'échéance ') + fdate(e.due) : ''}</small></div>
    <div class="amount"><b>${money(tot)}</b><span class="st ${stat[0]}">${stat[1]}</span></div></div>`;
}

function viewBudget() {
  const s = S().settings; const total = num(s.budget); const t = budgetTotals();
  const tab = ui.budget.tab; const ex = S().expenses;
  const head = `
  <div class="card budget-head">
    <div class="split"><span>Budget total</span><button class="link" data-a="edit-settings">${total ? money(total) : 'Définir'}</button></div>
    <b class="big ${total && t.committed > total ? 'neg' : ''}">${total ? money(total - t.committed) : money(t.committed)}</b>
    <small>${total ? (t.committed > total ? 'de dépassement' : 'restant à engager') : 'engagés'}</small>
    ${bar(pct(t.committed, total), t.committed > total ? 'neg' : '')}
    <div class="trio"><div><small>Engagé</small><b>${money(t.committed)}</b></div><div><small>Payé</small><b>${money(t.paid)}</b></div><div><small>Reste à payer</small><b>${money(t.toPay)}</b></div></div>
    <div class="split small budget-extra"><span>Prévu (estimations) <b>${money(t.estimated)}</b></span><span>Par invité <b>${guestCount() ? money(t.committed / guestCount()) : '—'}</b></span></div>
  </div>
  <div class="chips">${[['overview', 'Par poste'], ['list', 'Dépenses'], ['due', 'Échéancier'], ['who', 'Financement']].map(([k, l]) => `<button class="pill ${tab === k ? 'on' : ''}" data-a="bt" data-v="${k}">${l}</button>`).join('')}</div>`;

  let body = '';
  if (tab === 'overview') {
    const cats = budgetCatList(); const sum = Math.round(cats.reduce((a, c) => a + c.pct, 0) * 10) / 10;
    body = `<div class="split small split-head"><span class="muted">${customSplit().length ? 'Comparaison avec <b>votre</b> répartition' : 'Comparaison avec la répartition conseillée par un wedding planner'}</span>
      <button class="link" data-a="edit-split">Modifier</button></div>
      ${sum !== 100 ? `<p class="warn small">Total de la répartition : ${sum} % — ${sum < 100 ? (100 - sum) + ' % non attribués' : (sum - 100) + ' % de trop'}.</p>` : ''}
      <div class="card">` + cats.map((c) => {
      const spent = ex.filter((e) => e.cat === c.name).reduce((a, e) => a + engaged(e), 0);
      const reco = total * c.pct / 100;
      if (!spent && !reco) return '';
      return `<div class="catline"><span>${esc(c.name)} <em class="pct">${c.pct ? c.pct + ' %' : ''}</em></span><small>${money(spent)}${reco ? ' / ' + money(reco) : ''}</small>${bar(pct(spent, reco || spent), reco && spent > reco ? 'neg thin' : 'thin')}</div>`;
    }).join('') + '</div>';
  } else if (tab === 'list') {
    const groups = {};
    ex.forEach((e) => { (groups[e.cat] = groups[e.cat] || []).push(e); });
    body = Object.entries(groups).map(([c, es]) => `<h2 class="h">${esc(c)} <small>${money(es.reduce((a, e) => a + engaged(e), 0))}</small></h2><div class="list">${es.map(expenseRow).join('')}</div>`).join('')
      || empty('Aucune dépense. Ajoutez-en avec + ou depuis un prestataire.');
  } else if (tab === 'due') {
    const due = ex.filter((e) => num(e.paid) < engaged(e)).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
    body = `<div class="list">${due.map(expenseRow).join('') || empty('Rien à payer pour le moment.')}</div>`;
  } else {
    const by = {};
    ex.forEach((e) => { const k = e.payer || 'Non défini'; by[k] = (by[k] || 0) + engaged(e); });
    body = `<p class="muted small">Qui finance quoi (renseignez « payé par » dans chaque dépense).</p><div class="card">${Object.entries(by).map(([k, v]) => `<div class="split"><span>${esc(k)}</span><b>${money(v)}</b></div>`).join('') || '<p class="muted">Aucune dépense.</p>'}</div>`;
  }
  return head + body;
}

function expenseForm(e) {
  const isNew = !e;
  e = e || { label: '', cat: REF.budgetCats[0].name, estimated: '', actual: '', paid: '', due: '', payer: '', vendor: '' };
  const n = names();
  openForm({
    title: isNew ? 'Nouvelle dépense' : 'Dépense',
    value: e,
    fields: [
      { k: 'label', l: 'Libellé', req: true },
      { k: 'cat', l: 'Poste (choisissez ou tapez un nouveau)', list: budgetCatList().map((c) => c.name), req: true },
      { k: 'vendor', l: 'Prestataire lié', type: 'select', opts: [['', '—'], ...S().vendors.map((v) => [v.id, v.name])] },
      { k: 'estimated', l: 'Estimé (€)', type: 'number', half: true },
      { k: 'actual', l: 'Montant réel (€)', type: 'number', half: true },
      { k: 'paid', l: 'Déjà payé (€)', type: 'number', half: true },
      { k: 'due', l: 'Prochaine échéance', type: 'date', half: true },
      { k: 'payer', l: 'Payé par', list: [n.p1, n.p2, 'Les deux', 'Parents ' + n.p1, 'Parents ' + n.p2] },
      { k: 'notes', l: 'Notes', type: 'textarea' },
    ],
    onSave: (v) => Store.upsert('expenses', { ...e, ...v }),
    onDelete: isNew ? null : () => Store.remove('expenses', e.id),
  });
}

/* ---------- Prestataires ---------- */
const BOOKED = ['booked', 'deposit', 'paid'];
function viewVendors() {
  if (ui.vendors.mode === 'compare') return vendorCompareView();
  const f = ui.vendors.filter;
  let list = S().vendors;
  if (f === 'booked') list = list.filter((v) => BOOKED.includes(v.status));
  else if (f === 'progress') list = list.filter((v) => !BOOKED.includes(v.status) && v.status !== 'rejected');
  const groups = {};
  list.forEach((v) => { (groups[v.cat] = groups[v.cat] || []).push(v); });
  const all = S().vendors;
  const covered = new Set(all.filter((v) => BOOKED.includes(v.status)).map((v) => v.cat));
  const essentials = ['Lieu de réception', 'Traiteur', 'Photographe', 'DJ / Musiciens', 'Fleuriste', 'Coiffure & maquillage', 'Alliances', 'Pâtissier', 'Faire-part / papeterie'];
  const missing = essentials.filter((c) => !covered.has(c));

  return `
  ${missing.length ? `<div class="tip"><b>Encore à réserver</b><p>${missing.map(esc).join(' · ')}</p></div>` : '<div class="tip"><b>Tous les prestataires essentiels sont réservés 🎉</b></div>'}
  <div class="chips">${[['all', 'Tous'], ['progress', 'En cours'], ['booked', 'Réservés']].map(([k, l]) => `<button class="pill ${f === k ? 'on' : ''}" data-a="vf" data-v="${k}">${l}</button>`).join('')}<button class="pill" data-a="vcompare">⚖️ Comparer les devis</button></div>
  ${[...new Set([...REF.vendorCats, ...Object.keys(groups)])].filter((c) => groups[c]).map((c) => `<h2 class="h">${esc(c)} <small>${groups[c].length}</small></h2><div class="list">${groups[c].map(vendorRow).join('')}</div>`).join('')
    || empty('Ajoutez les prestataires que vous contactez pour les comparer et suivre vos réservations.')}`;
}

function vendorRow(v) {
  return `<div class="row ${v.status === 'rejected' ? 'dim' : ''}" data-a="edit-vendor" data-id="${v.id}">
    <div class="grow"><b>${esc(v.name)}${v.rating ? ' <span class="stars">' + '★'.repeat(+v.rating) + '</span>' : ''}</b>
      <small>${[v.price ? money(v.price) : '', v.contact, v.meeting ? 'RDV ' + fdate(v.meeting) : '', docsOf(v).length ? '📎 ' + docsOf(v).length + ' document' + (docsOf(v).length > 1 ? 's' : '') : ''].filter(Boolean).map(esc).join(' · ')}</small></div>
    ${v.phone ? `<a class="icbtn" href="tel:${esc(v.phone)}" data-stop>${icon('phone')}</a>` : ''}
    <span class="st v-${v.status}">${label(REF.vendorStatus, v.status)}</span></div>`;
}

function vendorForm(v) {
  const isNew = !v;
  v = v || { name: '', cat: REF.vendorCats[0], status: 'idea' };
  const hasExpense = !isNew && S().expenses.some((e) => e.vendor === v.id);
  openForm({
    title: isNew ? 'Nouveau prestataire' : v.name,
    value: v,
    fields: [
      { k: 'name', l: 'Nom', req: true },
      { k: 'cat', l: 'Catégorie', list: [...new Set([...REF.vendorCats, ...S().vendors.map((x) => x.cat)])], half: true, req: true },
      { k: 'status', l: 'Statut', type: 'select', opts: REF.vendorStatus, half: true },
      { k: 'price', l: 'Prix du devis (€)', type: 'number', half: true },
      { k: 'rating', l: 'Coup de cœur', type: 'select', opts: [['', '—'], ['1', '★'], ['2', '★★'], ['3', '★★★'], ['4', '★★★★'], ['5', '★★★★★']], half: true },
      { k: 'contact', l: 'Contact' },
      { k: 'phone', l: 'Téléphone', type: 'tel', half: true },
      { k: 'email', l: 'E-mail', type: 'email', half: true },
      { k: 'website', l: 'Site / Instagram', type: 'url' },
      { k: 'meeting', l: 'Prochain RDV', type: 'date' },
      { sep: 'Devis : ce qui est compris' },
      { k: 'included', l: 'Inclus', type: 'textarea', rows: 2 },
      { k: 'excluded', l: 'Non inclus / en option', type: 'textarea', rows: 2 },
      { sep: 'Le jour J' },
      { k: 'arrival', l: 'Heure d\'arrivée', type: 'time', half: true },
      { k: 'referent', l: 'Accueilli par', half: true },
      { sep: 'Contrat & échéances' },
      { k: 'deposit', l: 'Acompte (€)', type: 'number', half: true },
      { k: 'depositDue', l: 'Date de l\'acompte', type: 'date', half: true },
      { k: 'balanceDue', l: 'Date du solde', type: 'date', half: true },
      { k: 'headcountDue', l: 'Nb de couverts à donner le', type: 'date', half: true },
      { k: 'contract', l: 'Lien vers le contrat / devis', type: 'url' },
      { k: 'cancel', l: 'Conditions d\'annulation', type: 'textarea', rows: 2 },
      { k: 'docs', l: 'Documents (devis, contrat, factures) : une ligne par document « Nom | lien »', type: 'textarea', rows: 3 },
      { k: 'notes', l: 'Notes (inclus, options, impressions…)', type: 'textarea' },
    ],
    onSave: (val) => Store.upsert('vendors', { ...v, ...val }),
    onDelete: isNew ? null : () => Store.remove('vendors', v.id),
    extra: isNew || hasExpense ? null : {
      label: 'Ajouter au budget',
      fn: (val) => {
        const saved = Store.upsert('vendors', { ...v, ...val });
        Store.upsert('expenses', {
          id: uid(), label: saved.name, cat: REF.vendorToBudget[saved.cat] || 'Imprévus', vendor: saved.id,
          estimated: saved.price || '', actual: BOOKED.includes(saved.status) ? saved.price || '' : '', paid: '', due: '', payer: '',
        });
        toast('Ajouté au budget');
      },
    },
  });
}

/* ---------- Cortège & témoins ---------- */
function viewParty() {
  const list = S().party;
  return list.map((p) => {
    const ms = p.missions || []; const d = ms.filter((m) => m.done).length;
    return `<div class="card person">
      <div class="person-h" data-a="edit-party" data-id="${p.id}">
        <div class="avatar ${p.side || ''}">${esc((p.name || '?')[0].toUpperCase())}</div>
        <div class="grow"><b>${esc(p.name)}</b><small>${esc(p.role)}${p.side && p.side !== 'both' ? ' · ' + esc(label(sideOptions(), p.side)) : ''}</small></div>
        ${p.phone ? `<a class="icbtn" href="tel:${esc(p.phone)}" data-stop>${icon('phone')}</a>` : ''}
        ${p.email ? `<a class="icbtn" href="mailto:${esc(p.email)}" data-stop>${icon('mail')}</a>` : ''}
      </div>
      ${ms.length ? `<div class="split small"><span>Missions</span><span>${d}/${ms.length}</span></div>${bar(pct(d, ms.length), 'thin')}` : ''}
      <ul class="missions">${ms.map((m, i) => `<li class="${m.done ? 'done' : ''}"><button class="check sm ${m.done ? 'on' : ''}" data-a="toggle-mission" data-id="${p.id}" data-i="${i}"></button><span>${esc(m.text)}</span><button class="x" data-a="del-mission" data-id="${p.id}" data-i="${i}">×</button></li>`).join('')}</ul>
      <button class="link small" data-a="party-suggest" data-id="${p.id}">＋ Ajouter les missions suggérées</button>
      <form class="addline" data-f="mission" data-id="${p.id}"><input placeholder="Ajouter une mission…" name="m"><button class="btn sm">Ajouter</button></form>
    </div>`;
  }).join('') || empty('Ajoutez vos témoins, demoiselles et garçons d\'honneur, et confiez-leur des missions.');
}

function partyForm(p) {
  const isNew = !p;
  p = p || { name: '', role: 'Témoin', side: 'p1', missions: [] };
  openForm({
    title: isNew ? 'Nouveau membre du cortège' : p.name,
    value: p,
    fields: [
      { k: 'name', l: 'Prénom & nom', req: true },
      { k: 'role', l: 'Rôle', type: 'select', opts: REF.roles, half: true },
      { k: 'side', l: 'Côté', type: 'select', opts: sideOptions(), half: true },
      { k: 'phone', l: 'Téléphone', type: 'tel', half: true },
      { k: 'email', l: 'E-mail', type: 'email', half: true },
      { k: 'outfit', l: 'Tenue / code couleur' },
      { k: 'notes', l: 'Notes', type: 'textarea' },
    ],
    onSave: (v) => {
      const missions = isNew ? (REF.roleMissions[v.role] || []).map((text) => ({ text, done: false })) : p.missions;
      Store.upsert('party', { ...p, ...v, missions });
    },
    onDelete: isNew ? null : () => Store.remove('party', p.id),
  });
}

/* ---------- Plan de table ---------- */
function tableForm(t) {
  const isNew = !t;
  t = t || { name: 'Table ' + (S().tables.length + 1), seats: 8, shape: 'round', notes: '' };
  openForm({
    title: isNew ? 'Nouvelle table' : t.name,
    value: t,
    fields: [
      { k: 'name', l: 'Nom de la table (ex. « Provence », « Table d\'honneur »)', req: true },
      { k: 'seats', l: 'Nombre de places', type: 'number', half: true },
      { k: 'shape', l: 'Forme', type: 'select', opts: REF.tableShapes, half: true },
      { k: 'notes', l: 'Notes (forme, emplacement…)' },
    ],
    onSave: (v) => Store.upsert('tables', { ...t, ...v }),
    onDelete: isNew ? null : () => {
      S().guests.filter((g) => g.table === t.id).forEach((g) => Store.upsert('guests', { ...g, table: '' }));
      Store.remove('tables', t.id);
    },
  });
}

/* ---------- Déco & thème ---------- */
function viewDeco() {
  const s = S().settings; const f = ui.deco.filter;
  let items = S().deco;
  if (f) items = items.filter((x) => x.status === f);
  const total = S().deco.reduce((a, x) => a + num(x.cost) * (num(x.qty) || 1), 0);
  const groups = {};
  items.forEach((x) => { (groups[x.zone] = groups[x.zone] || []).push(x); });
  return `
  <div class="card">
    <div class="split"><small class="muted">Thème</small><button class="link" data-a="edit-theme">Modifier</button></div>
    <b class="theme">${esc(s.theme) || '<span class="muted">Pas encore de thème</span>'}</b>
    <div class="palette">${(s.palette || []).map((c, i) => `<button class="swatch" style="background:${esc(c)}" data-a="del-color" data-i="${i}" title="${esc(c)}"></button>`).join('')}
      <label class="swatch add">+<input type="color" data-c="add-color"></label></div>
    <small class="muted pal-help">1ʳᵉ couleur : principale · 2ᵉ : secondaire · 3ᵉ : accent. Touchez une couleur pour la retirer.</small>
    <label class="checkline small"><input type="checkbox" data-c="use-theme" ${s.useTheme !== false ? 'checked' : ''}><span>Appliquer ces couleurs à l'appli</span></label>
  </div>
  <h2 class="h">Moodboard <button class="link" data-a="add-mood">+ Image</button></h2>
  <div class="mood">${(s.moodboard || []).map((u, i) => `<button class="mood-i" data-a="mood" data-i="${i}" style="background-image:url('${esc(u)}')"></button>`).join('') || '<p class="muted small">Ajoutez des liens d\'images (Pinterest, Instagram…) pour partager vos inspirations.</p>'}</div>
  <h2 class="h">Éléments de déco <small>${money(total)}</small></h2>
  <div class="filters"><select data-c="dstat"><option value="">Tous les statuts</option>${REF.decoStatus.map(([k, l]) => `<option value="${k}" ${f === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  ${[...new Set([...REF.decoZones, ...Object.keys(groups)])].filter((z) => groups[z]).map((z) => `<h2 class="h sub">${esc(z)}</h2><div class="list">${groups[z].map((x) => `
    <div class="row" data-a="edit-deco" data-id="${x.id}"><div class="grow"><b>${esc(x.title)}${num(x.qty) > 1 ? ' ×' + num(x.qty) : ''}</b><small>${x.cost ? money(num(x.cost) * (num(x.qty) || 1)) : ''}${x.link ? ' · lien' : ''}</small></div>
    <span class="st d-${x.status}">${label(REF.decoStatus, x.status)}</span></div>`).join('')}</div>`).join('') || empty('Listez ici tout ce qu\'il faut acheter, louer ou fabriquer.')}`;
}

function decoForm(x) {
  const isNew = !x;
  x = x || { title: '', zone: REF.decoZones[0], status: 'idea', qty: 1, cost: '' };
  openForm({
    title: isNew ? 'Nouvel élément' : x.title,
    value: x,
    fields: [
      { k: 'title', l: 'Élément (ex. Photophore, chemin de table…)', req: true },
      { k: 'zone', l: 'Zone', list: [...new Set([...REF.decoZones, ...S().deco.map((x) => x.zone)])], half: true, req: true },
      { k: 'status', l: 'Statut', type: 'select', opts: REF.decoStatus, half: true },
      { k: 'qty', l: 'Quantité', type: 'number', half: true },
      { k: 'cost', l: 'Prix unitaire (€)', type: 'number', half: true },
      { k: 'link', l: 'Lien', type: 'url' },
      { k: 'notes', l: 'Notes', type: 'textarea' },
    ],
    onSave: (v) => Store.upsert('deco', { ...x, ...v }),
    onDelete: isNew ? null : () => Store.remove('deco', x.id),
  });
}

/* ---------- Jour J ---------- */
function viewDayof() {
  const items = [...S().dayof].sort((a, b) => sortTime(a.time).localeCompare(sortTime(b.time)));
  const contacts = [
    ...S().party.filter((p) => p.phone).map((p) => ({ n: p.name, r: p.role, ph: p.phone })),
    ...S().vendors.filter((v) => BOOKED.includes(v.status) && v.phone).map((v) => ({ n: v.name, r: v.cat, ph: v.phone })),
  ];
  return `
  <div class="filters"><span class="muted small">${S().settings.date ? fdate(S().settings.date, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}</span>
  <span class="row-btns"><button class="btn sm" data-go="live">▶ Mode Jour J</button><button class="btn ghost sm" data-go="contacts">📇 Contacts</button><button class="btn ghost sm" data-a="print">🖨️</button><button class="btn ghost sm" data-a="share-day">${icon('share')} Partager</button></span></div>
  ${weatherCard()}
  ${albumCard()}
  <div class="timeline">${items.map((x) => `
    <div class="tl" data-a="edit-dayof" data-id="${x.id}"><time>${esc(x.time)}</time>
    <div><b>${esc(x.title)}</b><small>${[x.place, x.who].filter(Boolean).map(esc).join(' · ')}</small>${x.notes ? `<p>${esc(x.notes)}</p>` : ''}</div></div>`).join('') || empty('Construisez le déroulé de la journée.')}</div>
  <h2 class="h">Contacts utiles le jour J</h2>
  <div class="list">${contacts.map((c) => `<div class="row"><div class="grow"><b>${esc(c.n)}</b><small>${esc(c.r)}</small></div><a class="icbtn" href="tel:${esc(c.ph)}">${icon('phone')}</a></div>`).join('')
    || '<p class="muted small">Les numéros des témoins et des prestataires réservés apparaîtront ici.</p>'}</div>`;
}
const sortTime = (t) => (t && t < '06:00' ? '2' + t : '1' + (t || ''));

function dayofForm(x) {
  const isNew = !x;
  x = x || { time: '', title: '', place: '', who: '', notes: '' };
  openForm({
    title: isNew ? 'Nouveau moment' : x.title,
    value: x,
    fields: [
      { k: 'time', l: 'Heure', type: 'time', half: true },
      { k: 'place', l: 'Lieu', half: true },
      { k: 'title', l: 'Moment', req: true },
      { k: 'who', l: 'Qui s\'en occupe' },
      { k: 'notes', l: 'Détails', type: 'textarea' },
    ],
    onSave: (v) => Store.upsert('dayof', { ...x, ...v }),
    onDelete: isNew ? null : () => Store.remove('dayof', x.id),
  });
}

/* ---------- Notes ---------- */
function viewNotes() {
  const list = [...V('notes')].sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
  return `<div class="notes">${list.map((n) => `<div class="card note" data-a="edit-note" data-id="${n.id}">
    <span class="chip">${esc(n.tag)}${n.vis === 'family' ? ' 🎁' : n.vis === 'couple' ? ' 🔒' : ''}</span><b>${esc(n.title)}</b><p>${esc(n.content).slice(0, 220)}</p></div>`).join('')}</div>`
    || empty('Idées, vœux, discours, playlist… tout ce qui vous passe par la tête.');
}

function noteForm(n) {
  const isNew = !n;
  n = n || { title: '', tag: 'Idée', content: '' };
  openForm({
    title: isNew ? 'Nouvelle note' : n.title,
    value: n,
    fields: [
      { k: 'title', l: 'Titre', req: true },
      { k: 'tag', l: 'Type', list: [...new Set([...REF.noteTags, ...S().notes.map((x) => x.tag)])], half: true },
      { k: 'vis', l: 'Visible par', type: 'select', opts: REF.visibility, half: true },
      { k: 'content', l: 'Contenu', type: 'textarea', rows: 8 },
      { k: 'link', l: 'Lien', type: 'url' },
    ],
    onSave: (v) => Store.upsert('notes', { ...n, ...v, updated: new Date().toISOString() }),
    onDelete: isNew ? null : () => Store.remove('notes', n.id),
  });
}

/* ---------- Plus ---------- */
function viewMore() {
  const tiles = BUILTIN_MODULES.filter(([r]) => !['tasks', 'guests', 'budget'].includes(r) && canSee(r));
  return `<div class="tiles">
    ${tiles.map(([r, e, t, d]) => `<button class="tile" data-go="${r}"><span class="emo">${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}
    ${moduleTiles()}
    ${!isFamily() ? '<button class="tile manage" data-go="modules"><span class="emo">🧩</span><b>Gérer les modules</b><small>Ajouter, masquer, personnaliser</small></button>' : ''}
    <button class="tile" data-go="settings"><span class="emo">⚙️</span><b>Infos & partage</b><small>Date, lieux, accès</small></button>
  </div>`;
}

const BUILTIN_MODULES = [
  ['tasks', '✅', 'Rétroplanning', 'Toutes les étapes'],
  ['guests', '👥', 'Invités', 'Liste, réponses, suivi'],
  ['budget', '💶', 'Budget', 'Dépenses et échéances'],
  ['venues', '🏰', 'Lieux', 'Comparer et choisir'],
  ['vendors', '🤝', 'Prestataires', 'Devis, réservations, contacts'],
  ['party', '💍', 'Témoins & cortège', 'Rôles et missions'],
  ['tables', '🍽️', 'Plan de table', 'Placer les invités'],
  ['deco', '🌿', 'Déco & thème', 'Palette, moodboard, achats'],
  ['dayof', '⏰', 'Jour J', 'Programme minute par minute'],
  ['notes', '📝', 'Notes & idées', 'Vœux, playlist, inspirations'],
  ['calc', '🧮', 'Calculateurs', 'Boissons, quantités, pourboires'],
];

/* ---------- Réglages & partage ---------- */
function viewSettings() {
  const s = S().settings; const sy = Store.sync || {}; const fam = isFamily();
  const info = `
  <div class="card">
    <div class="split"><b>Infos du mariage</b>${fam ? '' : '<span class="row-btns"><button class="link" data-a="wizard">✨ Assistant</button><button class="link" data-a="edit-settings">Modifier</button></span>'}</div>
    <div class="split small"><span>Mariés</span><span>${esc(names().p1)} &amp; ${esc(names().p2)} ${esc(s.lastName || '')}</span></div>
    <div class="split small"><span>Date</span><span>${s.date ? fdate(s.date) : '—'}</span></div>
    ${canSee('budget') ? `<div class="split small"><span>Budget</span><span>${s.budget ? money(s.budget) : '—'}</span></div>` : ''}
    <div class="split small"><span>Invités prévus</span><span>${s.guestTarget || '—'}</span></div>
  </div>`;
  if (fam) {
    return info + `<div class="card"><b>Accès famille</b>
      <p class="small muted">Vous suivez l'organisation de ${esc(names().p1)} et ${esc(names().p2)}. Certains modules peuvent être réservés aux mariés.
      Pour préparer une surprise, créez une tâche ou une note « Visible par : la famille uniquement ».</p>
      <p class="small muted">État : <b>${$('#sync').title}</b></p>
      ${ui.preview ? '<button class="btn light full" data-a="preview-off">Quitter l\'aperçu famille</button>' : ''}</div>`;
  }
  return info + `
  <h2 class="h">Partage en temps réel</h2>
  <div class="card">
    <p class="small muted">Connectez l'appli à une base Firebase gratuite (voir le README) : toutes les personnes qui ont le lien voient les modifications instantanément.</p>
    <form data-f="sync" class="form">
      <label>URL de la base Firebase<input name="url" type="url" placeholder="https://xxx-default-rtdb.europe-west1.firebasedatabase.app" value="${esc(sy.url || 'https://mariage-52fd8-default-rtdb.europe-west1.firebasedatabase.app')}"></label>
      <label>Code secret du mariage<input name="code" placeholder="ex. anna-tom-2027-k8f2x9" value="${esc(sy.code || '')}"></label>
      <div class="row-btns">
        <button class="btn">${Store.sync ? 'Mettre à jour' : 'Activer la synchro'}</button>
        ${Store.sync ? '<button type="button" class="btn ghost" data-a="sync-off">Désactiver</button>' : ''}
      </div>
    </form>
    ${Store.sync ? `<button class="btn light full" data-a="share-link" data-p="couple">${icon('share')} Lien pour mon/ma partenaire</button>
    <button class="btn light full" data-a="share-link" data-p="family">${icon('share')} Lien pour la famille</button>` : ''}
    <p class="small muted">État : <b>${$('#sync').title}</b></p>
    ${Store.sync ? syncDiag() : ''}
  </div>

  <h2 class="h">Accès de la famille</h2>
  <div class="card">
    <p class="small muted">Modules masqués pour la famille :</p>
    <div class="toggles">${REF.hideable.map(([k, l]) => `<label class="pillcheck"><input type="checkbox" data-c="fam-hide" value="${k}" ${splitList(s.familyHidden).includes(k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
    <p class="small muted">Sur chaque tâche ou note, « Visible par » permet de garder un élément pour vous deux (🔒), ou à la famille de préparer une surprise (🎁).
    Ce masquage simplifie l'affichage mais ne protège pas les données : ne partagez le lien qu'avec des proches de confiance.</p>
    <button class="btn ghost full" data-a="preview-family">👀 Voir l'appli comme la famille</button>
  </div>

  <h2 class="h">Sauvegardes &amp; récupération</h2>
  <div class="card">
    <p class="small muted">L'appli garde automatiquement les 10 dernières versions de vos données sur ce téléphone (une par jour et avant chaque synchronisation)${Store.sync ? ', plus une copie par jour en ligne' : ''}.
    Restaurer une version la <b>fusionne</b> avec les données actuelles : rien n'est jamais effacé.</p>
    ${Store.cloudBackup === 'denied' ? '<p class="warn small">☁️ Sauvegarde en ligne bloquée : ajoutez la règle « backups » dans Firebase (voir le README).</p>' : ''}
    <div class="bk-list">${Store.backups().map((b, i) => `<div class="bk">
      <div class="grow"><b>${new Date(b.at).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</b>
      <small>${esc(b.reason)} · ${statsText(b.stats)}</small></div>
      <button class="btn sm light" data-a="bk-restore" data-i="${i}">Restaurer</button>
      <button class="icbtn" data-a="bk-export" data-i="${i}" aria-label="Télécharger">⬇</button></div>`).join('') || '<p class="muted small">Aucune sauvegarde pour l\'instant (elles apparaissent dès que vous saisissez des données).</p>'}</div>
    <div class="row-btns">
      <button class="btn ghost sm" data-a="bk-now">💾 Sauvegarder maintenant</button>
      ${Store.sync ? '<button class="btn ghost sm" data-a="bk-cloud">☁️ Sauvegardes en ligne</button>' : ''}
    </div>
  </div>
  <div class="card row-btns">
    <button class="btn ghost" data-a="export-json">Exporter (JSON)</button>
    <button class="btn ghost" data-a="export-ics">📅 Agenda (.ics)</button>
    <label class="btn ghost">Importer<input type="file" accept="application/json" data-c="import" hidden></label>
  </div>
  <button class="btn danger full" data-a="reset">Tout réinitialiser</button>`;
}

function statsText(s) {
  if (!s) return '';
  return [`${s.guests} invité${s.guests > 1 ? 's' : ''}`, `${s.tasksDone} tâche${s.tasksDone > 1 ? 's' : ''} validée${s.tasksDone > 1 ? 's' : ''}`,
    `${s.expenses} dépense${s.expenses > 1 ? 's' : ''}`, s.vendors ? `${s.vendors} prestataire${s.vendors > 1 ? 's' : ''}` : '', s.notes ? `${s.notes} note${s.notes > 1 ? 's' : ''}` : '']
    .filter(Boolean).join(' · ');
}

function settingsForm() {
  const s = S().settings;
  openForm({
    title: 'Infos du mariage',
    value: s,
    fields: [
      { k: 'p1', l: 'Prénom 1', half: true },
      { k: 'p2', l: 'Prénom 2', half: true },
      { k: 'lastName', l: 'Nom de famille' },
      { k: 'date', l: 'Date', type: 'date', half: true },
      { k: 'time', l: 'Heure', type: 'time', half: true },
      { k: 'budget', l: 'Budget total (€)', type: 'number', half: true },
      { k: 'guestTarget', l: 'Nombre d\'invités visé', type: 'number', half: true },
      { sep: 'Mairie' },
      { k: 'mairieName', l: 'Mairie', half: true },
      { k: 'mairieTime', l: 'Heure', type: 'time', half: true },
      { k: 'mairieAddr', l: 'Adresse' },
      { sep: 'Cérémonie' },
      { k: 'ceremonyType', l: 'Type', type: 'select', opts: ['', 'À décider', 'Religieuse', 'Laïque', 'Aucune'], half: true },
      { k: 'ceremonyTime', l: 'Heure', type: 'time', half: true },
      { k: 'ceremonyPlace', l: 'Lieu' },
      { k: 'ceremonyAddr', l: 'Adresse' },
      { sep: 'Réception' },
      { k: 'receptionPlace', l: 'Lieu de réception' },
      { k: 'receptionAddr', l: 'Adresse' },
      { k: 'weatherCity', l: 'Ville pour la météo (sinon déduite de l\'adresse)' },
    ],
    onSave: (v) => Store.setSettings(v),
  });
}

/* ---------- Moteur de formulaires (bottom sheet) ---------- */
function openForm({ title, fields, value = {}, onSave, onDelete, extra, extras = [], saveAndNew, thread }) {
  const more = [...extras, ...(extra ? [extra] : [])].filter(Boolean);
  const sheet = $('#sheet');
  sheetGen++;
  const opt = (o) => (Array.isArray(o) ? o : [o, o]);
  const field = (f) => {
    if (f.sep) return `<h4 class="sep">${esc(f.sep)}</h4>`;
    if (f.info) return `<p class="form-info">${esc(f.info)}</p>`;
    if (f.link) return `<a class="form-link" href="${esc(f.link)}" target="_blank" rel="noopener">${esc(f.label || f.link)}</a>`;
    const v = value[f.k] ?? '';
    const cls = f.half ? 'half' : '';
    switch (f.type) {
      case 'select':
        return `<label class="${cls}">${esc(f.l)}<select name="${f.k}">${f.opts.map(opt).map(([k, l]) => `<option value="${esc(k)}" ${String(v) === String(k) ? 'selected' : ''}>${esc(l || '—')}</option>`).join('')}</select></label>`;
      case 'inline':
        return `<label class="inline-f"><span>${esc(f.l)}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</span><input name="${f.k}" type="number" inputmode="decimal" step="${f.step || 'any'}" value="${esc(v)}"><em>${esc(f.unit || '')}</em></label>`;
      case 'combo': {
        const known = f.opts.includes(v) || !v;
        return `<label>${esc(f.l)}<select name="${f.k}__sel" data-combo="${f.k}">
          <option value="">— Aucun —</option>${[...f.opts, ...(known ? [] : [v])].map((o) => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          <option value="__new">${esc(f.newLabel || 'Nouveau…')}</option></select>
          <input name="${f.k}" class="combo-new" placeholder="${esc(f.placeholder || '')}" hidden></label>`;
      }
      case 'checklist':
        return `<fieldset class="checklist" data-cl="${f.k}"><legend>${esc(f.l)}</legend>${(v || []).map((s, i) => `<label class="checkline"><input type="checkbox" data-cli="${i}" ${s.done ? 'checked' : ''}><span>${esc(s.text)}</span></label>`).join('')}
          <textarea data-clnew rows="2" placeholder="Ajouter des sous-tâches (une par ligne)"></textarea></fieldset>`;
      case 'multi':
        return `<label>${esc(f.l)}<select name="${f.k}" multiple size="${Math.max(2, Math.min(6, f.opts.length))}">${f.opts.map(opt).map(([k, l]) => `<option value="${esc(k)}" ${(v || []).includes(k) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><small class="muted">Maintenez pour choisir plusieurs personnes</small></label>`;
      case 'textarea':
        return `<label>${esc(f.l)}<textarea name="${f.k}" rows="${f.rows || 3}">${esc(v)}</textarea></label>`;
      case 'check':
        return `<label class="checkline"><input type="checkbox" name="${f.k}" ${v ? 'checked' : ''}><span>${esc(f.l)}</span></label>`;
      case 'checks':
        return `<fieldset><legend>${esc(f.l)}</legend>${f.opts.map((o) => `<label class="pillcheck"><input type="checkbox" name="${f.k}" value="${esc(o)}" ${(v || []).includes(o) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</fieldset>`;
      default: {
        const list = f.list ? `<datalist id="dl-${f.k}">${f.list.map((o) => `<option value="${esc(o)}">`).join('')}</datalist>` : '';
        return `<label class="${cls}">${esc(f.l)}<input name="${f.k}" type="${f.type || 'text'}" ${f.type === 'number' ? `inputmode="decimal" step="${f.step || 'any'}"` : ''} ${f.req ? 'required' : ''} ${f.list ? `list="dl-${f.k}"` : ''} value="${esc(v)}">${list}</label>`;
      }
    }
  };
  sheet.innerHTML = `
    <div class="sheet-bg" data-close></div>
    <form class="sheet-panel form" novalidate>
      <div class="sheet-head"><button type="button" class="link" data-close>Annuler</button><h3>${esc(title)}</h3><button class="link strong">OK</button></div>
      <div class="sheet-body">
        ${fields.map(field).join('')}
        ${saveAndNew ? '<button type="button" class="btn light full" data-again>Enregistrer et ajouter un autre</button>' : ''}
        ${more.map((x, i) => `<button type="button" class="btn light full" data-extra="${i}">${esc(x.label)}</button>`).join('')}
        ${thread ? threadHtml(thread) : ''}
        ${onDelete ? '<button type="button" class="btn danger full" data-del>Supprimer</button>' : ''}
      </div>
    </form>`;
  sheet.hidden = false;
  requestAnimationFrame(() => sheet.classList.add('open'));
  const form = $('form', sheet);

  const read = () => {
    const out = {};
    fields.filter((f) => f.k).forEach((f) => {
      if (f.type === 'check') out[f.k] = form.elements[f.k].checked;
      else if (f.type === 'multi') out[f.k] = [...form.elements[f.k].selectedOptions].map((o) => o.value);
      else if (f.type === 'checklist') {
        const box = form.querySelector(`[data-cl="${f.k}"]`); const prev = value[f.k] || [];
        const kept = prev.map((s, i) => ({ text: s.text, done: box.querySelector(`[data-cli="${i}"]`).checked }));
        const added = box.querySelector('[data-clnew]').value.split('\n').map((x) => x.trim()).filter(Boolean).map((text) => ({ text, done: false }));
        out[f.k] = [...kept, ...added];
      }
      else if (f.type === 'combo') { const s = form.elements[f.k + '__sel'].value; out[f.k] = s === '__new' ? form.elements[f.k].value.trim() : s; }
      else if (f.type === 'checks') out[f.k] = [...form.querySelectorAll(`input[name="${f.k}"]:checked`)].map((i) => i.value);
      else out[f.k] = form.elements[f.k].value.trim();
    });
    return out;
  };
  const valid = () => {
    const miss = fields.find((f) => f.req && !form.elements[f.k].value.trim());
    if (miss) { form.elements[miss.k].focus(); toast('« ' + miss.l + ' » est obligatoire'); return false; }
    return true;
  };

  form.onsubmit = (e) => { e.preventDefault(); if (!valid()) return; onSave(read()); closeSheet(); };
  sheet.onclick = (e) => {
    if (e.target.closest('[data-close]')) closeSheet();
    else if (e.target.closest('[data-del]')) { if (confirm('Supprimer définitivement ?')) { onDelete(); closeSheet(); } }
    else if (e.target.closest('[data-extra]')) { if (valid()) { const v = read(); closeSheet(); more[+e.target.closest('[data-extra]').dataset.extra].fn(v); } }
    else if (e.target.closest('[data-again]')) { if (valid()) { onSave(read()); toast('Enregistré'); saveAndNew(); } }
    else if (e.target.closest('[data-csend]')) sendComment();
    else if (e.target.closest('[data-cdel]')) { if (confirm('Supprimer ce commentaire ?')) { Store.remove('comments', e.target.closest('[data-cdel]').dataset.cdel); refreshThread(); } }
  };
  form.addEventListener('change', (e) => {
    const k = e.target.dataset.combo; if (!k) return;
    const inp = form.elements[k]; inp.hidden = e.target.value !== '__new';
    if (!inp.hidden) inp.focus();
  });
  form.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && e.target.matches('[data-cinput]')) { e.preventDefault(); sendComment(); } };
  if (thread) markSeen(thread);
  const first = form.querySelector('input:not([type=checkbox]),select');
  if (first && !value[fields[0].k]) setTimeout(() => first.focus(), 250);
}

function openChoice({ title, options, current, onPick, dots = true, hint = '' }) {
  const sheet = $('#sheet');
  sheetGen++;
  sheet.innerHTML = `<div class="sheet-bg" data-close></div>
    <div class="sheet-panel"><div class="sheet-head"><span class="spacer"></span><h3>${esc(title)}</h3><button class="link" data-close>Fermer</button></div>
    ${hint ? `<p class="muted small choice-hint">${esc(hint)}</p>` : ''}<div class="choices">${options.map(([k, l]) => `<button class="choice ${k === current ? 'on' : ''}" data-pick="${esc(k)}">${dots ? `<i class="dot st-${k}"></i>` : ''}${esc(l)}</button>`).join('')}</div></div>`;
  sheet.hidden = false;
  requestAnimationFrame(() => sheet.classList.add('open'));
  sheet.onclick = (e) => {
    const p = e.target.closest('[data-pick]');
    if (p) { closeSheet(); onPick(p.dataset.pick); } else if (e.target.closest('[data-close]')) closeSheet();
  };
}

let sheetGen = 0;
function closeSheet() {
  const sheet = $('#sheet');
  const gen = sheetGen;
  sheet.classList.remove('open');
  setTimeout(() => { if (gen !== sheetGen) return; sheet.hidden = true; sheet.innerHTML = ''; }, 250);
}

/* ---------- Actions ---------- */
const find = (col, id) => S()[col].find((x) => x.id === id);

const ACTIONS = {
  'edit-task': (d) => taskForm(find('tasks', d.id)),
  'task-status': (d) => pickStatus('tasks', d.id),
  tf: (d) => { ui.tasks.filter = d.v; render(); },
  'edit-guest': (d) => guestForm(find('guests', d.id)),
  'cycle-rsvp': (d) => { const g = find('guests', d.id); const order = ['pending', 'yes', 'no']; Store.upsert('guests', { ...g, rsvp: order[(order.indexOf(g.rsvp) + 1) % 3] }); },
  gf: (d) => { ui.guests.filter = d.v; render(); },
  'gsel-mode': () => { ui.guests.sel = ui.guests.sel ? null : new Set(); render(); },
  'gsel-toggle': (d) => { const s = ui.guests.sel; if (s.has(d.id)) s.delete(d.id); else s.add(d.id); render(); },
  'gsel-group': (d) => {
    const ids = ui.guests.groupView[d.g] || []; const s = ui.guests.sel;
    const all = ids.every((id) => s.has(id));
    ids.forEach((id) => (all ? s.delete(id) : s.add(id))); render();
  },
  'gsel-all': () => {
    const ids = ui.guests.visible || []; const s = ui.guests.sel;
    const all = ids.length && ids.every((id) => s.has(id));
    ids.forEach((id) => (all ? s.delete(id) : s.add(id))); render();
  },
  'gsel-actions': () => bulkGuests(),
  'group-rename': (d) => renameGroup(d.g),
  'export-guests': exportGuests,
  'edit-expense': (d) => expenseForm(find('expenses', d.id)),
  'edit-split': splitForm,
  bt: (d) => { ui.budget.tab = d.v; render(); },
  'edit-vendor': (d) => vendorForm(find('vendors', d.id)),
  vf: (d) => { ui.vendors.filter = d.v; render(); },
  'edit-party': (d) => partyForm(find('party', d.id)),
  'toggle-mission': (d) => { const p = find('party', d.id); const ms = p.missions.map((m, i) => (i === +d.i ? { ...m, done: !m.done } : m)); Store.upsert('party', { ...p, missions: ms }); },
  'del-mission': (d) => { const p = find('party', d.id); Store.upsert('party', { ...p, missions: p.missions.filter((_, i) => i !== +d.i) }); },
  'edit-table': (d) => tableForm(find('tables', d.id)),
  unseat: (d) => { const g = find('guests', d.id); Store.upsert('guests', { ...g, table: '' }); },
  'gen-tables': () => {
    Store.upsert('tables', { id: uid(), name: 'Table d\'honneur', seats: 8, shape: 'honor', notes: '' });
    for (let i = 1; i <= 10; i++) Store.upsert('tables', { id: uid(), name: 'Table ' + i, seats: 8, shape: 'round', notes: '' });
  },
  'edit-deco': (d) => decoForm(find('deco', d.id)),
  'edit-theme': () => openForm({ title: 'Thème', value: S().settings, fields: [{ k: 'theme', l: 'Thème / ambiance (ex. Bohème champêtre, Riviera chic…)', type: 'textarea' }], onSave: (v) => Store.setSettings(v) }),
  'del-color': (d) => { if (confirm('Retirer cette couleur ?')) Store.setSettings({ palette: S().settings.palette.filter((_, i) => i !== +d.i) }); },
  'add-mood': () => { const u = prompt('Lien de l\'image (clic droit > copier l\'adresse de l\'image)'); if (u) Store.setSettings({ moodboard: [...S().settings.moodboard, u.trim()] }); },
  mood: (d) => { const u = S().settings.moodboard[+d.i]; if (confirm('Retirer cette image du moodboard ?\n(Annuler pour l\'ouvrir)')) Store.setSettings({ moodboard: S().settings.moodboard.filter((_, i) => i !== +d.i) }); else window.open(u, '_blank'); },
  'edit-dayof': (d) => dayofForm(find('dayof', d.id)),
  'share-day': () => {
    const txt = `Programme du mariage de ${names().p1} & ${names().p2}\n\n` + [...S().dayof].sort((a, b) => sortTime(a.time).localeCompare(sortTime(b.time))).map((x) => `${x.time}  ${x.title}${x.place ? ' — ' + x.place : ''}`).join('\n');
    share(txt);
  },
  'edit-note': (d) => noteForm(find('notes', d.id)),
  'edit-settings': settingsForm,
  'sync-now': async () => {
    toast('Synchronisation…');
    const ok = await Store.syncNow();
    toast(ok ? 'Synchronisé ✓' : 'Échec : ' + (Store.diag.lastErr || 'base injoignable'));
    render();
  },
  'sync-off': () => { if (confirm('Désactiver la synchronisation sur cet appareil ?')) { Store.configureSync(null); render(); } },
  'share-link': (d) => {
    const p = d.p === 'family' ? 'family' : 'couple';
    const link = location.origin + location.pathname + '#join=' + btoa(unescape(encodeURIComponent(JSON.stringify({ ...Store.sync, p }))));
    share(`Rejoins l'organisation de notre mariage${p === 'family' ? ' (accès famille)' : ''} : ${link}`, link);
  },
  'preview-family': () => { ui.preview = true; go('home'); toast('Aperçu : voici ce que voit la famille'); },
  'preview-off': () => { ui.preview = false; go('settings'); },
  'export-json': () => download(`mariage-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(S(), null, 2), 'application/json'),
  reset: () => { if (confirm('Effacer TOUTES les données ? (y compris pour les personnes synchronisées)\nUne sauvegarde est conservée dans « Sauvegardes & récupération ».')) { Store.replaceAll(Defaults.create()); applyChecklistUpdates(); applyModuleUpdates(true); applyDayofUpdates(true); toast('Réinitialisé — sauvegarde conservée'); } },
  'bk-now': () => { const n = Store.backups().length; Store.backupNow('Sauvegarde manuelle'); toast(Store.backups().length > n ? 'Sauvegarde enregistrée' : 'Rien de nouveau à sauvegarder'); render(); },
  'bk-restore': (d) => {
    const b = Store.backups()[+d.i]; if (!b) return;
    if (confirm(`Restaurer la version du ${new Date(b.at).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} ?\n${statsText(b.stats)}\n\nElle sera FUSIONNÉE avec les données actuelles : rien n'est effacé.`)) { Store.mergeIn(b.data); toast('Version restaurée'); }
  },
  'bk-export': (d) => { const b = Store.backups()[+d.i]; if (b) download(`mariage-sauvegarde-${b.at.slice(0, 16).replace(/[:T]/g, '-')}.json`, JSON.stringify(b.data, null, 2), 'application/json'); },
  'bk-cloud': async () => {
    try {
      const days = await Store.listCloudBackups();
      if (!days.length) { toast('Aucune sauvegarde en ligne pour l\'instant'); return; }
      openChoice({ title: 'Sauvegardes en ligne', dots: false, options: days.map((x) => [x, '☁️ ' + fdate(x, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })]), onPick: async (day) => {
        if (!confirm(`Restaurer la sauvegarde en ligne du ${fdate(day)} ?\nElle sera FUSIONNÉE avec les données actuelles : rien n'est effacé.`)) return;
        try { await Store.restoreCloudBackup(day); toast('Sauvegarde en ligne restaurée'); } catch (e) { toast('Restauration impossible : ' + e.message); }
      } });
    } catch (e) { toast('Sauvegardes en ligne indisponibles : mettez à jour les règles Firebase (README)'); render(); }
  },
};

async function share(text, copy = text) {
  if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { /* annulé */ } }
  try { await navigator.clipboard.writeText(copy); toast('Copié dans le presse-papiers'); } catch (e) { prompt('Copiez ce texte :', copy); }
}

const FABS = {
  tasks: () => taskForm(), guests: () => guestForm(), budget: () => expenseForm(), vendors: () => vendorForm(),
  party: () => partyForm(), tables: () => tableForm(), deco: () => decoForm(), dayof: () => dayofForm(), notes: () => noteForm(),
};

const VIEWS = {
  home: viewHome, tasks: viewTasks, guests: viewGuests, budget: viewBudget, more: viewMore, vendors: viewVendors,
  party: viewParty, deco: viewDeco, dayof: viewDayof, notes: viewNotes, settings: viewSettings,
};

/* ---------- Événements ---------- */
document.addEventListener('click', (e) => {
  if (e.target.closest('#sheet')) return;
  if (e.target.closest('[data-stop]')) return; // liens tel:/mailto:
  const g = e.target.closest('[data-go]');
  if (g) { go(g.dataset.go); return; }
  const a = e.target.closest('[data-a]');
  if (a && ACTIONS[a.dataset.a]) { e.preventDefault(); ACTIONS[a.dataset.a](a.dataset); }
});

document.addEventListener('change', (e) => {
  const c = e.target.dataset.c; if (!c) return;
  const v = e.target.value;
  if (c === 'tcat') { ui.tasks.cat = v; render(); }
  if (c === 'twho') { ui.tasks.who = v; render(); }
  if (c === 'gside') { ui.guests.side = v; render(); }
  if (c === 'vdept') { ui.venues.dept = v; render(); }
  if (c === 'vsort') { ui.venues.sort = v; render(); }
  if (c === 'dstat') { ui.deco.filter = v; render(); }
  if (c === 'seat') { const g = find('guests', e.target.dataset.id); Store.upsert('guests', { ...g, table: v }); }
  if (c === 'add-color') Store.setSettings({ palette: [...S().settings.palette, v] });
  if (c === 'use-theme') Store.setSettings({ useTheme: e.target.checked });
  if (c === 'fam-hide') Store.setSettings({ familyHidden: [...document.querySelectorAll('[data-c="fam-hide"]:checked')].map((i) => i.value).join(',') });
  if (c === 'mod-hide') Store.setSettings({ hiddenModules: [...document.querySelectorAll('[data-c="mod-hide"]:not(:checked)')].map((i) => i.value).join(',') });
  if (c === 'import') {
    const file = e.target.files[0]; if (!file) return;
    file.text().then((t) => { if (confirm('Fusionner ce fichier avec les données actuelles ?\nRien n\'est effacé : les éléments manquants sont ajoutés.')) { Store.mergeIn(JSON.parse(t)); toast('Données importées et fusionnées'); } })
      .catch(() => toast('Fichier invalide'));
  }
});

document.addEventListener('input', (e) => {
  if (e.target.dataset.c === 'vq') {
    ui.venues.q = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const inp = $('[data-c="vq"]'); inp.focus(); inp.setSelectionRange(pos, pos);
  }
  if (e.target.dataset.c === 'gq') {
    ui.guests.q = e.target.value;
    const pos = e.target.selectionStart;
    render();
    const inp = $('[data-c="gq"]'); inp.focus(); inp.setSelectionRange(pos, pos);
  }
});

document.addEventListener('submit', (e) => {
  const f = e.target.dataset.f; if (!f) return;
  e.preventDefault();
  if (f === 'mission') {
    const text = e.target.elements.m.value.trim(); if (!text) return;
    const p = find('party', e.target.dataset.id);
    Store.upsert('party', { ...p, missions: [...(p.missions || []), { text, done: false }] });
  }
  if (f === 'sync') {
    const url = e.target.elements.url.value.trim(); const code = e.target.elements.code.value.trim();
    if (!/^https:\/\//.test(url) || code.length < 12) { toast('URL https et code d\'au moins 12 caractères requis'); return; }
    Store.configureSync({ url, code }); toast('Synchronisation activée'); render();
  }
});

$('#fab').addEventListener('click', () => FABS[ui.route] && FABS[ui.route]());
$('#back').addEventListener('click', () => go(ROUTES[ui.route].back || 'home'));
$('#who').addEventListener('click', () => { if (ui.preview) { ui.preview = false; go('settings'); } });

/* Rafraîchir à chaque modification — sans casser une saisie en cours */
let pendingRender = false;
Store.onChange((fromRemote) => {
  const active = document.activeElement;
  const typing = fromRemote && active && $('#main').contains(active) && /INPUT|TEXTAREA/.test(active.tagName);
  if (typing) { if (!pendingRender) { pendingRender = true; active.addEventListener('blur', () => { pendingRender = false; render(); }, { once: true }); } return; }
  render();
});

/* ---------- Règles de synchronisation propres à l'appli ----------
 * Un élément pré-rempli (étape du rétroplanning, élément de module, lieu de la liste) resté intact
 * ne doit jamais l'emporter sur une saisie faite sur un autre appareil, ni ressusciter un élément supprimé. */
let SEED_INDEX = null;
function seedIndex() {
  if (SEED_INDEX) return SEED_INDEX;
  const lowT = (x) => String(x || '').trim().toLowerCase();
  const da = (x) => (typeof deaccent === 'function' ? deaccent(x) : lowT(x));
  SEED_INDEX = {
    titles: new Set([...DEFAULT_TASKS.map(([t]) => lowT(t)), ...(typeof EXTRA_TASKS === 'undefined' ? [] : EXTRA_TASKS.map((t) => lowT(t.title)))]),
    items: new Set(typeof EXTRA_MODULES === 'undefined' ? [] : EXTRA_MODULES.flatMap((m) => m.items.map((i) => i.id))),
    venues: new Map(typeof VENUES_DATA === 'undefined' ? [] : VENUES_DATA.map((v) => [da(v.name), v])),
    da, lowT,
  };
  return SEED_INDEX;
}
function seedRef(c, x) {
  if (c !== 'venues' || !x) return '';
  const ix = seedIndex(); const k = ix.da(x.name);
  return ix.venues.has(k) ? k : '';
}
function pristineSeed(c, x) {
  if (!x) return false;
  const ix = seedIndex();
  if (c === 'tasks') return ix.titles.has(ix.lowT(x.title)) && (!x.status || x.status === 'todo') && !x.notes && (!x.who || x.who === 'both')
    && !x.dueDate && !toList(x.subtasks).length && !toList(x.dependsOn).length;
  if (c === 'items') return ix.items.has(x.id) && (!x.status || x.status === 'todo') && !x.who && !x.due && !x.amount && !x.link && !x.notes;
  if (c === 'venues') {
    const d = ix.venues.get(x.dataKey || ix.da(x.name));
    const scored = x.scores && Object.values(x.scores).some((p) => p && Object.values(p).some(Boolean));
    return !!d && (!x.status || x.status === 'toVisit') && !scored && (x.notes || '') === (d.notes || '') && (x.feel || '') === (d.feel || '');
  }
  return false;
}
const toList = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []);

/* ---------- Démarrage ---------- */
window.addEventListener('DOMContentLoaded', function init() {
  const h = location.hash.slice(1);
  if (h.startsWith('join=')) {
    try {
      const cfg = JSON.parse(decodeURIComponent(escape(atob(h.slice(5)))));
      if (confirm('Rejoindre l\'organisation partagée de ce mariage ?\nLes données déjà présentes sur ce téléphone seront fusionnées avec les données partagées : rien n\'est perdu.')) {
        localStorage.setItem(PROFILE_KEY, cfg.p === 'family' ? 'family' : 'couple');
        Store.configureSync(cfg); toast('Vous êtes connecté·e au mariage !');
      }
    } catch (e) { toast('Lien d\'invitation invalide'); }
    ui.route = 'home';
  } else if (h.startsWith('mod:')) { ui.mod = h.slice(4); ui.route = 'mod'; } else if (VIEWS[h]) ui.route = h;
  history.replaceState(null, '', '#' + (ui.route === 'mod' ? 'mod:' + ui.mod : ui.route));
  Store.setHooks({ pristine: pristineSeed, ref: seedRef });
  Store.connect();
  applyChecklistUpdates();
  applyModuleUpdates();
  applyDayofUpdates();
  // éléments pré-remplis : de nouveau une fois les données partagées reçues (jamais avant)
  if (Store.sync) Store.whenReady(() => { applyChecklistUpdates(); applyModuleUpdates(); applyDayofUpdates(); render(); });
  setTimeout(notifyToday, 3000);
  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
});
