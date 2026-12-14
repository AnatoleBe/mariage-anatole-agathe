/* Modules personnalisés (créer, modifier, masquer, supprimer) + export agenda + impression */

const statusOrder = (st) => REF.taskStatus.findIndex(([k]) => k === (st || 'todo'));
const customModules = () => V('modules').filter((m) => !m.archived).sort((a, b) => (a.created || '').localeCompare(b.created || ''));
const modItems = (id) => V('items').filter((x) => x.module === id);

function moduleKpis(card) {
  const mods = customModules();
  if (mods.length > 4) { // beaucoup de modules : une seule carte récapitulative
    const its = mods.flatMap((m) => modItems(m.id)).filter((x) => x.status !== 'skip');
    const d = its.filter((x) => x.status === 'done').length;
    return card('more', '🧩 Modules', `${d}/${its.length}`, `éléments validés · ${mods.length} modules`, pct(d, its.length));
  }
  return mods.map((m) => {
    const its = modItems(m.id).filter((x) => x.status !== 'skip');
    const d = its.filter((x) => x.status === 'done').length;
    return card('mod:' + m.id, `${m.emoji || '📌'} ${esc(m.name)}`, `${d}/${its.length}`, 'validés', pct(d, its.length));
  }).join('');
}

function moduleTiles() {
  return customModules().map((m) => {
    const its = modItems(m.id).filter((x) => x.status !== 'skip');
    const d = its.filter((x) => x.status === 'done').length;
    return `<button class="tile" data-go="mod:${m.id}"><span class="emo">${esc(m.emoji || '📌')}</span><b>${esc(m.name)}</b><small>${d}/${its.length} validés</small></button>`;
  }).join('');
}

/* ---------- Vue d'un module ---------- */
function itemRow(x) {
  const due = x.due ? new Date(x.due + 'T00:00:00') : null;
  const late = due && !isDone(x) && due < today();
  const st = !['todo', 'done'].includes(x.status) ? `<span class="st ts-${x.status}">${label(REF.taskStatus, x.status)}</span>` : '';
  const info = [due ? (late ? '<span class="late">en retard · </span>' : '') + fdate(x.due) : '', x.who ? esc(x.who) : '', x.amount ? money(x.amount) : ''].filter(Boolean).join(' · ');
  return `<div class="row task ${isDone(x) ? 'done' : ''}" data-a="edit-item" data-id="${x.id}">
    ${statusDot(x, 'item-status')}
    <div class="grow"><b>${esc(x.title)}${x.link ? ' 🔗' : ''}</b>${info ? `<small>${info}</small>` : ''}</div>
    <div class="tags">${st}${commentBadge('items:' + x.id)}</div></div>`;
}

function viewModule() {
  const m = find('modules', ui.mod);
  if (!m || !visible(m)) return empty('Ce module n\'existe plus.', '<button class="btn" data-go="more">Retour</button>');
  const its = modItems(m.id).sort((a, b) => statusOrder(a.status) - statusOrder(b.status) || (a.due || '9').localeCompare(b.due || '9'));
  const counted = its.filter((x) => x.status !== 'skip');
  const d = counted.filter((x) => x.status === 'done').length;
  const total = its.reduce((a, x) => a + num(x.amount), 0);
  return `
  <div class="card">
    <div class="split"><span class="muted small">${esc(m.desc || '')}</span><button class="link" data-a="edit-module" data-id="${m.id}">Modifier</button></div>
    <div class="split"><b>${d} / ${counted.length} validés</b><span>${pct(d, counted.length)}%</span></div>${bar(pct(d, counted.length))}
    ${total ? `<div class="split small"><span>Montant total</span><b>${money(total)}</b></div>` : ''}
    ${m.vis && m.vis !== 'all' ? `<small class="muted">${m.vis === 'family' ? '🎁 Visible uniquement par la famille' : '🔒 Visible uniquement par les mariés'}</small>` : ''}
  </div>
  <div class="list">${its.map(itemRow).join('') || '<div class="empty"><p>Aucun élément. Ajoutez-en avec +.</p></div>'}</div>
  <p class="muted small center">Touchez le rond pour changer le statut, la ligne pour modifier ou supprimer.</p>`;
}

