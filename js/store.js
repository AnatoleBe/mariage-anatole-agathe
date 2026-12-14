/* Stockage local + synchronisation temps réel (Firebase Realtime Database via REST/SSE, sans SDK)
 *
 * Structure distante :  weddings/<code>/settings              -> objet
 *                       weddings/<code>/<collection>/<id>     -> un élément
 *                       weddings/<code>/_deleted/<col>/<id>   -> trace d'une suppression
 *                       backups/<code>/<AAAA-MM-JJ>           -> sauvegarde quotidienne
 *
 * Principe de sécurité : on ne REMPLACE jamais des données, on les FUSIONNE.
 * - chaque élément porte la date de sa dernière modification (_u) : la plus récente gagne ;
 * - un même élément saisi sur deux téléphones (même tâche, même invité…) est reconnu par son nom ;
 * - les suppressions laissent une trace (_deleted) pour ne pas « ressusciter » un élément supprimé ;
 * - une sauvegarde locale est faite avant toute opération sensible, et une sauvegarde en ligne chaque jour.
 */
const Store = (() => {
  const LS_DATA = 'wedding-app-data-v1';
  const LS_SYNC = 'wedding-app-sync-v1';
  const LS_QUEUE = 'wedding-app-queue-v1';
  const LS_BACKUPS = 'wedding-app-backups-v1';
  const LS_DAY = 'wedding-app-backup-day-v1';

  const toArr = (v) => (Array.isArray(v) ? v.filter(Boolean) : v && typeof v === 'object' ? Object.values(v).filter(Boolean) : []);
  const low = (s) => String(s || '').trim().toLowerCase();
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const today = () => new Date().toISOString().slice(0, 10);

  function normItem(col, it) {
    if (col === 'party') it.missions = toArr(it.missions);
    if ((col === 'tasks' || col === 'items') && !it.status) it.status = it.done ? 'done' : 'todo';
    if (col === 'guests') { it.events = toArr(it.events); it.avoid = toArr(it.avoid); it.parents = toArr(it.parents); it.with = toArr(it.with); it.flags = toArr(it.flags); }
    if (col === 'tasks') { it.subtasks = toArr(it.subtasks); it.dependsOn = toArr(it.dependsOn); }
    return it;
  }

  function normSettings(st) {
    st.palette = toArr(st.palette);
    st.moodboard = toArr(st.moodboard);
    st.budgetSplit = toArr(st.budgetSplit);
    // chaîne « budget,venues » : une liste vide serait supprimée par Firebase
    if (typeof st.hiddenModules !== 'string') st.hiddenModules = Array.isArray(st.hiddenModules) ? st.hiddenModules.join(',') : '';
    st.familyHidden = Array.isArray(st.familyHidden) ? st.familyHidden.join(',') : typeof st.familyHidden === 'string' ? st.familyHidden : 'budget';
  }

  function normalize(s) {
    const d = Defaults.create();
    const out = { settings: Object.assign(Defaults.settings(), (s && s.settings) || {}) };
    normSettings(out.settings);
    for (const c of COLLECTIONS) {
      out[c] = s && s[c] !== undefined ? toArr(s[c]).map((it) => normItem(c, it)) : d[c];
    }
    out._deleted = {};
    Object.entries((s && s._deleted) || {}).forEach(([c, m]) => { out._deleted[c] = { ...(m || {}) }; });
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(LS_DATA);
      if (raw) return normalize(JSON.parse(raw));
    } catch (e) { /* données corrompues : on repart des valeurs par défaut */ }
    return Defaults.create();
  }

  let state = load();
  if (!state._deleted) state._deleted = {};
  const listeners = [];
  let sync = JSON.parse(localStorage.getItem(LS_SYNC) || 'null'); // {url, code}
  let queue = JSON.parse(localStorage.getItem(LS_QUEUE) || '[]');
  let es = null;
  let status = 'local'; // local | connecting | online | offline
  let cloudBackup = 'unknown'; // ok | denied | unknown
  let ready = !sync; // données partagées reçues au moins une fois depuis l'ouverture
  const readyFns = [];
  let lastRx = 0; let lastErr = ''; let mode = 'sse'; // sse = temps réel, rest = relève régulière
  /* Règles fournies par l'appli : élément pré-rempli jamais modifié, référence d'origine d'un élément importé */
  const hooks = { pristine: () => false, ref: () => '' };

  const persist = () => localStorage.setItem(LS_DATA, JSON.stringify(state));
  const emit = (remote) => listeners.forEach((fn) => fn(remote));

  /* ---------- Sauvegardes locales ---------- */
  function stats(s) {
    return {
      guests: (s.guests || []).length,
      tasksDone: (s.tasks || []).filter((t) => t.status === 'done').length,
      expenses: (s.expenses || []).length,
      vendors: (s.vendors || []).length,
      notes: (s.notes || []).length,
      other: ['venues', 'party', 'deco', 'items', 'comments'].reduce((a, c) => a + (s[c] || []).length, 0),
    };
  }
  /* Y a-t-il autre chose que les valeurs de départ ? */
  function hasUserData(s) {
    const st = stats(s);
    return st.guests + st.tasksDone + st.expenses + st.vendors + st.notes + st.other > 0
      || (s.tasks || []).some((t) => t.status && t.status !== 'todo') || !!(s.settings && (s.settings.date || num0(s.settings.budget)));
  }
  const num0 = (v) => +v || 0;

  function readBackups() { try { return JSON.parse(localStorage.getItem(LS_BACKUPS) || '[]'); } catch (e) { return []; } }
  function backup(reason, data = state) {
    if (!hasUserData(data)) return;
    const list = readBackups();
    const json = JSON.stringify(data);
    if (list[0] && JSON.stringify(list[0].data) === json) return;
    list.unshift({ at: new Date().toISOString(), reason, stats: stats(data), data: clone(data) });
    while (list.length > 10) list.pop();
    for (;;) {
      try { localStorage.setItem(LS_BACKUPS, JSON.stringify(list)); return; } catch (e) {
        if (list.length <= 2) return; list.pop(); // mémoire pleine : on garde les plus récentes
      }
    }
  }
  function dailyBackup() {
    if (localStorage.getItem(LS_DAY) === today()) return;
    backup('Sauvegarde du jour');
    localStorage.setItem(LS_DAY, today());
  }
  dailyBackup();

  /* ---------- API de mutation ---------- */
  /* Un élément enregistré est vivant : on efface une éventuelle trace de suppression */
  function revive(col, id) {
    if (state._deleted[col] && state._deleted[col][id]) { delete state._deleted[col][id]; remote('DELETE', `_deleted/${col}/${id}`); }
  }

  function upsert(col, item) {
    if (!item.id) item.id = uid();
    item._u = Date.now();
    revive(col, item.id);
    const list = state[col];
    const i = list.findIndex((x) => x.id === item.id);
    if (i >= 0) list[i] = item; else list.push(item);
    persist(); emit(false);
    remote('PUT', `${col}/${item.id}`, item);
    return item;
  }

  function tomb(col, item) {
    const t = { at: Date.now(), key: NATURAL[col] ? NATURAL[col](item) || '' : '' };
    const ref = item.dataKey || hooks.ref(col, item); // élément venu d'une liste fournie : ne plus le reproposer
    if (ref) t.ref = ref;
    (state._deleted[col] = state._deleted[col] || {})[item.id] = t;
    remote('PUT', `_deleted/${col}/${item.id}`, t);
  }

  function remove(col, id) {
    const it = state[col].find((x) => x.id === id);
    state[col] = state[col].filter((x) => x.id !== id);
    if (it) tomb(col, it);
    persist(); emit(false);
    remote('DELETE', `${col}/${id}`);
  }

  /* Modifications groupées : un seul rafraîchissement de l'écran */
  /* seed = élément pré-rempli (étapes, modules, lieux de la liste) : il ne doit jamais
     écraser une donnée saisie ailleurs → date « ancienne » et pas d'envoi avant d'avoir reçu la base */
  function upsertMany(col, items, { seed = false } = {}) {
    const now = Date.now();
    items.forEach((item) => {
      if (!item.id) item.id = uid();
      item._u = seed ? 1 : now;
      revive(col, item.id);
      const list = state[col];
      const i = list.findIndex((x) => x.id === item.id);
      if (i >= 0) list[i] = item; else list.push(item);
    });
    persist(); emit(false);
    if (!seed || ready) items.forEach((item) => remote('PUT', `${col}/${item.id}`, item));
  }

  /* Oublie des traces de suppression (ex. lieu supprimé que l'on remet volontairement) */
  function forget(col, test) {
    const m = state._deleted[col] || {};
    Object.entries(m).forEach(([id, t]) => { if (test(t || {})) { delete m[id]; remote('DELETE', `_deleted/${col}/${id}`); } });
    persist(); emit(false);
  }

  function removeMany(col, ids) {
    const set = new Set(ids);
    state[col].filter((x) => set.has(x.id)).forEach((it) => tomb(col, it));
    state[col] = state[col].filter((x) => !set.has(x.id));
    persist(); emit(false);
    ids.forEach((id) => remote('DELETE', `${col}/${id}`));
  }

  function setSettings(patch) {
    Object.assign(state.settings, patch);
    persist(); emit(false);
    remote('PATCH', 'settings', patch);
  }

  /* Remise à zéro volontaire (bouton « Tout réinitialiser ») : sauvegarde d'abord */
  function replaceAll(data) {
    backup('Avant réinitialisation');
    const old = state;
    state = normalize(data);
    COLLECTIONS.forEach((c) => old[c].forEach((it) => {
      if (!state[c].some((x) => x.id === it.id)) (state._deleted[c] = state._deleted[c] || {})[it.id] = { at: Date.now(), key: NATURAL[c] ? NATURAL[c](it) || '' : '', reset: true };
    }));
    persist(); emit(false);
    if (sync) uploadAll();
  }

  /* ---------- Fusion ---------- */
  /* Clé « naturelle » : reconnaît le même élément saisi sur deux appareils (identifiants différents) */
  const NATURAL = {
    tasks: (x) => x.title && 't|' + low(x.title),
    dayof: (x) => x.title && (x.time || '') + '|' + low(x.title),
    guests: (x) => (x.first || x.last) && low(x.first) + '|' + low(x.last),
    tables: (x) => x.name && low(x.name),
    expenses: (x) => x.label && low(x.label) + '|' + low(x.cat),
    vendors: (x) => x.name && low(x.name) + '|' + low(x.cat),
    venues: (x) => x.name && low(x.name),
    party: (x) => x.name && low(x.name),
    deco: (x) => x.title && low(x.title) + '|' + low(x.zone),
    notes: (x) => x.title && low(x.title),
    modules: (x) => x.name && low(x.name),
    items: (x) => x.title && (x.module || '') + '|' + low(x.title),
    invites: () => '',
    comments: (x) => x.at && (x.author || '') + '|' + x.at,
  };
  const ORDER = ['modules', 'venues', 'vendors', 'tables', 'guests', ...COLLECTIONS.filter((c) => !['modules', 'venues', 'vendors', 'tables', 'guests', 'comments'].includes(c)), 'comments'];

  /* Quand aucune date ne départage, on garde la version la plus « remplie » */
  function richness(x) {
    let n = 0;
    Object.entries(x).forEach(([k, v]) => {
      if (k === 'id' || k === '_u') return;
      if (Array.isArray(v) ? v.length : v !== '' && v !== null && v !== undefined && v !== false) n++;
    });
    if (x.status && !['todo', ''].includes(x.status)) n += 5;
    if (x.rsvp && x.rsvp !== 'pending') n += 3;
    return n;
  }
  /* Élément de départ jamais modifié (tâche ou moment du jour J pré-rempli) */
  function pristine(c, x) {
    if (x._u) return false;
    if (c === 'tasks') return (!x.status || x.status === 'todo') && !x.notes && (!x.who || x.who === 'both') && !x.dueDate;
    if (c === 'dayof') return !x.who && !x.notes;
    return false;
  }
  function pick(r, l, c) {
    const ru = r._u || 0; const lu = l._u || 0;
    // un élément pré-rempli resté intact ne l'emporte jamais sur une saisie (tâche validée…)
    const pr = hooks.pristine(c, r); const pl = hooks.pristine(c, l);
    if (pl && !pr) return r;
    if (pr && !pl) return l;
    if (ru !== lu) return lu > ru ? l : r;
    if (pristine(c, l)) return r;
    if (pristine(c, r)) return l;
    return richness(l) > richness(r) ? l : r;
  }
  const emptyVal = (v) => v === '' || v === null || v === undefined || v === 0 || (Array.isArray(v) && !v.length);

  /* Fusionne deux états complets. revive = restauration volontaire : on efface les traces de suppression */
  function mergeStates(local, remoteS, { revive = false } = {}) {
    const out = { _deleted: {} };
    // traces de suppression : union
    [remoteS._deleted || {}, local._deleted || {}].forEach((d) => Object.entries(d).forEach(([c, m]) => Object.entries(m || {}).forEach(([id, t]) => {
      const cur = ((out._deleted[c] = out._deleted[c] || {})[id]);
      if (!cur || (t.at || 0) > (cur.at || 0)) out._deleted[c][id] = t;
    })));
    if (revive) COLLECTIONS.forEach((c) => (local[c] || []).forEach((it) => { if (out._deleted[c]) delete out._deleted[c][it.id]; }));
    const idMaps = {};
    for (const c of ORDER) {
      const dead = out._deleted[c] || {};
      const deadKeys = new Map(Object.values(dead).filter((t) => t.key).map((t) => [t.key, t.at || 0]));
      // suppressions volontaires (pas « Tout réinitialiser ») : un élément pré-rempli intact du même nom reste supprimé
      const userDead = new Set();
      Object.values(dead).forEach((t) => { if (t && !t.reset) { if (t.key) userDead.add(t.key); if (t.ref) userDead.add('ref:' + t.ref); } });
      const killed = (x, k) => hooks.pristine(c, x) && ((k && userDead.has(k)) || userDead.has('ref:' + (x.dataKey || hooks.ref(c, x))));
      const map = new Map();
      const byKey = new Map();
      (remoteS[c] || []).forEach((r) => {
        if (dead[r.id]) return;
        const k = NATURAL[c](r);
        if (killed(r, k)) return; // recréé ailleurs par erreur : on le retire
        map.set(r.id, r); if (k) byKey.set(k, r.id);
      });
      idMaps[c] = {};
      for (const l0 of local[c] || []) {
        if (dead[l0.id]) continue;
        const l = remap(c, l0, idMaps);
        const k = NATURAL[c](l);
        if (killed(l, k)) continue;
        if (map.has(l.id)) { map.set(l.id, pick(map.get(l.id), l, c)); continue; }
        if (k && byKey.has(k)) {
          const rid = byKey.get(k);
          idMaps[c][l.id] = rid;
          map.set(rid, { ...pick(map.get(rid), l, c), id: rid });
          continue;
        }
        if (k && deadKeys.has(k) && (l._u || 0) <= deadKeys.get(k)) continue; // supprimé ailleurs
        map.set(l.id, l);
      }
      out[c] = [...map.values()].map((it) => normItem(c, it));
    }
    // références internes : on remet à jour les identifiants fusionnés
    COLLECTIONS.forEach((c) => { out[c] = out[c].map((it) => remap(c, it, idMaps)); });
    // réglages : ceux de la base, complétés par ceux du téléphone quand ils manquent
    const rs = remoteS.settings || {}; const ls = local.settings || {};
    out.settings = { ...rs };
    Object.keys(ls).forEach((k) => {
      if (['familyHidden', 'hiddenModules', 'useTheme'].includes(k) && k in rs) return;
      if (emptyVal(rs[k]) && !emptyVal(ls[k])) out.settings[k] = ls[k];
    });
    ['palette', 'moodboard'].forEach((k) => { out.settings[k] = [...new Set([...toArr(rs[k]), ...toArr(ls[k])])]; });
    normSettings(out.settings);
    return out;
  }

  function remap(c, it, idMaps) {
    const m = (col, id) => (id && idMaps[col] && idMaps[col][id]) || id;
    const x = { ...it };
    if (c === 'guests') {
      x.parents = toArr(x.parents).map((id) => m('guests', id));
      x.avoid = toArr(x.avoid).map((id) => m('guests', id));
      if (x.partner) x.partner = m('guests', x.partner);
      if (x.table) x.table = m('tables', x.table);
    }
    if (c === 'items' && x.module) x.module = m('modules', x.module);
    if (c === 'expenses' && x.vendor) x.vendor = m('vendors', x.vendor);
    if (c === 'vendors' && x.venue) x.venue = m('venues', x.venue);
    if (c === 'comments' && x.target) { const [col, id] = x.target.split(':'); x.target = col + ':' + m(col, id); }
    return x;
  }

  /* Envoie à la base uniquement ce qui diffère (jamais d'écrasement global) */
  function pushDiff(merged, remoteS) {
    COLLECTIONS.forEach((c) => {
      const rmap = new Map((remoteS[c] || []).map((x) => [x.id, JSON.stringify(x)]));
      merged[c].forEach((it) => { if (rmap.get(it.id) !== JSON.stringify(it)) remote('PUT', `${c}/${it.id}`, it); });
      const keep = new Set(merged[c].map((x) => x.id));
      (remoteS[c] || []).forEach((r) => { if (!keep.has(r.id)) remote('DELETE', `${c}/${r.id}`); });
    });
    Object.entries(merged._deleted).forEach(([c, m]) => Object.entries(m).forEach(([id, t]) => {
      const r = remoteS._deleted && remoteS._deleted[c] && remoteS._deleted[c][id];
      if (!r || JSON.stringify(r) !== JSON.stringify(t)) remote('PUT', `_deleted/${c}/${id}`, t);
    }));
    Object.entries((remoteS._deleted) || {}).forEach(([c, m]) => Object.keys(m || {}).forEach((id) => {
      if (!merged._deleted[c] || !merged._deleted[c][id]) remote('DELETE', `_deleted/${c}/${id}`);
    }));
    const patch = {};
    Object.keys(merged.settings).forEach((k) => {
      if (JSON.stringify(merged.settings[k]) !== JSON.stringify((remoteS.settings || {})[k])) patch[k] = merged.settings[k];
    });
    if (Object.keys(patch).length) remote('PATCH', 'settings', patch);
  }

  /* Importer un fichier ou restaurer une sauvegarde : fusion, jamais remplacement */
  function mergeIn(data, { revive = true } = {}) {
    backup('Avant restauration');
    const before = clone(state);
    state = mergeStates(normalize(data), state, { revive });
    persist(); emit(false);
    if (sync) pushDiff(state, before);
  }

  /* ---------- Synchronisation ---------- */
  const root = () => sync.url.replace(/\/+$/, '');
  const base = () => `${root()}/weddings/${encodeURIComponent(sync.code)}`;

  function toRemote(s = state) {
    const o = { settings: s.settings, _deleted: s._deleted };
    for (const c of COLLECTIONS) {
      o[c] = {};
      s[c].forEach((it) => { o[c][it.id] = it; });
    }
    return o;
  }

  function remote(method, path, body) {
    if (!sync) return;
    queue.push({ method, path, body });
    localStorage.setItem(LS_QUEUE, JSON.stringify(queue));
    flush();
  }

  let flushing = false;
  async function flush() {
    if (!sync || flushing || !queue.length) return;
    flushing = true;
    try {
      while (queue.length) {
        const op = queue[0];
        const res = await fetch(`${base()}${op.path ? '/' + op.path : ''}.json`, {
          method: op.method,
          body: op.body === undefined ? undefined : JSON.stringify(op.body),
        });
        if (!res.ok) { lastErr = res.status === 401 || res.status === 403 ? 'accès refusé par la base (code trop court ou règles)' : 'erreur ' + res.status; throw new Error('HTTP ' + res.status); }
        lastErr = '';
        queue.shift();
        localStorage.setItem(LS_QUEUE, JSON.stringify(queue));
      }
    } catch (e) {
      if (!lastErr) lastErr = 'base injoignable (réseau ou pare-feu)';
      setStatus('offline');
      setTimeout(flush, 10000);
    } finally {
      flushing = false;
    }
  }

  /* Base vide : on y dépose le contenu de ce téléphone */
  function uploadAll() {
    queue = [];
    remote('PUT', '', toRemote());
  }

  /* Sauvegarde en ligne quotidienne (backups/<code>/<jour>) — nécessite la règle « backups » */
  async function cloudDaily() {
    if (!sync || !hasUserData(state)) return;
    const key = 'wedding-app-cloud-day-v1';
    if (localStorage.getItem(key) === today() + sync.code) return;
    try {
      const res = await fetch(`${root()}/backups/${encodeURIComponent(sync.code)}/${today()}.json`, { method: 'PUT', body: JSON.stringify(toRemote()) });
      cloudBackup = res.ok ? 'ok' : 'denied';
      if (res.ok) localStorage.setItem(key, today() + sync.code);
    } catch (e) { /* hors ligne : on réessaiera */ }
  }
  async function listCloudBackups() {
    if (!sync) return [];
    const res = await fetch(`${root()}/backups/${encodeURIComponent(sync.code)}.json?shallow=true`);
    if (!res.ok) { cloudBackup = 'denied'; throw new Error('HTTP ' + res.status); }
    cloudBackup = 'ok';
    return Object.keys((await res.json()) || {}).sort().reverse();
  }
  async function restoreCloudBackup(day) {
    const res = await fetch(`${root()}/backups/${encodeURIComponent(sync.code)}/${day}.json`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    mergeIn(await res.json());
  }

  function setStatus(s) { status = s; emit(true); }

  function applyRemote(path, data) {
    const parts = path.split('/').filter(Boolean);
    if (!parts.length) {
      if (data === null) {
        uploadAll(); // base vide : on y dépose le contenu de ce téléphone
      } else {
        // Premier contact ou reconnexion : FUSION, jamais remplacement
        const remoteS = normalize(data);
        if (!ready && hasUserData(state) && JSON.stringify(toRemote(state)) !== JSON.stringify(toRemote(remoteS))) backup('Avant synchronisation');
        const merged = mergeStates(state, remoteS);
        state = merged;
        pushDiff(merged, remoteS);
      }
      cloudDaily();
      if (!ready) { ready = true; persist(); setTimeout(() => readyFns.splice(0).forEach((fn) => fn()), 0); }
    } else {
      const [key, id, ...rest] = parts;
      if (key === 'settings') {
        if (!id) state.settings = Object.assign(Defaults.settings(), data || {});
        else setDeep(state.settings, [id, ...rest], data);
        normSettings(state.settings);
      } else if (key === '_deleted') {
        if (!id) state._deleted = data || {};
        else if (!rest.length) state._deleted[id] = data || {};
        else {
          (state._deleted[id] = state._deleted[id] || {});
          if (data === null) delete state._deleted[id][rest[0]]; else state._deleted[id][rest[0]] = data;
        }
      } else if (COLLECTIONS.includes(key)) {
        if (!id) state[key] = toArr(data).map((it) => normItem(key, it));
        else {
          const list = state[key];
          const i = list.findIndex((x) => x.id === id);
          if (!rest.length) {
            if (data === null) { if (i >= 0) list.splice(i, 1); }
            else if (i >= 0) list[i] = normItem(key, data); else list.push(normItem(key, data));
          } else if (i >= 0) {
            setDeep(list[i], rest, data); normItem(key, list[i]);
          }
        }
      }
    }
    persist();
    emit(true);
  }

  function setDeep(obj, keys, val) {
    let o = obj;
    keys.slice(0, -1).forEach((k) => { if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; });
    const last = keys[keys.length - 1];
    if (val === null) delete o[last]; else o[last] = val;
  }

  /* Relève complète par simple requête : secours quand le temps réel est bloqué
     (réseau d'entreprise, proxy, pare-feu…) et bouton « Synchroniser maintenant » */
  let pulling = false;
  async function pull() {
    if (!sync || pulling) return false;
    pulling = true;
    try {
      const res = await fetch(`${base()}.json`, { cache: 'no-store' });
      if (!res.ok) { lastErr = res.status === 401 || res.status === 403 ? 'accès refusé par la base (code trop court ou règles)' : 'erreur ' + res.status; setStatus('offline'); return false; }
      const data = await res.json();
      lastRx = Date.now(); lastErr = '';
      status = 'online';
      applyRemote('', data);
      flush();
      return true;
    } catch (e) {
      lastErr = 'base injoignable (réseau ou pare-feu)'; setStatus('offline'); return false;
    } finally { pulling = false; }
  }
  let watchdog = null; let errPull = null;
  function startWatchdog() {
    clearInterval(watchdog);
    if (!sync) return;
    setTimeout(() => { if (sync && !ready) { mode = 'rest'; pull(); } }, 6000);
    watchdog = setInterval(() => {
      if (!sync) return;
      if (document.visibilityState === 'hidden') return;
      // temps réel muet (proxy, pare-feu…) : relève toutes les 20 s
      if (Date.now() - lastRx > (mode === 'rest' ? 15000 : 75000)) { mode = 'rest'; pull(); if (!es || es.readyState === 2) openStream(); }
    }, 20000);
  }

  function connect() {
    if (es) { es.close(); es = null; }
    if (!sync) { clearInterval(watchdog); setStatus('local'); return; }
    setStatus('connecting');
    openStream();
    startWatchdog();
  }
  function openStream() {
    if (es) { es.close(); es = null; }
    es = new EventSource(`${base()}.json`);
    es.addEventListener('keep-alive', () => { lastRx = Date.now(); mode = 'sse'; });
    const onEvt = (patchMode) => (e) => {
      const { path, data } = JSON.parse(e.data);
      lastRx = Date.now(); mode = 'sse'; lastErr = '';
      setStatus('online');
      if (patchMode) {
        Object.entries(data || {}).forEach(([k, v]) => applyRemote(`${path}/${k}`, v));
      } else applyRemote(path, data);
      flush();
    };
    es.addEventListener('put', onEvt(false));
    es.addEventListener('patch', onEvt(true));
    es.addEventListener('cancel', () => setStatus('offline'));
    es.addEventListener('auth_revoked', () => setStatus('offline'));
    // temps réel bloqué mais relève régulière qui fonctionne : on reste « synchronisé »
    es.onerror = () => {
      if (mode === 'rest' && Date.now() - lastRx < 90000) return;
      setStatus('offline');
      // on tente aussitôt une relève classique : si elle passe, on bascule en mode relève
      clearTimeout(errPull);
      const check = () => {
        if (!sync || status === 'online') return;
        if (Date.now() - lastRx > 10000) { mode = 'rest'; pull(); } else errPull = setTimeout(check, 4000);
      };
      errPull = setTimeout(check, 4000);
    };
  }

  function configureSync(cfg) {
    backup('Avant changement de synchronisation');
    const next = cfg && cfg.url && cfg.code ? { url: cfg.url.trim(), code: cfg.code.trim() } : null;
    const same = sync && next && sync.url === next.url && sync.code === next.code;
    sync = next;
    if (sync) localStorage.setItem(LS_SYNC, JSON.stringify(sync));
    else localStorage.removeItem(LS_SYNC);
    if (!same) { queue = []; localStorage.setItem(LS_QUEUE, '[]'); ready = !sync; }
    connect();
  }

  window.addEventListener('online', () => { flush(); if (sync && status !== 'online') connect(); });
  // retour sur l'appli (téléphone sorti de veille, onglet réaffiché) : on relève tout de suite
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && sync && Date.now() - lastRx > 30000) pull(); });

  function whenReady(fn) { if (ready || !sync) fn(); else readyFns.push(fn); }

  return {
    get state() { return state; },
    get status() { return status; },
    get sync() { return sync; },
    get cloudBackup() { return cloudBackup; },
    get ready() { return ready; },
    get diag() { return { status, mode, lastRx, lastErr, pending: queue.length, ready }; },
    whenReady, syncNow: pull, forget, setHooks: (h) => Object.assign(hooks, h),
    onChange: (fn) => listeners.push(fn),
    upsert, remove, upsertMany, removeMany, setSettings, replaceAll, mergeIn, configureSync, connect, uploadAll,
    backups: readBackups, backupNow: backup, stats, listCloudBackups, restoreCloudBackup,
    _merge: mergeStates, // utilisé par les tests
  };
})();
