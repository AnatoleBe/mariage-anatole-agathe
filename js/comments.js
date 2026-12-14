/* Commentaires sur les tâches (et éléments de modules) + fil d'activité */

const ME_KEY = 'wedding-app-me-v1';
const SEEN_KEY = 'wedding-app-seen-v1';
const me = () => localStorage.getItem(ME_KEY) || '';
const seenMap = () => JSON.parse(localStorage.getItem(SEEN_KEY) || '{}');

function markSeen(target) {
  const m = seenMap(); m[target] = new Date().toISOString();
  localStorage.setItem(SEEN_KEY, JSON.stringify(m));
}
const commentsFor = (target) => S().comments.filter((c) => c.target === target).sort((a, b) => a.at.localeCompare(b.at));
const unreadFor = (target) => { const seen = seenMap()[target] || ''; return commentsFor(target).filter((c) => c.author !== me() && c.at > seen).length; };

function relTime(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return 'à l\'instant';
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 7 * 86400) return `il y a ${Math.floor(s / 86400)} j`;
  return fdate(iso, { day: 'numeric', month: 'short' });
}

/* Badge 💬 affiché sur une ligne de tâche */
function commentBadge(target) {
  const n = commentsFor(target).length; if (!n) return '';
  const u = unreadFor(target);
  return `<span class="cbadge ${u ? 'new' : ''}">💬 ${n}</span>`;
}

/* Fil de discussion inséré dans le formulaire d'une tâche */
function threadHtml(target) {
  return `<h4 class="sep">Commentaires</h4>
    <div class="thread" data-thread="${esc(target)}">
      <div class="thread-list">${threadList(target)}</div>
      <div class="thread-in"><textarea rows="1" placeholder="Écrire un commentaire…" data-cinput></textarea><button type="button" class="btn sm" data-csend>Envoyer</button></div>
    </div>`;
}
function threadList(target) {
  const list = commentsFor(target);
  if (!list.length) return '<p class="muted small">Aucun commentaire. Posez une question, partagez une info, un devis…</p>';
  return list.map((c) => `<div class="cmt ${c.author === me() ? 'mine' : ''}">
    <div class="cmt-h"><b>${esc(c.author)}</b><small>${relTime(c.at)}</small>${c.author === me() ? `<button type="button" class="x" data-cdel="${c.id}">×</button>` : ''}</div>
    <p>${esc(c.text)}</p></div>`).join('');
}
function refreshThread() {
  const box = document.querySelector('#sheet [data-thread]'); if (!box) return;
  const t = box.dataset.thread;
  box.querySelector('.thread-list').innerHTML = threadList(t);
  markSeen(t);
}

/* Demande « qui êtes-vous ? » la première fois, sur chaque téléphone */
function askMe(then) {
  const n = names();
  openChoiceInline('Qui écrit sur ce téléphone ?', [[n.p1, n.p1], [n.p2, n.p2], ['__other', 'Quelqu\'un d\'autre…']], (k) => {
    const name = k === '__other' ? (prompt('Votre prénom :') || '').trim() : k;
    if (name) { localStorage.setItem(ME_KEY, name); then(); }
  });
}

/* Petite liste de choix affichée dans la feuille en cours (sans fermer le formulaire) */
function openChoiceInline(title, options, onPick) {
  const box = document.querySelector('#sheet [data-thread]');
  const div = document.createElement('div');
  div.className = 'inline-choice';
  div.innerHTML = `<p><b>${esc(title)}</b></p>${options.map(([k, l]) => `<button type="button" class="pill" data-ipick="${esc(k)}">${esc(l)}</button>`).join('')}`;
  box.prepend(div);
  div.onclick = (e) => { const b = e.target.closest('[data-ipick]'); if (b) { div.remove(); onPick(b.dataset.ipick); } };
}

function sendComment() {
  const box = document.querySelector('#sheet [data-thread]'); if (!box) return;
  const input = box.querySelector('[data-cinput]');
  const text = input.value.trim(); if (!text) return;
  if (!me()) { askMe(sendComment); return; }
  Store.upsert('comments', { id: uid(), target: box.dataset.thread, author: me(), text, at: new Date().toISOString() });
  input.value = '';
  refreshThread();
}

/* Fil d'activité de l'accueil */
function activityFeed() {
  const targets = (c) => { const [col, id] = c.target.split(':'); const it = find(col, id); return it && visible(it) ? { col, it } : null; };
  const list = [...S().comments].sort((a, b) => b.at.localeCompare(a.at)).map((c) => ({ c, t: targets(c) })).filter((x) => x.t).slice(0, 5);
  if (!list.length) return '';
  const seen = seenMap();
  return `<h2 class="h">Derniers échanges</h2><div class="list">${list.map(({ c, t }) => `
    <div class="row" data-a="open-thread" data-col="${t.col}" data-id="${t.it.id}">
      <div class="avatar">${esc((c.author || '?')[0].toUpperCase())}</div>
      <div class="grow"><b>${esc(c.author)}</b><small>sur « ${esc(t.it.title)} »</small><small class="cmt-txt">${esc(c.text)}</small></div>
      <div class="tags"><small class="muted">${relTime(c.at)}</small>${c.author !== me() && c.at > (seen[c.target] || '') ? '<span class="dotnew"></span>' : ''}</div>
    </div>`).join('')}</div>`;
}

/* Les fils ouverts se mettent à jour quand l'autre personne écrit */
Store.onChange(() => refreshThread());

Object.assign(ACTIONS, {
  'open-thread': (d) => {
    const it = find(d.col, d.id); if (!it) return;
    if (d.col === 'items') { ui.mod = it.module; itemForm(it); } else taskForm(it);
    setTimeout(() => { const i = document.querySelector('#sheet [data-cinput]'); if (i) i.scrollIntoView({ block: 'center' }); }, 300);
  },
});
