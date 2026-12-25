// The paint box: flat colour, an ink line around it, and the shapes the whole site is painted with.
// Everything draws on an ordinary 2D canvas, so it looks the same on every phone.
import { SHAPES } from './emblem.js';
export const RED = '#B8331F', BLUE = '#14307F', TEAL = '#1C9C93', GOLD = '#F3B43F', CREAM = '#FBF0DA', INK = '#1A0F0C';
const { PI, sin, cos, min, max, ceil } = Math, TAU = PI * 2;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
export const io = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2), out = (k) => 1 - (1 - k) ** 3, back = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
// Starts and stops without a jolt.
export const ease = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
// How far through a..b we are.
export const span = (k, a, b) => clamp((k - a) / (b - a));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const blend = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, '0')).join(''); };
export const HEAD = 'Marcellus, "Reem Kufi", Georgia, serif', ARAB = '"Reem Kufi", Alexandria, sans-serif', BODY = 'Alexandria, system-ui, sans-serif';

// Words that belong to the painting. `fit` is the widest they may get; they shrink to stay inside it. Returns how wide they came out.
export function words(c, text, x, y, { size = 16, face = BODY, weight = 500, fill = INK, align = 'left', fit = 0, rtl = false, alpha = 1 } = {}) {
  if (alpha <= 0) return 0; c.save(); c.globalAlpha *= alpha; c.direction = rtl ? 'rtl' : 'ltr'; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = fill; c.font = `${weight} ${size}px ${face}`; let w = c.measureText(text).width;
  if (fit && w > fit) { size *= fit / w; c.font = `${weight} ${size}px ${face}`; w = fit; } c.fillText(text, x, y); c.restore(); return w;
}
export const box = (c, x, y, w, h, fill, r = 0) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, max(0, w), max(0, h), r); c.fill(); };

/* ---------- the sun ---------- */
export function sun(c, x, y, r, spin = 0, line = r * 0.09) {
  c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = GOLD; c.fill(); c.lineWidth = line; c.strokeStyle = INK; c.stroke(); c.rotate(spin); c.fillStyle = RED; const n = 12;
  for (let i = 0; i < n; i++) { const a = i / n * TAU; c.beginPath(); c.moveTo(r * 0.86 * cos(a), r * 0.86 * sin(a)); c.lineTo(r * 0.5 * cos(a - 0.13), r * 0.5 * sin(a - 0.13)); c.lineTo(r * 0.5 * cos(a + 0.13), r * 0.5 * sin(a + 0.13)); c.fill(); }
  c.beginPath(); c.arc(0, 0, r * 0.34, 0, TAU); c.fill(); c.restore();
}

/* ---------- the scarab ---------- */
const RIGHT = [39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 29, 28, 14, 27, 26, 25, 24, 23, 22, 21, 20, 16, 15, 18, 19], LEFT = [57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 46, 49, 50, 51, 52, 53, 54, 55, 56, 44, 45, 48, 47], BODY_ = [17, 43, 6, 9, 11, 12, 41, 42, 13, 40, 4, 2, 5, 10, 3, 7, 8, 69, 71, 70, 72, 73];
let paths = null; const path = (i) => (paths || (paths = SHAPES.map((d) => new Path2D(d))))[i];
const LIGHT = new Set([5, 10, 70, 73, 17, 43, 4, 2]);
// A feather's place in the fan, 0 at the bottom and 1 at the top, and the angle it folds away by.
const FAN = (() => { const long = 13, m = new Map(); for (const [set, side] of [[RIGHT, 1], [LEFT, -1]]) set.forEach((i, j) => { const inner = j >= long && j < 23, low = j >= 23, u = low ? 0 : inner ? (j - long) / 9 : j / (long - 1), up = lerp(0.62, -1.36, u); m.set(i, { side, u, turn: side * (1.78 - up) * 0.94, k: low ? j - 23 : inner ? 9 - (j - long) : j }); }); return m; })();
// The four colours of the feathers. A person's scarab swaps in their own two.
export const FEATHERS = [GOLD, BLUE, CREAM, TEAL];
// x, y: the middle. size: how wide it is with its wings open. open: 0 to 1. lift(u): a ripple, in radians, for the feather at u.
export function scarab(c, { x, y, size, open = 1, feathers = FEATHERS, shell = BLUE, lift = null, disc = true, spin = 0, drop = 0, line = 15 }) {
  const s = size / 966; c.save(); c.translate(x, y); c.scale(s, s); c.translate(-483, -500); c.lineJoin = 'round'; c.lineWidth = line; c.strokeStyle = INK;
  const one = (i, fill) => { const p = path(i); c.stroke(p); c.fillStyle = fill; c.fill(p); };
  if (open > 0.002) for (const set of [RIGHT, LEFT]) for (const i of set) {
    const f = FAN.get(i), k = back(clamp(open * 1.75 - f.u * 0.75)); if (open < 1 && k <= 0) continue; const a = f.turn * (1 - k) - f.side * (lift ? lift(f.u) : 0), px = f.side > 0 ? 628 : 338;
    c.save(); c.translate(px, 520); c.rotate(a); const z = 0.72 + 0.28 * min(1, k); c.scale(z, z); c.translate(-px, -520); one(i, feathers[f.k % 4]); c.restore();
  }
  for (const i of BODY_) one(i, i === 72 ? shell : LIGHT.has(i) ? feathers[0] : i === 7 || i === 8 ? shell : feathers[3]);
  c.restore(); if (disc) sun(c, x, y + (165 - 500) * s + drop, 165 * s, spin, line * s);
}

