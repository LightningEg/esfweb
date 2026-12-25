// What is painted inside the homepage's scenes: the scarab at the top, the hems woven between scenes, and a person's own scarab.
import { RED, BLUE, TEAL, GOLD, CREAM, clamp, io, out, back, span, scarab, ring, cloth } from './paint.js';
import { pair } from './colours.js';
const { min, max, exp, round } = Math, bell = (x) => exp(-x * x);
export const STRIPS = [BLUE, TEAL, GOLD, RED];
// Where the sun sits on a scarab this big.
const head = (x, y, size) => ({ x, y: y - size * 335 / 966, r: size * 165 / 966 });
export const ripple = (t, start = 5, every = 7) => { if (t < start) return null; const u = ((t - start) % every) / 1.3; return u > 1.8 ? null : (v) => 0.12 * bell((u - 0.4 - v) * 3.4); };

/* the first scarab: it comes up and opens a feather at a time, and folds again as the page moves on */
const place = (R) => { const size = min(R.w * 0.95, R.h * 0.94, 760); return { size, x: R.x + R.w / 2, y: R.y + R.h / 2 + size * 0.01 }; };
export const rise = (t) => out(span(t, 0.05, 0.9));
export const firstSun = (R) => { const p = place(R); return head(p.x, p.y, p.size); };
export function first(c, R, H, t, fold, disc) { const p = place(R); scarab(c, { ...p, y: p.y + (1 - rise(t)) * H * 0.7, open: span(t, 0.65, 2.3) * (1 - fold), lift: fold ? null : ripple(t), disc }); }

/* a hem: a strip of cloth that weaves itself, q from 0 to 1 */
export function hem(c, W, h, q) { const cell = h / max(2, round(h / (W >= 900 ? W / 18 : W / 8))); cloth(c, 0, 0, W, h, cell, q, STRIPS); }

/* a person's scarab holding their name */
const seat = (R) => { const h = clamp(R.h * 0.24, 46, 120), size = min(R.w * 0.94, (R.h - h * 0.42) * 0.97); return { h, size, x: R.x + R.w / 2, y: R.y + size * 0.52 }; };
export const seatSun = (R) => { const p = seat(R); return head(p.x, p.y, p.size); };
export function person(c, R, { name, colour, open = 1, k = 1, lift = null, long = 0, disc = true }) {
  if (k <= 0) return; const p = pair(colour), { h, size, x, y } = seat(R), w = clamp(long || (name.length * 0.36 + 1.5) * h, h * 2.6, R.w - h * 0.5);
  scarab(c, { x, y: y + (1 - out(k)) * R.h * 0.3, size: size * back(span(k, 0, 0.45)), open: open * clamp(k * 1.6 - 0.6), feathers: [p.thread, p.ground, CREAM, GOLD], shell: p.ground, lift, disc });
  ring(c, { x, y: R.y + R.h - h * 0.62, w, h, name, fill: p.ground, text: p.thread, edge: GOLD, k: io(span(k, 0.35, 1)), alpha: span(k, 0.7, 1) });
}
