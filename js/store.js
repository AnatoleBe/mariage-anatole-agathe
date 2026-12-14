/* Stockage local + synchronisation temps réel (Firebase Realtime Database via REST/SSE, sans SDK)
 *
 * Structure distante :  weddings/<code>/settings            -> objet
 *                       weddings/<code>/<collection>/<id>   -> un élément
 * Chaque modification écrit uniquement l'élément concerné : deux personnes peuvent
 * modifier des éléments différents en même temps sans s'écraser.
 */
const Store = (() => {
  const LS_DATA = 'wedding-app-data-v1';
  const LS_SYNC = 'wedding-app-sync-v1';
  const LS_QUEUE = 'wedding-app-queue-v1';

  const toArr = (v) => (Array.isArray(v) ? v.filter(Boolean) : v && typeof v === 'object' ? Object.values(v).filter(Boolean) : []);

  function normItem(col, it) {
    if (col === 'party') it.missions = toArr(it.missions);
    if ((col === 'tasks' || col === 'items') && !it.status) it.status = it.done ? 'done' : 'todo';
    if (col === 'guests') { it.events = toArr(it.events); it.avoid = toArr(it.avoid); it.parents = toArr(it.parents); }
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
  const listeners = [];
  let sync = JSON.parse(localStorage.getItem(LS_SYNC) || 'null'); // {url, code}
  let queue = JSON.parse(localStorage.getItem(LS_QUEUE) || '[]');
  let es = null;
  let status = 'local'; // local | connecting | online | offline

  const persist = () => localStorage.setItem(LS_DATA, JSON.stringify(state));
  const emit = (remote) => listeners.forEach((fn) => fn(remote));

  /* ---------- API de mutation ---------- */
  function upsert(col, item) {
    if (!item.id) item.id = uid();
    const list = state[col];
    const i = list.findIndex((x) => x.id === item.id);
    if (i >= 0) list[i] = item; else list.push(item);
    persist(); emit(false);
    remote('PUT', `${col}/${item.id}`, item);
    return item;
  }

  function remove(col, id) {
    state[col] = state[col].filter((x) => x.id !== id);
    persist(); emit(false);
    remote('DELETE', `${col}/${id}`);
  }

  /* Modifications groupées : un seul rafraîchissement de l'écran */
  function upsertMany(col, items) {
    items.forEach((item) => {
      if (!item.id) item.id = uid();
      const list = state[col];
      const i = list.findIndex((x) => x.id === item.id);
      if (i >= 0) list[i] = item; else list.push(item);
    });
    persist(); emit(false);
    items.forEach((item) => remote('PUT', `${col}/${item.id}`, item));
  }

  function removeMany(col, ids) {
    const set = new Set(ids);
    state[col] = state[col].filter((x) => !set.has(x.id));
    persist(); emit(false);
    ids.forEach((id) => remote('DELETE', `${col}/${id}`));
  }

  function setSettings(patch) {
    Object.assign(state.settings, patch);
    persist(); emit(false);
    remote('PATCH', 'settings', patch);
  }

  function replaceAll(data) {
    state = normalize(data);
    persist(); emit(false);
    if (sync) uploadAll();
  }

  /* ---------- Synchronisation ---------- */
  const base = () => `${sync.url.replace(/\/+$/, '')}/weddings/${encodeURIComponent(sync.code)}`;

  function toRemote() {
    const o = { settings: state.settings };
    for (const c of COLLECTIONS) {
      o[c] = {};
      state[c].forEach((it) => { o[c][it.id] = it; });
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
        if (!res.ok) throw new Error('HTTP ' + res.status);
        queue.shift();
        localStorage.setItem(LS_QUEUE, JSON.stringify(queue));
      }
    } catch (e) {
      setStatus('offline');
      setTimeout(flush, 10000);
    } finally {
      flushing = false;
    }
  }

  function uploadAll() {
    queue = [];
    remote('PUT', '', toRemote());
  }

  function setStatus(s) { status = s; emit(true); }

  function applyRemote(path, data) {
    const parts = path.split('/').filter(Boolean);
    if (!parts.length) {
      if (data === null) { uploadAll(); return; } // base vide : on publie nos données
      state = normalize(data);
    } else {
      const [key, id, ...rest] = parts;
      if (key === 'settings') {
        if (!id) state.settings = Object.assign(Defaults.settings(), data || {});
        else setDeep(state.settings, [id, ...rest], data);
        normSettings(state.settings);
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

  function connect() {
    if (es) { es.close(); es = null; }
    if (!sync) { setStatus('local'); return; }
    setStatus('connecting');
    es = new EventSource(`${base()}.json`);
    const onEvt = (patchMode) => (e) => {
      const { path, data } = JSON.parse(e.data);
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
    es.onerror = () => setStatus('offline');
  }

  function configureSync(cfg) {
    sync = cfg && cfg.url && cfg.code ? { url: cfg.url.trim(), code: cfg.code.trim() } : null;
    if (sync) localStorage.setItem(LS_SYNC, JSON.stringify(sync));
    else localStorage.removeItem(LS_SYNC);
    queue = [];
    localStorage.setItem(LS_QUEUE, '[]');
    connect();
  }

  window.addEventListener('online', () => { flush(); if (sync && status !== 'online') connect(); });

  return {
    get state() { return state; },
    get status() { return status; },
    get sync() { return sync; },
    onChange: (fn) => listeners.push(fn),
    upsert, remove, upsertMany, removeMany, setSettings, replaceAll, configureSync, connect, uploadAll,
  };
})();