/* ---------- a name, the way a name was always painted: inside a ring ---------- */
export function ring(c, { x, y, w, h, name, fill = BLUE, edge = GOLD, text = CREAM, k = 1, alpha = 1 }) {
  if (k <= 0) return; const ww = max(h, w * k), l = x - ww / 2, t = y - h / 2, e = h * 0.11; c.save();
  box(c, l + ww - e * 0.2, t - e * 0.7, e * 1.7 + 6, h + e * 1.4, INK, 3); box(c, l + ww + 1, t - e * 0.7 + 4, e * 1.3, h + e * 1.4 - 8, edge, 1);
  box(c, l - 4, t - 4, ww + 8, h + 8, INK, h); box(c, l, t, ww, h, edge, h); box(c, l + e, t + e, ww - e * 2, h - e * 2, INK, h); box(c, l + e + 3, t + e + 3, ww - e * 2 - 6, h - e * 2 - 6, fill, h);
  if (name) { c.beginPath(); c.roundRect(l + e, t + e, ww - e * 2, h - e * 2, h); c.clip(); const ar = /[\u0600-\u06ff]/.test(name), size = h * (ar ? 0.5 : 0.52); words(c, name, x, y + size * (ar ? 0.27 : 0.33), { size, face: ar ? ARAB : HEAD, weight: ar ? 600 : 400, fill: text, align: 'center', fit: w - h * 0.75, rtl: ar, alpha }); }
  c.restore();
}

/* ---------- Lightning's mark ---------- */
// The two leaves of its logo, from the supplied files, in the supplied colours. Never redrawn, recoloured or stretched. `gap` is how far apart they still are.
const LEAF = ['M100 10 C100 3 94 -1 88 2.5 L50 22 C19 37.5 0 66 0 105 L0 196 C0 221 20 231 41 219 L100 190 Z', 'M0 138.5 L100 90 L100 190 L41 219 C20 231 0 221 0 196 Z']; let leaf = null;
export const NILE = '#0A2442', AZURE = '#3D8FF0', MEADOW = '#22B985', ROSE = '#E68CA8';
export function mark(c, x, y, h, gap = [0, 0], night = true) {
  leaf ||= LEAF.map((d) => new Path2D(d)); const s = h / 280; [night ? [AZURE, '#5AA9FF'] : ['#0B6DD6', '#3A93EB'], night ? [MEADOW, '#3FCB93'] : ['#14A874', '#4CC593']].forEach((dyes, side) => { const d = side ? 1 : -1; c.save(); c.translate(x + d * gap[0], y + d * gap[1]); c.scale(s, s); if (side) c.rotate(PI); c.translate(-100, -140); leaf.forEach((p, i) => { c.fillStyle = dyes[i]; c.fill(p); }); c.restore(); });
}
// Colour that rises from the bottom on the angle of the leaves, with one band of each leaf ahead of it. k 0 to 1.
export function wipe(c, W, H, k, fill) {
  if (k <= 0) return; const tilt = W * 0.485, band = max(16, H * 0.035), y = lerp(H + tilt, -band * 2.2, k), go = (up, dye) => { c.beginPath(); c.moveTo(-2, y - up); c.lineTo(W + 2, y - up - tilt); c.lineTo(W + 2, H + 2); c.lineTo(-2, H + 2); c.closePath(); c.fillStyle = dye; c.fill(); };
  if (k < 1) { go(band * 2, MEADOW); go(band, AZURE); } go(0, fill);
}

