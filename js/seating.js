/* Plan de table visuel : tables dessinées, placement en deux touches, incompatibilités */

ui.seat = { sel: null };

const seatGuests = () => S().guests.filter((g) => g.rsvp !== 'no');
const shortName = (g) => `${g.first || ''} ${(g.last || '').slice(0, 1)}${g.last ? '.' : ''}`.trim().slice(0, 13);
const initials = (g) => ((g.first || '?')[0] + ((g.last || '')[0] || '')).toUpperCase();

/* Répartit les invités d'une table sur ses chaises (les places sans numéro prennent la première chaise libre) */
function tableLayout(t, guests = seatGuests()) {
  const n = Math.max(1, num(t.seats) || 1);
  const occ = Array(n).fill(null); const rest = []; const over = [];
  guests.filter((g) => g.table === t.id).forEach((g) => {
    const i = g.seat === '' || g.seat == null ? -1 : +g.seat;
    if (i >= 0 && i < n && !occ[i]) occ[i] = g; else rest.push(g);
  });
  rest.forEach((g) => { const i = occ.indexOf(null); if (i >= 0) occ[i] = g; else over.push(g); });
  return { occ, over };
}

function conflictsOf(list) {
  const pairs = [];
  list.forEach((a, i) => list.slice(i + 1).forEach((b) => {
    if ((a.avoid || []).includes(b.id) || (b.avoid || []).includes(a.id)) pairs.push([a, b]);
  }));
  return pairs;
}

