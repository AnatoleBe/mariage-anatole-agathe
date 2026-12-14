/* L'appli prend les couleurs du mariage (palette choisie dans « Déco & thème ») en gardant un texte lisible */

const hexToRgb = (h) => {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (rgb) => '#' + rgb.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const mixColor = (a, b, t) => { const B = hexToRgb(b); return toHex(hexToRgb(a).map((x, i) => x * (1 - t) + B[i] * t)); };
const luminance = (h) => hexToRgb(h)
  .map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/* Assombrit une couleur jusqu'à atteindre le contraste demandé */
function readable(c, against, ratio) {
  let out = c;
  for (let i = 0; i < 25 && contrast(out, against) < ratio; i++) out = mixColor(out, '#000000', 0.08);
  return out;
}

let lastTheme = null;
function applyTheme() {
  const s = S().settings;
  const pal = (s.palette || []).filter((c) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c));
  const key = s.useTheme !== false ? pal.join(',') : '';
  if (key === lastTheme) return;
  lastTheme = key;
  const root = document.documentElement.style;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!key) {
    ['--primary', '--primary-soft', '--blush', '--blush-ink', '--gold', '--bg'].forEach((v) => root.removeProperty(v));
    meta.setAttribute('content', '#f7f3ee');
    return;
  }
  const [c1, c2 = c1, c3 = c2] = pal;
  const bg = mixColor(c1, '#faf8f5', 0.94);
  const primary = readable(c1, '#ffffff', 3.2);
  const blush = mixColor(c2, '#ffffff', 0.72);
  root.setProperty('--bg', bg);
  root.setProperty('--primary', primary);
  root.setProperty('--primary-soft', mixColor(primary, '#ffffff', 0.86));
  root.setProperty('--blush', blush);
  root.setProperty('--blush-ink', readable(c2, blush, 4.5));
  root.setProperty('--gold', readable(c3, bg, 3));
  meta.setAttribute('content', bg);
}
