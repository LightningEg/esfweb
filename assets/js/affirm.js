// Align's scene: one ribbon of light. It sits in a knot while the excuse is said, comes undone, crosses the words and changes them
// into the line you wrote, and draws what that line means: a diamond, a summit, someone with an open book. Then it ties the next knot.
import { HEAD, BODY, CREAM, clamp, lerp, blend } from './paint.js';
import { lay, light, kept, curve, arc, ease, spotX } from './ribbon.js';
const { min, max, sin, cos, floor, PI } = Math;
export const LINES = [
  { no: ['Not today.', 'I’m too tired.'], yes: ['I will be', 'unbreakable.'], dyes: ['#FF5F8F', '#FF9A6B', '#FFD0A8'], via: '#D45CF0', picture: diamond },
  { no: ['I’ll start again', 'on Monday.'], yes: ['I will conquer', 'the impossible.'], dyes: ['#9B6BFF', '#5E8BFF', '#7FD8FF'], via: '#FF6FA0', picture: summit },
  { no: ['I already know', 'enough.'], yes: ['I will always', 'be learning.'], dyes: ['#FF8038', '#FFC14A', '#FFF0A8'], via: '#FF7A6B', picture: book }
];
// Seconds: the knot is held, the light travels, the picture is held, the light travels on.
const KNOT = 1.7, OUT = 2.6, HOLD = 3.1, BACK = 2, ONE = KNOT + OUT + HOLD + BACK, ALL = ONE * LINES.length;

/* ---------- the pictures, each one line that never lifts, in a space from -1 to 1 ---------- */
function diamond() { const A = [-0.56, -0.62], B = [0.56, -0.62], L = [-1, -0.2], R = [1, -0.2], D = [0, 0.92], T = [0, -0.62], M = [-0.4, -0.2], N = [0.4, -0.2]; return [R, D, L, A, T, B, R, N, B, N, T, M, A, M, L, M, D, N, M]; }
function summit() {
  const top = [-0.06, -0.52], tip = [-0.06, -0.98];
  return [...curve([1.08, 0.72], [0.98, 0.72], [0.94, 0.66], [0.88, 0.56], 14), [0.56, 0.06], [0.42, 0.24], [0.3, 0.1], top, tip, ...curve(tip, [0.12, -1.08], [0.2, -0.86], [0.4, -0.96], 16), ...curve([0.4, -0.96], [0.37, -0.86], [0.37, -0.8], [0.4, -0.7], 8), ...curve([0.4, -0.7], [0.2, -0.6], [0.12, -0.82], [-0.06, -0.72], 16), top, [-0.34, -0.06], [-0.46, -0.16], [-0.86, 0.54], ...curve([-0.86, 0.54], [-0.93, 0.66], [-0.98, 0.72], [-1.08, 0.72], 14)];
}
function book() {
  const foot = [0, 0.7], head = [0, -0.36], page = (d) => [...curve(foot, [d * 0.22, 0.46], [d * 0.62, 0.42], [d * 1.04, 0.54], 26), [d * 1.04, -0.5], ...curve([d * 1.04, -0.5], [d * 0.62, -0.62], [d * 0.22, -0.58], head, 26)];
  return [...page(1), foot, ...page(-1), [0, -0.56], ...arc(0, -0.76, 0.2, PI / 2, PI * 2.5, 48)];
}
// Three real knots, smooth curves that close on themselves: a trefoil, a figure of eight and a five-petalled one.
// The light comes in along the bottom from the right and leaves to the left, so it never has to turn back on itself.
const KNOTS = [(u) => [(sin(u) + 2 * sin(2 * u)) * 0.31, (cos(u) - 2 * cos(2 * u)) * 0.29], (u) => [(2 + cos(2 * u)) * cos(3 * u) * 0.32, (2 + cos(2 * u)) * sin(3 * u) * 0.29], (u) => [(0.66 + 0.24 * cos(5 * u)) * cos(2 * u), (0.66 + 0.24 * cos(5 * u)) * sin(2 * u) * 0.9]];
const knot = (n) => { let at = 0, low = -9; for (let i = 0; i < 240; i++) { const y = KNOTS[n](i / 240 * PI * 2)[1]; if (y > low + 1e-6) { low = y; at = i / 240 * PI * 2; } } const way = KNOTS[n](at + 0.01)[0] < KNOTS[n](at)[0] ? 1 : -1; return Array.from({ length: 245 }, (_, i) => KNOTS[n](at + way * (i - 2) / 240 * PI * 2)); };

