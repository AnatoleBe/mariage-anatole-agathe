/* Mode Jour J (maintenant / ensuite, feuille de route par personne) + météo du lieu (Open-Meteo, gratuit, sans clé) */

ui.live = { who: '' };

/* ---------- Heures ---------- */
const DAY_START = 6 * 60; // la journée « mariage » va de 6h à 6h le lendemain
function toMin(t) {
  if (!t || !/^\d{1,2}:\d{2}/.test(t)) return null;
  const [h, m] = t.split(':').map(Number);
  const x = h * 60 + m;
  return x < DAY_START ? x + 1440 : x;
}
function nowMin() { const d = new Date(); const x = d.getHours() * 60 + d.getMinutes(); return x < DAY_START ? x + 1440 : x; }
function duration(min) {
  const h = Math.floor(min / 60); const m = min % 60;
  return h ? `${h} h ${String(m).padStart(2, '0')}` : `${m} min`;
}
const whoList = () => [...new Set(S().dayof.flatMap((x) => String(x.who || '').split(/[,&/]| et /).map((w) => w.trim()).filter(Boolean)))];

/* ---------- Mode Jour J ---------- */
function viewLive() {
  const d = daysLeft();
  const isDay = d === 0 || (d === -1 && new Date().getHours() < 6);
  const who = ui.live.who;
  const all = [...S().dayof].filter((x) => toMin(x.time) !== null).sort((a, b) => toMin(a.time) - toMin(b.time));
  const items = who ? all.filter((x) => String(x.who || '').toLowerCase().includes(who.toLowerCase())) : all;
  const now = nowMin();
  const curIdx = items.reduce((acc, x, i) => (toMin(x.time) <= now ? i : acc), -1);
  const cur = items[curIdx]; const next = items[curIdx + 1];
  const contacts = [
    ...S().party.filter((p) => p.phone).map((p) => ({ n: p.name, r: p.role, ph: p.phone })),
    ...S().vendors.filter((v) => BOOKED.includes(v.status) && v.phone).map((v) => ({ n: v.name, r: v.cat, ph: v.phone })),
  ];
  const kit = S().modules.find((m) => /secours/i.test(m.name));
  const clock = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const momentCard = (x, lbl, extra = '') => `<div class="card live-card ${lbl === 'Maintenant' ? 'is-now' : ''}">
    <small class="live-lbl">${lbl}${extra}</small>
    <div class="live-t"><time>${esc(x.time)}</time><b>${esc(x.title)}</b></div>
    ${x.place ? `<div class="split small"><span>📍 ${esc(x.place)}</span><a class="icbtn" href="${mapLink(x.place)}" target="_blank" rel="noopener">${icon('map')}</a></div>` : ''}
    ${x.who ? `<small class="muted">👤 ${esc(x.who)}</small>` : ''}${x.notes ? `<p class="small">${esc(x.notes)}</p>` : ''}</div>`;

  return `
  <div class="live-head"><b class="live-clock">${clock}</b>
    <small>${isDay ? 'C\'est aujourd\'hui ! 💍' : 'Aperçu — le jour J, cette vue suit l\'heure en direct'}</small></div>
  ${weatherCard(true)}
  <div class="chips"><button class="pill ${!who ? 'on' : ''}" data-a="live-who" data-v="">Tout le monde</button>
    ${whoList().map((w) => `<button class="pill ${who === w ? 'on' : ''}" data-a="live-who" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>
  ${!items.length ? empty(all.length ? 'Rien de prévu pour cette personne.' : 'Construisez d\'abord le programme dans « Jour J ».', '<button class="btn" data-go="dayof">Programme du jour J</button>') : ''}
  ${cur ? momentCard(cur, 'Maintenant') : items.length ? `<div class="card live-card"><small class="live-lbl">Avant le début</small><p>Premier moment à ${esc(items[0].time)}.</p></div>` : ''}
  ${next ? momentCard(next, 'Ensuite', ` · dans ${duration(toMin(next.time) - now)}`) : cur ? '<div class="card live-card"><small class="live-lbl">Ensuite</small><p>Profitez, c\'est le dernier moment prévu ✨</p></div>' : ''}
  ${items.length ? `<h2 class="h">Feuille de route${who ? ' — ' + esc(who) : ''} <button class="link" data-a="live-share">Partager</button></h2>
  <div class="timeline">${items.map((x, i) => `<div class="tl ${i < curIdx ? 'past' : i === curIdx ? 'current' : ''}" data-a="edit-dayof" data-id="${x.id}"><time>${esc(x.time)}</time>
    <div><b>${esc(x.title)}</b><small>${[x.place, x.who].filter(Boolean).map(esc).join(' · ')}</small></div></div>`).join('')}</div>` : ''}
  <h2 class="h">Appels rapides</h2>
  <div class="list">${contacts.map((c) => `<a class="row" href="tel:${esc(c.ph)}" data-stop><div class="grow"><b>${esc(c.n)}</b><small>${esc(c.r)}</small></div><span class="icbtn">${icon('phone')}</span></a>`).join('')
    || '<p class="muted small card">Ajoutez les téléphones des témoins et des prestataires réservés.</p>'}</div>
  ${kit ? `<button class="btn light full" data-go="mod:${kit.id}">🧰 Kit de secours</button>` : `<button class="btn ghost full" data-a="add-kit">🧰 Ajouter la check-list « Kit de secours »</button>`}
  <p class="muted small center">Fonctionne sans réseau : les données sont enregistrées sur ce téléphone.</p>`;
}

/* Rafraîchit l'heure en direct */
setInterval(() => { if (ui.route === 'live' && $('#sheet').hidden) render(); }, 30000);

function dayBanner() {
  const d = daysLeft();
  if (d === null || d < -1 || d > 7) return '';
  if (d <= 0) return '<button class="btn full live-go" data-go="live">▶ Ouvrir le mode Jour J</button>';
  return `<button class="btn light full" data-go="live">J-${d} : découvrir le mode Jour J</button>`;
}

/* ---------- Météo ---------- */
const WMO = {
  0: ['☀️', 'Ensoleillé'], 1: ['🌤️', 'Plutôt ensoleillé'], 2: ['⛅', 'Éclaircies'], 3: ['☁️', 'Couvert'],
  45: ['🌫️', 'Brouillard'], 48: ['🌫️', 'Brouillard givrant'], 51: ['🌦️', 'Bruine légère'], 53: ['🌦️', 'Bruine'],
  55: ['🌧️', 'Bruine dense'], 56: ['🌧️', 'Bruine verglaçante'], 57: ['🌧️', 'Bruine verglaçante'], 61: ['🌦️', 'Pluie faible'],
  63: ['🌧️', 'Pluie'], 65: ['🌧️', 'Forte pluie'], 66: ['🌧️', 'Pluie verglaçante'], 67: ['🌧️', 'Pluie verglaçante'],
  71: ['🌨️', 'Neige faible'], 73: ['🌨️', 'Neige'], 75: ['❄️', 'Forte neige'], 77: ['🌨️', 'Grains de neige'],
  80: ['🌦️', 'Averses'], 81: ['🌧️', 'Averses'], 82: ['⛈️', 'Fortes averses'], 85: ['🌨️', 'Averses de neige'],
  86: ['❄️', 'Averses de neige'], 95: ['⛈️', 'Orage'], 96: ['⛈️', 'Orage et grêle'], 99: ['⛈️', 'Orage et grêle'],
};
const wmo = (c) => WMO[c] || ['🌡️', 'Météo'];
const W_KEY = 'wedding-app-weather-v1';
ui.weather = null;

function weatherCity() {
  const s = S().settings;
  if (s.weatherCity) return s.weatherCity.trim();
  const addr = s.receptionAddr || s.mairieAddr || '';
  const last = addr.split(',').pop().replace(/\d{4,5}/g, '').trim();
  return last || '';
}

async function getJSON(u) { const r = await fetch(u); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }

async function loadWeather(key, city, date, days) {
  ui.weather = { key, status: 'loading' };
  try {
    let geo = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr&countryCode=FR`);
    if (!geo.results) geo = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr`);
    const g = geo.results && geo.results[0];
    if (!g) throw new Error('Ville introuvable');
    const loc = `latitude=${g.latitude}&longitude=${g.longitude}&timezone=auto`;
    let data;
    if (days <= 15) {
      const f = await getJSON(`https://api.open-meteo.com/v1/forecast?${loc}&start_date=${date}&end_date=${date}`
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunset'
        + '&hourly=temperature_2m,precipitation_probability,weather_code');
      const dl = f.daily;
      const hours = [12, 15, 18, 21].map((h) => {
        const i = f.hourly.time.findIndex((t) => t.endsWith(`T${String(h).padStart(2, '0')}:00`));
        return i < 0 ? null : { h, t: Math.round(f.hourly.temperature_2m[i]), p: f.hourly.precipitation_probability[i], c: f.hourly.weather_code[i] };
      }).filter(Boolean);
      data = { mode: 'forecast', code: dl.weather_code[0], tmax: Math.round(dl.temperature_2m_max[0]), tmin: Math.round(dl.temperature_2m_min[0]),
        rain: dl.precipitation_probability_max[0], wind: Math.round(dl.wind_speed_10m_max[0]), sunset: (dl.sunset[0] || '').slice(11, 16), hours };
    } else {
      const md = date.slice(5); const y0 = new Date().getFullYear() - 1;
      const years = await Promise.all([0, 1, 2, 3, 4].map((k) => getJSON(`https://archive-api.open-meteo.com/v1/archive?${loc}&start_date=${y0 - k}-${md}&end_date=${y0 - k}-${md}&daily=temperature_2m_max,precipitation_sum`).catch(() => null)));
      const ok = years.filter((y) => y && y.daily && y.daily.temperature_2m_max[0] != null);
      if (!ok.length) throw new Error('Pas d\'historique');
      data = { mode: 'history', years: ok.length, tmax: Math.round(ok.reduce((a, y) => a + y.daily.temperature_2m_max[0], 0) / ok.length),
        rainy: ok.filter((y) => (y.daily.precipitation_sum[0] || 0) >= 1).length };
    }
    ui.weather = { key, status: 'ok', city: g.name, lat: g.latitude, lon: g.longitude, ...data };
    localStorage.setItem(W_KEY, JSON.stringify({ ...ui.weather, at: Date.now() }));
  } catch (e) {
    ui.weather = { key, status: 'error', msg: e.message };
  }
  if (['home', 'live', 'dayof'].includes(ui.route) && $('#sheet').hidden) render();
}