function itemForm(x) {
  const isNew = !x;
  const m = find('modules', ui.mod);
  x = x || { module: ui.mod, title: '', status: 'todo', who: '', due: '', amount: '', link: '', notes: '', vis: (m && m.vis) || 'all' };
  openForm({
    title: isNew ? 'Nouvel élément' : x.title,
    value: x,
    fields: [
      { k: 'title', l: 'Intitulé', req: true },
      { k: 'status', l: 'Statut', type: 'select', opts: REF.taskStatus, half: true },
      { k: 'due', l: 'Échéance', type: 'date', half: true },
      { k: 'who', l: 'Qui s\'en occupe', list: [names().p1, names().p2, 'Les deux', 'Témoins', 'Famille'], half: true },
      { k: 'amount', l: 'Montant (€)', type: 'number', half: true },
      { k: 'link', l: 'Lien', type: 'url' },
      { k: 'notes', l: 'Notes', type: 'textarea' },
    ],
    onSave: (v) => Store.upsert('items', { ...x, ...v, done: v.status === 'done' }),
    onDelete: isNew ? null : () => Store.remove('items', x.id),
    saveAndNew: isNew ? () => itemForm() : null,
    thread: isNew ? null : 'items:' + x.id,
  });
}

function moduleForm(m) {
  const isNew = !m;
  m = m || { name: '', emoji: '📌', desc: '', vis: 'all' };
  openForm({
    title: isNew ? 'Nouveau module' : m.name,
    value: m,
    fields: [
      { k: 'name', l: 'Nom du module', req: true },
      { k: 'emoji', l: 'Icône (emoji)', half: true },
      { k: 'vis', l: 'Visible par', type: 'select', opts: REF.visibility, half: true },
      { k: 'desc', l: 'Description', type: 'textarea', rows: 2 },
    ],
    onSave: (v) => {
      const saved = Store.upsert('modules', { ...m, ...v, created: m.created || new Date().toISOString() });
      if (isNew) go('mod:' + saved.id);
    },
    onDelete: isNew ? null : () => {
      S().items.filter((x) => x.module === m.id).forEach((x) => Store.remove('items', x.id));
      Store.remove('modules', m.id);
      go('modules');
    },
  });
}

function useTemplate(i) {
  const tpl = REF.moduleTemplates[+i];
  const vis = tpl.vis || 'all';
  const m = Store.upsert('modules', { id: uid(), name: tpl.name, emoji: tpl.emoji, desc: tpl.desc, vis, created: new Date().toISOString() });
  tpl.items.forEach((title) => Store.upsert('items', { id: uid(), module: m.id, title, status: 'todo', who: '', due: '', amount: '', link: '', notes: '', vis }));
  toast(`Module « ${tpl.name} » ajouté`);
  go('mod:' + m.id);
}