const ink = document.createElement('canvas').getContext('2d');
export function affirm(calm, { full = false } = {}) {
  let t = 0, rush = null, line = null, room = null, told = () => {}, said = -1, sets = [], w = 4; const lamp = light(), keep = kept();
  function build(R) {
    room = { ...R }; const words = min(R.h * 0.36, R.w * 0.42), high = R.h - words - (full ? 26 : 14), k = min(R.w * 0.42, high * 0.48), mx = R.x + R.w / 2, my = R.y + high * 0.52, place = (z) => (p) => [mx + p[0] * k * z, my + p[1] * k * z], y = R.y + R.h - words / 2; w = clamp(R.w * 0.0125, 3.4, 6);
    // Over the words the light goes from left to right, the way they are read.
    const over = (d) => curve([R.x - 6, y + d * 8], [R.x + R.w * 0.33, y - d * 26], [R.x + R.w * 0.66, y + d * 26], [R.x + R.w + 6, y - d * 8], 60);
    line = lay(LINES.flatMap((l, i) => [knot(i).map(place(0.84)), over(1), l.picture().map(place(1)), over(-1)]));
    // A line you wrote fills the width. An excuse is said small.
    const fit = (lines, face, weight, most, lead) => { ink.font = `${weight} 100px ${face}`; const size = min(most, words / (lines.length * lead), ...lines.map((s) => R.w / ink.measureText(s).width * 100)); return { font: `${weight} ${size}px ${face}`, rows: lines.map((s, i) => [s, y + (i - (lines.length - 1) / 2) * size * lead + size * 0.33]) }; };
    sets = LINES.map((l) => ({ no: fit(l.no, BODY, 500, full ? 30 : 21, 1.35), yes: fit(l.yes, HEAD, 400, 96, 1.04) }));
  }
  // The words on the two sides of the light: the new ones where it has been, the old ones where it has not.
  function change(c, old, now, x) {
    const l = room.x - 40, wide = room.w + 80, at = (d) => clamp((x + d * room.w - l) / wide), side = (set, dye, new_) => { const a = at(new_ ? -0.12 : 0), b = at(new_ ? 0 : 0.12), g = c.createLinearGradient(l, 0, l + wide, 0), none = dye + '00'; g.addColorStop(0, new_ ? dye : none); g.addColorStop(a, new_ ? dye : none); g.addColorStop(b, new_ ? none : dye); g.addColorStop(1, new_ ? none : dye); c.font = set.font; c.fillStyle = g; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; for (const [s, y] of set.rows) c.fillText(s, room.x + room.w / 2, y); };
    if (at(0) < 1) side(...old, false); if (at(0) > 0) side(...now, true);
  }
  return {
    tell: (fn) => { told = fn; }, jump(v) { t = v; said = -1; },
    rest() { t = calm ? KNOT + OUT + 1 : 0; rush = null; said = -1; }, begin() { this.rest(); },
    // On to the next one, by the same road, only faster.
    next() { const i = floor(t / ONE), to = (i + (t % ONE < KNOT + OUT ? 0 : 1)) * ONE + KNOT + OUT; if (calm) t = to % ALL; else rush = to; },
    move(dt) { if (calm) return; t += rush === null ? dt : dt * 3; if (rush !== null && t >= rush) rush = null; if (t >= ALL) { t -= ALL; if (rush !== null) rush -= ALL; } },
    draw(c, W, H, R) {
      if (!line || R.x !== room.x || R.y !== room.y || R.w !== room.w || R.h !== room.h) build(R); const i = floor(t / ONE) % LINES.length, j = (i + 1) % LINES.length, m = line.marks, [K, O, P, B] = m.slice(i * 4, i * 4 + 4), Q = m[(i * 4 + 4) % m.length], turn = j ? 0 : line.n;
      if (said !== i) { said = i; told(LINES[i].yes.join(' ')); }
      const out = t % ONE - KNOT, back = out - OUT - HOLD, go = (v, t0, t1, a, b) => lerp(a, b, ease((v - t0) / (t1 - t0))); let [a, b] = out < OUT ? K : P, tip = 0;
      if (out > 0 && out < OUT) { a = go(out, 0.35, OUT, K[0], P[0]); b = go(out, 0, OUT - 0.25, K[1], P[1]); tip = sin(PI * clamp(out / (OUT - 0.25))); } else if (back > 0) { a = go(back, 0.3, BACK, P[0], Q[0] + turn); b = go(back, 0, BACK - 0.2, P[1], Q[1] + turn); tip = sin(PI * clamp(back / (BACK - 0.2))); }
      keep(c, W, H, tip || (out > 0 && out < OUT) || back > 0 ? null : [i, out > 0, W, H, R.x, R.y, R.w, R.h].join(), (c) => {
      c.fillStyle = '#0B0907'; c.fillRect(0, 0, W, H);
      const over = (on) => (b <= on[0] ? -1e4 : b >= on[1] ? 1e4 : spotX(line, b)), no = '#B9AE9C';
      if (back <= 0) change(c, [sets[i].no, no], [sets[i].yes, CREAM], over(O)); else change(c, [sets[i].yes, CREAM], [sets[j].no, no], over(B));
      // The colours pass through a bright one on the way, so they never turn gray.
      const h = back > 0 ? ease(back / BACK) : 0, dyes = LINES[i].dyes.map((d, n) => h < 0.5 ? blend(d, LINES[i].via, h * 2) : blend(LINES[i].via, LINES[j].dyes[n], h * 2 - 1)), alpha = 1 - 0.38 * (back > 0 ? h : 1 - ease(out / OUT));
      lamp.draw(c, W, H, line, a, b, { dyes, w, alpha, x0: R.x, x1: R.x + R.w, tip });
      });
      if (out > OUT && back < 0 && !calm) lamp.glint(c, line, a, b, (out - OUT - 0.2) / (HOLD - 0.5), w);
    }
  };
}