/* ---------- cloth ---------- */
// Strips slide in from every side and go over and under each other. q 0 to 1. `to` and `z` turn the finished cloth into one colour.
export function cloth(c, x, y, w, h, cell, q, colours, { to = null, z = 0, from = 0 } = {}) {
  if (q <= 0) return; const cols = ceil(w / cell), rows = ceil(h / cell), n = colours.length, thick = lerp(0.86, 1.04, z), pad = cell * (1 - thick) / 2, wide = cell * thick; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const dye = (i, at) => { const own = colours[((i % n) + n) % n]; return to ? blend(own, to, io(clamp(z * 1.8 - at * 0.8))) : own; };
  const down = (i) => io(clamp(q * 2 - (((i * 5) % cols) / cols) * 0.7 - from)), over = (r) => io(clamp(q * 2 - 0.55 - (((r * 3) % rows) / rows) * 0.45));
  c.fillStyle = INK; const drop = max(...Array.from({ length: cols }, (_, i) => down(i))); c.globalAlpha = 1; if (drop > 0) c.fillRect(x, y, w, h * min(1, drop));
  for (let i = 0; i < cols; i++) { const k = down(i); if (k > 0) { c.fillStyle = dye(i, i / cols); c.fillRect(x + i * cell + pad, i % 2 && from ? y + h * (1 - k) : y, wide, h * k); } }
  for (let r = 0; r < rows; r++) { const k = over(r); if (k <= 0) continue; const len = (w + 4) * k; c.fillStyle = dye(r + 1, r / rows); c.fillRect(r % 2 ? x + w - len : x, y + r * cell + pad, len, wide);
    c.save(); c.beginPath(); c.rect(r % 2 ? x + w - len : x, y + r * cell - 1, len, cell + 2); c.clip(); for (let i = r % 2; i < cols; i += 2) if (down(i) >= 1) { c.fillStyle = INK; if (z < 0.98) c.fillRect(x + i * cell, y + r * cell, cell, cell); c.fillStyle = dye(i, i / cols); c.fillRect(x + i * cell + pad, y + r * cell - pad - 1, wide, cell + pad * 2 + 2); } c.restore(); }
  c.restore();
}

// Paint laid down in rows, there and back, the way Egyptian writing could run. Calls each(row, how much of it, x of the brush).
export function rows(n, k, W, r, each) { for (let i = 0; i < n; i++) { const p = clamp(k * n - i); if (p <= 0) return; const far = lerp(-r, W + r, p); each(i, p, i % 2 ? W - far : far); } }
export const swept = (c, i, x, y, h, W, r) => { c.beginPath(); if (i % 2) { c.rect(x, y, W - x + r, h); } else c.rect(-r, y, x + r, h); c.moveTo(x + r, y + h / 2); c.arc(x, y + h / 2, h / 2, 0, TAU); };

// A 2D canvas kept at the size it is shown, sharp but never heavier than it needs to be. A phone that can't keep up gets fewer dots.
export const fine = { most: 2 };
export function sheet(canvas) { const c = canvas.getContext('2d', { alpha: true }); let W = 0, H = 0, d = 1; return { c, size() { const w = canvas.clientWidth, h = canvas.clientHeight, n = min(fine.most, devicePixelRatio || 1); if (w !== W || h !== H || n !== d) { W = w; H = h; d = n; canvas.width = Math.round(w * n); canvas.height = Math.round(h * n); } c.setTransform(d, 0, 0, d, 0, 0); return [W, H]; } }; }
export const type = (...more) => Promise.race([Promise.all([...more.map((f) => document.fonts.load(f)), document.fonts.load('40px Marcellus'), document.fonts.load('600 40px "Reem Kufi"', 'بتحلّها'), document.fonts.load('500 16px Alexandria'), document.fonts.load('600 16px Alexandria')]), new Promise((r) => setTimeout(r, 2000))]);
