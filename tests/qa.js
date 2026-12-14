/* Batterie de tests de l'appli (outil de développement, jamais chargé par les utilisateurs).
 * À lancer AVANT CHAQUE MISE À JOUR, sur une copie locale, au format téléphone puis ordinateur :
 *   const s = document.createElement('script'); s.src = 'tests/qa.js?' + Date.now(); document.head.appendChild(s);
 *   puis : await QA.run()   → rapport { visuel, fonctionnel, erreurs }
 * Les tests utilisent des données d'essai : ne jamais les lancer sur des données réelles.
 */
window.QA = (() => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errors = [];
  window.addEventListener('error', (e) => errors.push(e.message));
  const origErr = console.error; console.error = (...a) => { errors.push(a.join(' ')); origErr(...a); };

  /* ---------- Contrôles visuels ---------- */
  const visible = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && !(e.closest('details:not([open])') && !e.closest('summary')); };
  function overlaps(root) {
    const els = [...root.querySelectorAll('b,small,span,button,a,input,select,textarea,time,h1,h2,h3,h4,p,label,summary,em,svg')].filter((e) => visible(e) && !e.closest('svg.plan') && !e.closest('.selbar,.fab,.tabbar'));  // les barres flottantes recouvrent volontairement le contenu qui défile
    const out = [];
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
      const a = els[i], b = els[j]; if (a.contains(b) || b.contains(a)) continue;
      const r1 = a.getBoundingClientRect(), r2 = b.getBoundingClientRect();
      const w = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left), h = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top);
      if (w > 2 && h > 2) out.push(`chevauchement : « ${(a.textContent || a.tagName).trim().slice(0, 25)} » × « ${(b.textContent || b.tagName).trim().slice(0, 25)} »`);
    }
    return out;
  }
  /* Cartes collées : deux blocs visuels l'un sous l'autre sans espace */
  function glued(root) {
    const isBox = (e) => { const cs = getComputedStyle(e); return cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.boxShadow !== 'none' || parseFloat(cs.borderTopWidth) > 0; };
    const out = [];
    const containers = [root, ...root.querySelectorAll('.venue-grid,.table-grid,.notes')];
    containers.forEach((c) => {
      const kids = [...c.children].filter((e) => visible(e) && getComputedStyle(e).position !== 'fixed' && getComputedStyle(e).position !== 'sticky');
      for (let i = 0; i + 1 < kids.length; i++) {
        const a = kids[i], b = kids[i + 1];
        const blockA = isBox(a) || a.matches('.kpis,.tiles,.stats,.venue-grid,.table-grid,.list,.card');
        const blockB = isBox(b) || b.matches('.kpis,.tiles,.stats,.venue-grid,.table-grid,.list,.card');
        if (!blockA || !blockB) continue;
        const r1 = a.getBoundingClientRect(), r2 = b.getBoundingClientRect();
        const horiz = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left);
        const gap = r2.top - r1.bottom;
        if (horiz > 40 && gap > -1 && gap < 6) out.push(`blocs collés (${Math.round(gap)} px) : ${a.className || a.tagName} → ${b.className || b.tagName}`);
        if (horiz > 40 && gap < -1) out.push(`blocs superposés (${Math.round(gap)} px) : ${a.className || a.tagName} → ${b.className || b.tagName}`);
      }
    });
    return out;
  }
  function overflow(root) {
    // éléments qui sortent de leur cadre (carte, liste, formulaire)
    const clipped = [...root.querySelectorAll('input,select,textarea,button,b,small,span,p')].filter((e) => {
      if (!visible(e) || e.closest('.chips,.tray-list,.cmp-wrap,svg')) return false;
      const box = e.parentElement && e.parentElement.closest('.card,.list,.sheet-body'); if (!box) return false;
      const r = e.getBoundingClientRect(), b = box.getBoundingClientRect();
      return r.right > b.right + 1 || r.left < b.left - 1;
    }).slice(0, 5).map((e) => `sort de son cadre : ${e.tagName} « ${(e.textContent || e.placeholder || e.name || '').trim().slice(0, 25)} »`);
    return clipped.concat([...root.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !e.closest('.chips,.tray-list,.cmp-wrap'); })
      .slice(0, 5).map((e) => `déborde à droite : ${e.tagName}.${e.className}`));
  }
  function checkScreen(label) {
    const main = document.querySelector('#main');
    main.querySelectorAll('details').forEach((d) => { d.open = true; });
    const issues = [...overlaps(main), ...glued(main), ...overflow(main)];
    if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('la page entière déborde horizontalement');
    main.querySelectorAll('details').forEach((d) => { d.open = false; });
    return issues.length ? { [label]: [...new Set(issues)].slice(0, 8) } : {};
  }
  function checkForm(label, open) {
    open();
    const sh = document.querySelector('#sheet'); sh.hidden = false; sh.classList.add('open');
    const p = sh.querySelector('.sheet-panel'); p.style.transition = 'none'; p.style.maxHeight = 'none';
    const issues = [...overlaps(p), ...overflow(p)];
    sh.classList.remove('open'); sh.hidden = true; sh.innerHTML = '';
    return issues.length ? { ['formulaire ' + label]: [...new Set(issues)].slice(0, 6) } : {};
  }

  /* ---------- Données d'essai ---------- */
  function seed() {
    localStorage.clear(); Store.replaceAll(Defaults.create());
    applyChecklistUpdates(); applyModuleUpdates(true); applyDayofUpdates(true);
    Store.setSettings({ date: '2027-09-18', budget: 28000, guestTarget: 140, mairieName: 'Mairie de Vedène', mairieAddr: 'Place de la Mairie, 84270 Vedène', receptionPlace: 'Domaine des Oliviers', receptionAddr: 'Route de Vienne, 69007 Lyon', palette: ['#66785a', '#f1dcd5', '#b58f55'], albumUrl: 'https://photos.app.goo.gl/test' });
    const ev = ['Cérémonie', "Vin d'honneur", 'Dîner', 'Brunch'];
    const a = Store.upsert('guests', { first: 'Marie-Christine', last: 'de La Rochefoucauld', side: 'p1', group: 'Famille Durand très longue', type: 'Adulte', rsvp: 'yes', events: ev, diet: 'Végétarien', meal: 'Poisson', shuttle: 'Aller + retour 2h', flags: ['Mobilité réduite (PMR)'] });
    const b = Store.upsert('guests', { first: 'Paul', last: 'Durand', side: 'p1', group: 'Famille Durand très longue', type: 'Adulte', rsvp: 'yes', events: ev, diet: 'Aucun', partner: a.id, with: [a.id] });
    Store.upsert('guests', { ...find('guests', a.id), partner: b.id });
    Store.upsert('guests', { first: 'Léo', last: 'Durand', side: 'p1', group: 'Famille Durand très longue', type: 'Enfant', age: '6', parents: [a.id, b.id], rsvp: 'yes', events: ev, diet: 'Aucun' });
    Store.upsert('guests', { first: 'Léa', last: 'Martin', side: 'p2', group: 'Amis', type: 'Adulte', rsvp: 'pending', events: ev, diet: 'Aucun' });
    ACTIONS['gen-tables']();
    const T = Store.state.tables; Store.upsertMany('guests', [{ ...find('guests', a.id), table: T[1].id, seat: 0 }, { ...find('guests', b.id), table: T[2].id, seat: 0 }]);
    Store.upsert('expenses', { label: 'Domaine des Oliviers — location du week-end complet', cat: 'Lieu de réception', estimated: 7000, actual: 6800, paid: 2000, due: '2027-03-01', payer: 'Les deux' });
    Store.upsert('vendors', { name: 'Studio Lumière & Compagnie', cat: 'Photographe', status: 'booked', price: 2400, phone: '0600000000', rating: '5', arrival: '13:00', docs: 'Devis | https://example.com/a.pdf' });
    Store.upsert('vendors', { name: 'Traiteur A', cat: 'Traiteur', status: 'quote', price: 9000, included: 'Service, vaisselle' });
    Store.upsert('vendors', { name: 'Traiteur B', cat: 'Traiteur', status: 'quote', price: 10500 });
    Store.upsert('party', { name: 'Julien Moreau-Lefebvre', role: 'Témoin', side: 'p1', phone: '0611111111', missions: [{ text: 'Préparer un discours', done: false }] });
    Store.upsert('deco', { title: 'Photophores en verre recyclé', zone: 'Tables', status: 'tobuy', qty: 30, cost: 3.5 });
    Store.upsert('notes', { title: 'Discours', tag: 'Discours & vœux', content: 'Texte '.repeat(40), vis: 'couple' });
    if (typeof VENUES_DATA !== 'undefined') Store.upsertMany('venues', VENUES_DATA.slice(0, 12).map((v) => ({ ...v, id: uid() })));
    const t = Store.state.tasks; Store.upsertMany('tasks', [{ ...t[0], status: 'done' }, { ...t[1], status: 'doing', subtasks: [{ text: 'Appeler', done: true }] }, { ...t[2], status: 'review', dependsOn: [t[5].id] }]);
    localStorage.setItem('wedding-app-me-v1', 'Anatole');
    Store.upsert('comments', { id: uid(), target: 'tasks:' + t[1].id, author: 'Agathe', text: 'Commentaire de test assez long pour vérifier le retour à la ligne.', at: new Date().toISOString() });
  }

  /* ---------- Contrôles de fonctionnement ---------- */
  async function functional() {
    const fails = [];
    const ok = (cond, msg) => { if (!cond) fails.push(msg); };
    const step = async (name, fn) => { try { await fn(); } catch (e) { fails.push(`${name} : ${e.message}`); } };
    const S_ = () => Store.state;
    const oc = window.confirm, op = window.prompt, oo = window.open, opr = window.print;
    window.confirm = () => true; window.prompt = () => 'https://example.com/img.jpg'; window.open = () => null; window.print = () => {};

    // tous les écrans s'affichent
    const routes = ['home', 'tasks', 'guests', 'budget', 'more', 'venues', 'vendors', 'party', 'tables', 'deco', 'dayof', 'live', 'notes', 'settings', 'modules', 'calc', 'search', 'contacts', 'mod:' + S_().modules[0].id];
    for (const r of routes) await step('écran ' + r, () => { go(r); ok(document.querySelector('#main').children.length > 0, `écran ${r} vide`); });

    // encarts dépliables : restent ouverts après un rafraîchissement
    for (const r of ['home', 'guests', 'tasks', 'venues']) await step('encart ' + r, () => {
      go(r); const d = document.querySelector('#main details'); if (!d) return;
      d.open = true; d.dispatchEvent(new Event('toggle')); render();
      const d2 = document.querySelector('#main details'); ok(d2 && d2.open, `encart dépliable de « ${r} » refermé après rafraîchissement`);
      d2.open = false; d2.dispatchEvent(new Event('toggle'));
    });

    // formulaires : ouverture + enregistrement
    const forms = {
      tâche: () => taskForm(S_().tasks[1]), invité: () => guestForm(S_().guests[0]), dépense: () => expenseForm(S_().expenses[0]),
      prestataire: () => vendorForm(S_().vendors[0]), lieu: () => venueForm(S_().venues[0]), note: () => rateForm(S_().venues[0]),
      témoin: () => partyForm(S_().party[0]), table: () => tableForm(S_().tables[0]), déco: () => decoForm(S_().deco[0]),
      'jour J': () => dayofForm(S_().dayof[0]), 'note texte': () => noteForm(S_().notes[0]), réglages: () => settingsForm(),
      module: () => moduleForm(S_().modules[0]), élément: () => { ui.mod = S_().modules[0].id; itemForm(S_().items[0]); },
      assistant: () => wizardForm(), répartition: () => splitForm(),
    };
    for (const [k, fn] of Object.entries(forms)) await step('formulaire ' + k, async () => {
      fn(); const f = document.querySelector('#sheet form'); ok(!!f, `formulaire ${k} ne s'ouvre pas`);
      if (f) { f.requestSubmit(); await wait(30); }
      closeSheet(); await wait(5);
    });

    // actions clés
    await step('statut de tâche', () => { const t = S_().tasks[4]; pickStatus('tasks', t.id); document.querySelector('#sheet [data-pick="doing"]').click(); ok(find('tasks', t.id).status === 'doing', 'statut de tâche non changé'); });
    await step('réponse invité', () => { const g = S_().guests[3]; ACTIONS['cycle-rsvp']({ id: g.id }); ok(find('guests', g.id).rsvp !== g.rsvp, 'réponse invité non changée'); });
    await step('sélection multiple', () => { go('guests'); ACTIONS['gsel-mode'](); ACTIONS['gsel-all'](); ok(ui.guests.sel.size === S_().guests.length, 'tout cocher incomplet'); bulkGuests(); document.querySelector('#sheet [data-pick="std1"]').click(); ok(S_().guests.every((g) => g.saveDate), 'action groupée non appliquée'); ACTIONS['gsel-mode'](); });
    await step('plan de table', () => { go('tables'); const g = S_().guests.find((x) => !x.table); if (g) { ACTIONS['seat-pick']({ id: g.id }); ACTIONS['seat-tap']({ t: S_().tables[3].id, i: '0' }); ok(find('guests', g.id).table === S_().tables[3].id, 'placement à table non fait'); } });
    await step('mission', () => { const p = S_().party[0]; ACTIONS['toggle-mission']({ id: p.id, i: '0' }); ok(find('party', p.id).missions[0].done, 'mission non cochée'); });
    await step('comparateurs', () => { ui.venues.mode = 'compare'; go('venues'); ok(!!document.querySelector('.cmp'), 'comparateur de lieux vide'); ui.venues.mode = 'cards'; go('vendors'); ACTIONS.vcompare(); ok(!!document.querySelector('.cmp'), 'comparateur de devis vide'); ACTIONS['vcompare-off'](); });
    await step('recherche', () => { go('search'); const i = document.querySelector('[data-search]'); i.value = 'Durand'; i.dispatchEvent(new Event('input', { bubbles: true })); ok(document.querySelectorAll('#search-out .row').length > 0, 'recherche sans résultat'); });
    await step('calculateur', () => { go('calc'); const i = document.querySelector('[data-calc="adults"]'); i.value = '100'; i.dispatchEvent(new Event('input', { bubbles: true })); ok(/50 bouteilles/.test(document.querySelector('#calc-out').textContent), 'calculateur non mis à jour'); });
    await step('vue famille', () => { ACTIONS['preview-family'](); ok(document.querySelector('.tabbar [data-go="budget"]').hidden, 'budget visible en vue famille'); ACTIONS['preview-off'](); });
    await step('commentaire', () => { taskForm(S_().tasks[1]); document.querySelector('[data-cinput]').value = 'ok'; sendComment(); ok(S_().comments.length >= 2, 'commentaire non envoyé'); closeSheet(); });
    await step('sauvegarde', () => { Store.backupNow('test'); ok(Store.backups().length > 0, 'aucune sauvegarde'); });
    await step('lieu supprimé non reproposé', async () => {
      const before = missingVenueData().length;
      const v = S_().venues.find((x) => VENUES_DATA.some((d) => deaccent(d.name) === deaccent(x.name)));
      Store.remove('venues', v.id);
      ok(missingVenueData().length === before, 'un lieu supprimé revient dans « lieux à ajouter »');
      ok(venueDataSplit().deleted.some((d) => deaccent(d.name) === deaccent(v.name)), 'lieu supprimé absent de la liste « Revoir »');
      go('venues'); ok(!!document.querySelector('[data-a="restore-venues"]'), 'lien « Revoir » absent');
      importVenueData(); ok(!S_().venues.some((x) => deaccent(x.name) === deaccent(v.name)), 'l\'import a recréé le lieu supprimé');
      const renamed = S_().venues.find((x) => x.dataKey && x.id !== v.id);
      const orig = renamed.name; Store.upsert('venues', { ...renamed, name: orig + ' (renommé)' }); Store.remove('venues', renamed.id);
      ok(!missingVenueData().some((d) => deaccent(d.name) === deaccent(orig)), 'lieu renommé puis supprimé reproposé');
      ACTIONS['restore-venues'](); await new Promise((r) => setTimeout(r, 50));
      document.querySelector(`#sheet [data-pick="${deaccent(v.name)}"]`).click();
      ok(S_().venues.some((x) => deaccent(x.name) === deaccent(v.name)), 'restauration du lieu impossible');
    });
    await step('fusion synchro', () => {
      const st = JSON.parse(JSON.stringify(Store.state));
      // étape validée sur un appareil, restée « à faire » (pré-remplie, plus récente) sur l'autre
      const task = st.tasks.find((t) => t.id.startsWith('x'));
      const local = { ...st, tasks: st.tasks.map((t) => (t.id === task.id ? { ...t, status: 'todo', done: false, _u: Date.now() + 1000 } : t)) };
      const remoteS = { ...st, tasks: st.tasks.map((t) => (t.id === task.id ? { ...t, status: 'done', done: true, _u: 5 } : t)) };
      ok(Store._merge(local, remoteS).tasks.find((t) => t.id === task.id).status === 'done', 'une étape validée est écrasée par la version pré-remplie');
      ok(Store._merge(remoteS, local).tasks.find((t) => t.id === task.id).status === 'done', 'une étape validée est écrasée (sens inverse)');
      // lieu supprimé sur un appareil, importé (non modifié) plus tard sur l'autre
      const d = VENUES_DATA[0];
      const imp = { ...st, venues: [{ ...d, id: 'zz1', status: 'toVisit', _u: Date.now() + 5000 }] };
      const del = { ...st, venues: [], _deleted: { ...st._deleted, venues: { abc: { at: 10, key: d.name.trim().toLowerCase() } } } };
      ok(!Store._merge(imp, del).venues.length, 'un lieu supprimé ressuscite à la synchro');
      ok(!Store._merge(del, imp).venues.length, 'un lieu supprimé ressuscite à la synchro (sens inverse)');
      // mais un lieu noté par l'autre appareil après la suppression est conservé
      const rated = { ...st, venues: [{ ...d, id: 'zz2', status: 'fav', _u: Date.now() + 5000 }] };
      ok(Store._merge(rated, del).venues.length === 1, 'un lieu retravaillé après suppression est perdu');
      // après « Tout réinitialiser », la liste peut être réimportée
      const reset = { ...del, _deleted: { venues: { abc: { at: 10, key: d.name.trim().toLowerCase(), reset: true } } } };
      ok(Store._merge({ ...imp, _deleted: reset._deleted }, reset).venues.length === 1, 'réimport impossible après réinitialisation');
    });
    await step('modules', () => { ok(S_().modules.length >= 35, 'modules manquants'); go('mod:' + S_().modules[0].id); pickStatus('items', S_().items[0].id); document.querySelector('#sheet [data-pick="done"]').click(); ok(find('items', S_().items[0].id).status === 'done', 'élément de module non validé'); });

    window.confirm = oc; window.prompt = op; window.open = oo; window.print = opr;
    await wait(300); closeSheet();
    return fails;
  }

  /* ---------- Contrôles visuels : tous les écrans et formulaires ---------- */
  function visual() {
    let res = {};
    const screens = ['home', 'tasks', 'guests', 'budget', 'more', 'venues', 'vendors', 'party', 'tables', 'deco', 'dayof', 'live', 'notes', 'settings', 'modules', 'calc', 'search', 'contacts', 'mod:' + Store.state.modules[0].id];
    screens.forEach((r) => { go(r); res = { ...res, ...checkScreen(r) }; });
    ['list', 'due', 'who'].forEach((t) => { ui.budget.tab = t; go('budget'); res = { ...res, ...checkScreen('budget-' + t) }; }); ui.budget.tab = 'overview';
    ui.venues.mode = 'compare'; go('venues'); res = { ...res, ...checkScreen('lieux-comparer') }; ui.venues.mode = 'cards';
    ui.vendors.mode = 'compare'; go('vendors'); res = { ...res, ...checkScreen('devis-comparer') }; ui.vendors.mode = 'cards';
    ui.guests.sel = new Set(); go('guests'); res = { ...res, ...checkScreen('invités-sélection') }; ui.guests.sel = null;
    ui.preview = true; ['home', 'settings', 'more'].forEach((r) => { go(r); res = { ...res, ...checkScreen('famille-' + r) }; }); ui.preview = false;
    const S_ = Store.state;
    const forms = { tâche: () => taskForm(S_.tasks[2]), invité: () => guestForm(S_.guests[0]), prestataire: () => vendorForm(S_.vendors[0]), lieu: () => venueForm(S_.venues[0]),
      assistant: () => wizardForm(), répartition: () => splitForm(), dépense: () => expenseForm(S_.expenses[0]), réglages: () => settingsForm(), module: () => moduleForm(S_.modules[0]) };
    Object.entries(forms).forEach(([k, fn]) => { res = { ...res, ...checkForm(k, fn) }; });
    go('home');
    return res;
  }

  async function run() {
    errors.length = 0;
    seed(); await wait(200);
    const fonctionnel = await functional();
    seed(); await wait(200);
    const visuel = visual();
    return { largeur: innerWidth, visuel, fonctionnel, erreurs: [...new Set(errors)] };
  }
  return { run, seed, visual, functional };
})();
