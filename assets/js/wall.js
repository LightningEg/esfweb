// What is painted inside the homepage's scenes: the scarab at the top, and a person's own scarab.
import { GOLD, CREAM, INK, FEATHERS, clamp, lerp, io, out, back, span, scarab, ring, sun } from './paint.js';
import { pair } from './colours.js';
const { min, exp } = Math, bell = (x) => exp(-x * x);
// Where the sun sits on a scarab this big.
const head = (x, y, size) => ({ x, y: y - size * 335 / 966, r: size * 165 / 966 });
export const ripple = (t, start = 5, every = 7) => { if (t < start) return null; const u = ((t - start) % every) / 1.3; return u > 1.8 ? null : (v) => 0.12 * bell((u - 0.4 - v) * 3.4); };

/* the first scarab: it comes up and opens a feather at a time, and folds again as the page moves on */
const place = (R) => { const size = min(R.w * 0.95, R.h * 0.94, 760); return { size, x: R.x + R.w / 2, y: R.y + R.h / 2 + size * 0.01 }; };
export const rise = (t) => out(span(t, 0.05, 0.9));
export const firstSun = (R) => { const p = place(R); return head(p.x, p.y, p.size); };
export function first(c, R, H, t, fold, disc) { const p = place(R); scarab(c, { ...p, y: p.y + (1 - rise(t)) * H * 0.7, open: span(t, 0.65, 2.3) * (1 - fold), lift: fold ? null : ripple(t), disc }); }

/* the door to the tools: the sun stops on the line between two colours and opens its wings, as it does over the doors of the old temples */
export const door = (W, h) => { const size = min(W * 0.9, h / 0.4); return { size, x: W / 2, y: h / 2, r: size * 0.112 }; };
// One wing: feathers side by side along an arm, longer and flatter towards the tip, and a short row over them.
const ROWS = [{ n: 9, long: [0.16, 0.3], wide: 0.052, from: 0.085, to: 0.23, turn: [1.42, 0.02], dye: 0 }, { n: 7, long: [0.1, 0.165], wide: 0.046, from: 0.08, to: 0.21, turn: [1.35, -0.02], dye: 2 }];
export function wings(c, W, H, { open = 1, lift = null, disc = false, feathers = FEATHERS, size = door(W, H).size }) {
  const x = W / 2, y = H / 2, r = size * 0.112; c.save(); c.lineJoin = 'round'; c.lineWidth = Math.max(2, size * 0.0062); c.strokeStyle = INK;
  if (open > 0.002) for (const side of [-1, 1]) for (const [j, w] of ROWS.entries()) for (let i = w.n - 1; i >= 0; i--) {
    const u = i / (w.n - 1), k = back(clamp(open * 1.7 - (1 - u) * 0.5 - j * 0.2)); if (k <= 0.01) continue;
    const a = lerp(w.turn[0], w.turn[1], u ** 0.8) * k + (1 - k) * 1.9 - (lift ? lift(u) : 0), l = lerp(w.long[0], w.long[1], u) * size * lerp(0.45, 1, min(1, k)), b = w.wide * size * lerp(1, 0.86, u), at = lerp(w.from, w.to, u) * lerp(0.35, 1, min(1, k));
    c.save(); c.translate(x, y); c.scale(side, 1); c.translate(at * size, (-0.028 - 0.03 * Math.sin(u * 2.6)) * size); c.rotate(a); c.beginPath(); c.moveTo(-b * 0.3, -b * 0.36); c.bezierCurveTo(l * 0.4, -b * 0.62, l * 0.92, -b * 0.72, l, 0); c.bezierCurveTo(l * 0.92, b * 0.72, l * 0.4, b * 0.62, -b * 0.3, b * 0.36); c.closePath(); c.fillStyle = feathers[(i + w.dye) % 4]; c.fill(); c.stroke(); c.restore();
  }
  c.restore(); if (disc) sun(c, x, y, r);
}

/* a person's scarab holding their name. In a tall space the two stay together, in the middle of it */
const seat = (R) => { const H = min(R.h, R.w * 1.1), top = R.y + (R.h - H) / 2, h = clamp(H * 0.24, 46, 120), size = min(R.w * 0.94, (H - h * 0.42) * 0.97); return { h, size, x: R.x + R.w / 2, y: top + size * 0.52, end: top + H }; };
export const seatSun = (R) => { const p = seat(R); return head(p.x, p.y, p.size); };
export function person(c, R, { name, colour, k = 1, lift = null, disc = true }) {
  if (k <= 0) return; const p = pair(colour), { h, size, x, y, end } = seat(R), w = clamp((name.length * 0.36 + 1.5) * h, h * 2.6, R.w - h * 0.5);
  scarab(c, { x, y: y + (1 - out(k)) * R.h * 0.3, size: size * back(span(k, 0, 0.45)), open: clamp(k * 1.6 - 0.6), feathers: [p.thread, p.ground, CREAM, GOLD], shell: p.ground, lift, disc });
  ring(c, { x, y: end - h * 0.62, w, h, name, fill: p.ground, text: p.thread, edge: GOLD, k: io(span(k, 0.35, 1)), alpha: span(k, 0.7, 1) });
}