/* Coordonnées des chaises selon la forme de table */
function seatGeometry(shape, n) {
  const pts = [];
  if (shape === 'rect' || shape === 'honor') {
    const top = shape === 'honor' ? 0 : Math.ceil(n / 2);
    const bottom = n - top;
    const cols = Math.max(top, bottom, 2);
    const w = cols * 40; const W = Math.max(340, w + 60); const cx = W / 2;
    const H = shape === 'honor' ? 190 : 270; const cy = shape === 'honor' ? 60 : 135;
    const table = { x: cx - w / 2, y: cy - 20, w, h: 40 };
    for (let i = 0; i < top; i++) {
      const x = cx - (top * 40) / 2 + 20 + i * 40;
      pts.push({ x, y: cy - 42, lx: x + 4, ly: cy - 62, rot: -50, anchor: 'start' });
    }
    for (let i = 0; i < bottom; i++) {
      const x = cx - (bottom * 40) / 2 + 20 + i * 40;
      pts.push({ x, y: cy + 42, lx: x - 2, ly: cy + 62, rot: 50, anchor: 'start' });
    }
    return { W, H, table, pts };
  }
  const W = 340; const H = 270; const cx = W / 2; const cy = H / 2;
  const R = n > 10 ? 64 : 54; const rc = R + 22; const rl = rc + 20;
  for (let i = 0; i < n; i++) {
    const a = (-90 + (i * 360) / n) * (Math.PI / 180);
    const c = Math.cos(a); const s = Math.sin(a);
    pts.push({ x: cx + rc * c, y: cy + rc * s, lx: cx + rl * c, ly: cy + rl * s + 4, anchor: c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle' });
  }
  return { W, H, table: { cx, cy, r: R }, pts };
}

function tableSvg(t, occ, conflictIds) {
  const g = seatGeometry(t.shape || 'round', occ.length);
  const tbl = g.table.r
    ? `<circle cx="${g.table.cx}" cy="${g.table.cy}" r="${g.table.r}" class="tbl"/><text x="${g.table.cx}" y="${g.table.cy + 5}" class="tbl-n">${esc(t.name.slice(0, 14))}</text>`
    : `<rect x="${g.table.x}" y="${g.table.y}" width="${g.table.w}" height="${g.table.h}" rx="8" class="tbl"/><text x="${g.table.x + g.table.w / 2}" y="${g.table.y + 25}" class="tbl-n">${esc(t.name.slice(0, 24))}</text>`;
  const chairs = g.pts.map((p, i) => {
    const guest = occ[i];
    const cls = ['chair', guest ? 'full side-' + (guest.side || 'both') : 'free', guest && guest.id === ui.seat.sel ? 'sel' : '',
      guest && conflictIds.has(guest.id) ? 'conflict' : '', guest && guest.rsvp === 'pending' ? 'pending' : ''].join(' ');
    const lbl = guest ? `<text x="${p.lx}" y="${p.ly}" text-anchor="${p.anchor}" class="lbl" ${p.rot ? `transform="rotate(${p.rot} ${p.lx} ${p.ly})"` : ''}>${esc(shortName(guest))}</text>` : '';
    return `<g class="${cls}" data-a="seat-tap" data-t="${t.id}" data-i="${i}"><circle cx="${p.x}" cy="${p.y}" r="15"/>
      <text x="${p.x}" y="${p.y + 4}" class="ini">${guest ? esc(initials(guest)) : i + 1}</text>${lbl}</g>`;
  }).join('');
  return `<svg class="plan" viewBox="0 0 ${g.W} ${g.H}" preserveAspectRatio="xMidYMid meet">${tbl}${chairs}</svg>`;
}

function viewTablesVisual() {
  const tables = S().tables; const guests = seatGuests();
  const layouts = tables.map((t) => ({ t, ...tableLayout(t, guests) }));
  const seatedIds = new Set(layouts.flatMap((l) => l.occ.filter(Boolean).map((g) => g.id)));
  const unplaced = guests.filter((g) => !seatedIds.has(g.id)).sort((a, b) => (a.group || '').localeCompare(b.group || '') || guestName(a).localeCompare(guestName(b)));
  const seats = tables.reduce((a, t) => a + (num(t.seats) || 0), 0);
  const sel = ui.seat.sel && find('guests', ui.seat.sel);

  const tray = `<div class="tray">
    ${sel ? `<div class="tray-sel"><span><b>${esc(guestName(sel))}</b> — touchez une chaise</span>
      <span class="row-btns">${seatedIds.has(sel.id) ? '<button class="btn sm ghost" data-a="seat-remove">Retirer</button>' : ''}<button class="btn sm ghost" data-a="seat-cancel">Annuler</button></span></div>`
    : `<small class="muted">${unplaced.length ? 'Touchez un invité, puis une chaise libre. Touchez une chaise occupée pour déplacer ou échanger.' : 'Tous les invités sont placés 🎉'}</small>`}
    ${unplaced.length ? `<div class="tray-list">${unplaced.map((g) => `<button class="gchip side-${g.side || 'both'} ${g.id === ui.seat.sel ? 'on' : ''}" data-a="seat-pick" data-id="${g.id}">${(g.flags || []).includes('Mobilité réduite (PMR)') ? '♿ ' : ''}${esc(guestName(g))}${g.group ? `<small>${esc(g.group)}</small>` : ''}</button>`).join('')}</div>` : ''}
  </div>`;

  return `
  <div class="stats">
    <div><b>${tables.length}</b><small>tables</small></div>
    <div><b>${seats}</b><small>places</small></div>
    <div class="ok"><b>${seatedIds.size}</b><small>placés</small></div>
    <div class="wait"><b>${unplaced.length}</b><small>à placer</small></div>
  </div>
  ${tables.length ? `<div class="filters"><span class="muted small">Plan imprimable pour le lieu et le traiteur</span><button class="btn ghost sm" data-a="print">🖨️ Imprimer</button></div>` + tray : `<div class="card center"><p class="muted">Créez rapidement vos tables :</p><button class="btn" data-a="gen-tables">Créer 1 table d'honneur + 10 tables rondes de 8</button></div>`}
  ${withWarnings(layouts)}
  <div class="table-grid">${layouts.map(({ t, occ, over }) => {
    const present = occ.filter(Boolean).concat(over);
    const conflicts = conflictsOf(present);
    const ids = new Set(conflicts.flat().map((g) => g.id));
    return `<div class="card table">
      <div class="split"><b>${esc(t.name)}</b><span><span class="${over.length ? 'late' : 'muted'}">${present.length}/${occ.length}</span> <button class="link" data-a="edit-table" data-id="${t.id}">Modifier</button></span></div>
      ${tableSvg(t, occ, ids)}
      ${over.length ? `<p class="warn">⚠ ${over.length} invité(s) en trop : ${over.map((g) => esc(guestName(g))).join(', ')}</p>` : ''}
      ${conflicts.map(([a, b]) => `<p class="warn">⚠ ${esc(guestName(a))} et ${esc(guestName(b))} ne doivent pas être à la même table</p>`).join('')}
      ${t.notes ? `<small class="muted">${esc(t.notes)}</small>` : ''}
    </div>`;
  }).join('')}</div>
  ${!S().guests.length ? empty('Ajoutez d\'abord vos invités pour les placer.') : ''}
  <p class="muted small">Astuce : dans la fiche d'un invité, « À éloigner de » signale les personnes à ne pas mettre ensemble.</p>`;
}

function seatIndexOf(g) {
  if (!g.table) return '';
  const t = find('tables', g.table); if (!t) return '';
  const i = tableLayout(t).occ.findIndex((x) => x && x.id === g.id);
  return i >= 0 ? i : '';
}

VIEWS.tables = viewTablesVisual;
Object.assign(ACTIONS, {
  'seat-pick': (d) => { ui.seat.sel = ui.seat.sel === d.id ? null : d.id; render(); },
  'seat-cancel': () => { ui.seat.sel = null; render(); },
  'seat-remove': () => { const g = find('guests', ui.seat.sel); ui.seat.sel = null; Store.upsert('guests', { ...g, table: '', seat: '' }); },
  'seat-tap': (d) => {
    const t = find('tables', d.t); const i = +d.i;
    const occupant = tableLayout(t).occ[i];
    const sel = ui.seat.sel && find('guests', ui.seat.sel);
    if (!sel) { if (occupant) { ui.seat.sel = occupant.id; render(); } return; }
    ui.seat.sel = null;
    if (occupant && occupant.id === sel.id) { render(); return; }
    if (occupant) Store.upsert('guests', { ...occupant, table: sel.table || '', seat: seatIndexOf(sel) }); // échange
    Store.upsert('guests', { ...find('guests', sel.id), table: t.id, seat: i });
  },
});