function ensureWeather() {
  const s = S().settings; const city = weatherCity(); const d = daysLeft();
  if (!s.date || !city || d === null || d < -1) return null;
  const mode = d <= 15 ? 'f' : 'h';
  const key = `${city}|${s.date}|${mode}`;
  if (ui.weather && ui.weather.key === key && ui.weather.status !== 'error') return ui.weather;
  if (!ui.weather || ui.weather.key !== key) {
    const cached = JSON.parse(localStorage.getItem(W_KEY) || 'null');
    const ttl = mode === 'f' ? 3 * 36e5 : 30 * 864e5;
    if (cached && cached.key === key && Date.now() - cached.at < ttl) { ui.weather = cached; return cached; }
    ui.weather = { key, status: 'loading' };
    setTimeout(() => loadWeather(key, city, s.date, d), 0);
  }
  return ui.weather;
}

function weatherCard(compact = false) {
  const s = S().settings; const d = daysLeft();
  if (!s.date || d === null || d < -1) return '';
  if (!weatherCity()) {
    return compact ? '' : `<div class="card weather"><div class="split"><span>🌦️ Météo du jour J</span><button class="link" data-a="edit-settings">Indiquer la ville</button></div></div>`;
  }
  const w = ensureWeather();
  if (!w || w.status === 'loading') return `<div class="card weather"><small class="muted">🌦️ Météo à ${esc(weatherCity())}… chargement</small></div>`;
  if (w.status === 'error') return compact ? '' : `<div class="card weather"><small class="muted">🌦️ Météo indisponible (${esc(w.msg)}). Vérifiez la ville dans « Infos du mariage ».</small></div>`;
  if (w.mode === 'history') {
    return `<div class="card weather"><div class="split"><b>🌦️ Météo habituelle le ${fdate(s.date, { day: 'numeric', month: 'long' })}</b><small>${esc(w.city)}</small></div>
      <p class="small">Sur les ${w.years} dernières années : environ <b>${w.tmax} °C</b> l'après-midi, et de la pluie <b>${w.rainy} année${w.rainy > 1 ? 's' : ''} sur ${w.years}</b>.</p>
      <small class="muted">${w.rainy >= 2 ? '☔ Prévoyez un vrai plan B pluie. ' : ''}La prévision détaillée apparaîtra 16 jours avant le mariage.</small>
      <div>${sunsetLine()}</div></div>`;
  }
  const [ic, lbl] = wmo(w.code);
  const warn = w.rain >= 50 ? '<p class="warn">☔ Risque de pluie élevé : confirmez le plan B avec le lieu, prévoyez des parapluies et prévenez le photographe.</p>'
    : w.tmax >= 30 ? '<p class="warn">🥵 Forte chaleur : prévoyez de l\'eau, des éventails et de l\'ombre pour le vin d\'honneur.</p>' : '';
  return `<div class="card weather">
    <div class="split"><b>${d > 0 ? `Météo à J-${d}` : 'Météo du jour'}</b><small>${esc(w.city)}</small></div>
    <div class="w-main"><span class="w-ic">${ic}</span><div><b>${lbl}</b><small>${w.tmin}° / <b>${w.tmax}°</b> · pluie ${w.rain ?? '—'} % · vent ${w.wind} km/h${w.sunset ? ' · coucher du soleil ' + w.sunset : ''}</small></div></div>
    ${w.hours && w.hours.length ? `<div class="w-hours">${w.hours.map((h) => `<div><small>${h.h}h</small><span>${wmo(h.c)[0]}</span><b>${h.t}°</b><small>${h.p ?? '—'} %</small></div>`).join('')}</div>` : ''}
    ${warn}
    ${d > 7 ? '<small class="muted">Prévision encore incertaine : elle devient fiable à partir de J-7.</small>' : ''}</div>`;
}

/* ---------- Enregistrement ---------- */
ROUTES.live = { title: 'Mode Jour J', tab: 'more', back: 'dayof' };
VIEWS.live = viewLive;
Object.assign(ACTIONS, {
  'live-who': (d) => { ui.live.who = d.v; render(); },
  'live-share': () => {
    const who = ui.live.who;
    const items = [...S().dayof].filter((x) => toMin(x.time) !== null && (!who || String(x.who || '').toLowerCase().includes(who.toLowerCase())))
      .sort((a, b) => toMin(a.time) - toMin(b.time));
    share(`Feuille de route${who ? ' de ' + who : ''} — mariage d'${names().p1} & ${names().p2}\n\n` + items.map((x) => `${x.time}  ${x.title}${x.place ? ' — ' + x.place : ''}`).join('\n'));
  },
  'add-kit': () => { const i = REF.moduleTemplates.findIndex((t) => /secours/i.test(t.name)); if (i >= 0) useTemplate(i); },
});