/* ---------- Gestion des modules ---------- */
function viewModules() {
  const hidden = splitList(S().settings.hiddenModules);
  const mine = customModules();
  const names_ = new Set(S().modules.map((m) => m.name));
  return `
  <p class="muted small">Activez seulement ce qui vous sert. Un module masqué disparaît pour tout le monde, mais ses données sont conservées.</p>
  <h2 class="h">Modules intégrés</h2>
  <div class="list">${BUILTIN_MODULES.map(([k, e, t, d]) => `
    <label class="row toggle"><span class="emo">${e}</span><div class="grow"><b>${t}</b><small>${d}</small></div>
    <input type="checkbox" class="switch" data-c="mod-hide" value="${k}" ${hidden.includes(k) ? '' : 'checked'}></label>`).join('')}</div>

  <h2 class="h">Vos modules <button class="link" data-a="new-module">+ Créer</button></h2>
  <div class="list">${mine.map((m) => `
    <div class="row" data-go="mod:${m.id}"><span class="emo">${esc(m.emoji || '📌')}</span><div class="grow"><b>${esc(m.name)}</b><small>${modItems(m.id).length} éléments${m.vis === 'family' ? ' · 🎁 famille' : m.vis === 'couple' ? ' · 🔒 mariés' : ''}</small></div>
    <button class="link" data-a="edit-module" data-id="${m.id}">Modifier</button></div>`).join('') || '<div class="empty"><p>Créez un module vide ou partez d\'un modèle ci-dessous.</p></div>'}</div>

  ${V('modules').filter((m) => m.archived).length ? `<h2 class="h">Mis de côté par l'assistant</h2><div class="list">${V('modules').filter((m) => m.archived).map((m) => `
    <div class="row dim"><span class="emo">${esc(m.emoji || '📌')}</span><div class="grow"><b>${esc(m.name)}</b><small>Ne vous concerne pas pour l'instant</small></div>
    <button class="link" data-a="module-restore" data-id="${m.id}">Réactiver</button></div>`).join('')}</div>` : ''}
  <h2 class="h">Modèles de wedding planner</h2>
  <div class="tiles">${REF.moduleTemplates.map((t, i) => `
    <button class="tile ${names_.has(t.name) ? 'dim' : ''}" data-a="use-template" data-i="${i}"><span class="emo">${t.emoji}</span><b>${esc(t.name)}</b>
    <small>${names_.has(t.name) ? 'Déjà ajouté · ' : ''}${t.items.length} étapes${t.vis === 'family' ? ' · surprise 🎁' : ''}</small></button>`).join('')}</div>`;
}

/* ---------- Export agenda (.ics) : rappels sur le téléphone sans serveur ---------- */
function exportIcs() {
  const ev = [];
  const add = (date, title, desc = '') => { if (date && /^\d{4}-\d{2}-\d{2}/.test(date)) ev.push({ date: date.slice(0, 10), title, desc }); };
  const iso = (d) => d.toISOString().slice(0, 10);
  const s = S().settings;
  add(s.date, `💍 Mariage de ${names().p1} & ${names().p2}`);
  V('tasks').filter((t) => !isDone(t)).forEach((t) => { const d = taskDue(t); if (d) add(iso(new Date(d.getTime() + 12 * 36e5)), '📋 ' + t.title, t.notes); });
  V('items').filter((x) => !isDone(x)).forEach((x) => add(x.due, '📌 ' + x.title, x.notes));
  if (canSee('budget')) S().expenses.filter((e) => num(e.paid) < (num(e.actual) || num(e.estimated))).forEach((e) => add(e.due, `💶 Paiement : ${e.label} (${money((num(e.actual) || num(e.estimated)) - num(e.paid))})`));
  S().vendors.forEach((v) => {
    add(v.meeting, '🤝 RDV ' + v.name);
    add(v.depositDue, `💶 Acompte ${v.name}${v.deposit ? ' (' + money(v.deposit) + ')' : ''}`);
    add(v.balanceDue, '💶 Solde ' + v.name);
    add(v.headcountDue, '🍽️ Nombre définitif de couverts à donner à ' + v.name);
  });
  S().venues.forEach((v) => add(v.visitDate, '🏰 Visite ' + v.name));
  if (!ev.length) { toast('Aucune date à exporter'); return; }
  const txt = (x) => String(x || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => '\\' + c);
  const ymd = (d) => d.replace(/-/g, '');
  const next = (d) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + 1); return iso(x); };
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Notre mariage//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Notre mariage'];
  ev.forEach((e, i) => lines.push('BEGIN:VEVENT', `UID:mariage-${i}-${ymd(e.date)}@notre-mariage`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(e.date)}`, `DTEND;VALUE=DATE:${ymd(next(e.date))}`, `SUMMARY:${txt(e.title)}`,
    ...(e.desc ? [`DESCRIPTION:${txt(e.desc)}`] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT15H', `DESCRIPTION:${txt(e.title)}`, 'END:VALARM', 'END:VEVENT'));
  lines.push('END:VCALENDAR');
  download('mariage.ics', lines.join('\r\n'), 'text/calendar');
  toast(`${ev.length} dates exportées vers l'agenda`);
}

/* ---------- Enregistrement ---------- */
ROUTES.modules = { title: 'Gérer les modules', tab: 'more', back: 'more' };
ROUTES.mod = { titleFn: () => { const m = find('modules', ui.mod); return m ? `${m.emoji || ''} ${m.name}`.trim() : 'Module'; }, tab: 'more', back: 'more' };
VIEWS.modules = viewModules;
VIEWS.mod = viewModule;
FABS.mod = () => itemForm();
FABS.modules = () => moduleForm();
Object.assign(ACTIONS, {
  'edit-item': (d) => itemForm(find('items', d.id)),
  'item-status': (d) => pickStatus('items', d.id),
  'edit-module': (d) => moduleForm(find('modules', d.id)),
  'new-module': () => moduleForm(),
  'use-template': (d) => useTemplate(d.i),
  'export-ics': exportIcs,
  print: () => window.print(),
});
