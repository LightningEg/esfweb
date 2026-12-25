// Lightning's light. A salary hangs there as eighty threads, five hundred pounds each. Everything already promised leaves in turn,
// ties itself into the thing it pays for and stops to be read. What is left ties itself into Lightning.
import { lamp } from './lamp.js';
import { rgb, mix } from './cloth.js';
import { even_ as even } from './light.js';
const { sin, cos, PI, max, min, floor } = Math, TAU = PI * 2, N = 80, M = 36, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const arc = (x, y, r, a = -PI / 2, b = a + TAU, ry = r) => Array.from({ length: 30 }, (_, i) => { const t = a + (b - a) * i / 29; return [x + r * cos(t), y + ry * sin(t)]; }), bust = (x, y, s) => [[x - 0.26 * s, y + 0.5 * s], [x - 0.26 * s, y + 0.3 * s], ...arc(x, y + 0.26 * s, 0.26 * s, PI, TAU, 0.2 * s), [x + 0.26 * s, y + 0.5 * s], [x - 0.26 * s, y + 0.5 * s]];
const curve = (a, b, c, d) => Array.from({ length: 14 }, (_, i) => { const t = i / 13, u = 1 - t; return [0, 1].map((q) => u ** 3 * a[q] + 3 * u * u * t * b[q] + 3 * u * t * t * c[q] + t ** 3 * d[q]); });
// Half of Lightning's mark. The other half is the same one, turned round.
const HALF = [...curve([100, 10], [100, 3], [94, -1], [88, 2.5]), ...curve([50, 22], [19, 37.5], [0, 66], [0, 105]), ...curve([0, 196], [0, 221], [20, 231], [41, 219]), [100, 190], [100, 10]], mark = (t) => HALF.map(([x, y]) => (t ? [200 - x, 280 - y] : [x, y])).map(([x, y]) => [(x - 100) / 150, (y - 140) / 150]);
const RED = ['#FFB199', '#FF8A6B'], ART = {
  house: [[[-0.6, 0.74], [-0.6, -0.08], [-0.86, -0.08], [0, -0.82], [0.86, -0.08], [0.6, -0.08], [0.6, 0.74], [-0.6, 0.74]], [[-0.17, 0.74], [-0.17, 0.2], [0.17, 0.2], [0.17, 0.74]]],
  car: [[[-0.62, 0.36], [-0.98, 0.36], [-0.98, 0.02], [-0.62, -0.08], [-0.36, -0.46], [0.34, -0.46], [0.64, -0.06], [0.98, 0.04], [0.98, 0.36], [0.68, 0.36]], [[-0.28, 0.36], [0.34, 0.36]], arc(-0.45, 0.36, 0.17), arc(0.51, 0.36, 0.17), [[-0.44, -0.08], [-0.28, -0.32], [0.26, -0.32], [0.44, -0.08], [-0.44, -0.08]]],
  ring: [arc(0, 0, 0.62), ...[0, 1, 2, 3, 4, 5].map((i) => arc(0.62 * cos(i * TAU / 6 - PI / 2), 0.62 * sin(i * TAU / 6 - PI / 2), 0.19))],
  sister: [arc(-0.4, -0.34, 0.24), bust(-0.4, 0.02, 1.25), arc(0.42, -0.2, 0.2), bust(0.42, 0.12, 1.06)],
  food: [[[-0.84, 0.02], [0.84, 0.02], ...arc(0, 0.02, 0.84, 0, PI, 0.62)], [[-0.34, 0.74], [0.34, 0.74]], ...[-0.34, 0, 0.34].map((x) => Array.from({ length: 16 }, (_, i) => [x + 0.07 * sin(i / 15 * TAU), -0.2 - i / 15 * 0.5]))],
  shelter: [[...arc(0, 0.06, 0.86, PI, TAU, 0.8), ...arc(0.57, 0.06, 0.29, 0, -PI, 0.17), ...arc(0, 0.06, 0.28, 0, -PI, 0.17), ...arc(-0.57, 0.06, 0.29, 0, -PI, 0.17)], [[0, -0.1], [0, 0.6], ...arc(0.14, 0.6, 0.14, PI, 0, 0.16).slice(4)]]
};
export const PAY = 40000, BILLS = [
  { v: 9000, art: 'house', say: 'Rent takes 9,000.', dye: ['#FFD98A', '#FFB05C'] }, { v: 5500, art: 'car', say: 'The car takes 5,500.', dye: ['#FFC1A3', '#FF8D6B'] }, { v: 4000, art: 'ring', say: 'Your gam’eya takes 4,000.', dye: ['#FFD98A', '#FFB05C'] },
  { v: 6000, art: 'sister', say: '6,000 belongs to your sister.', dye: ['#FFC1A3', '#FF8D6B'] }, { v: 6500, art: 'food', say: 'Food takes 6,500.', dye: ['#FFD98A', '#FFB05C'] }, { v: 3000, art: 'shelter', say: '3,000 is for emergencies.', dye: ['#FFC1A3', '#FF8D6B'] }
], YOURS = PAY - BILLS.reduce((s, b) => s + b.v, 0);
const GREEN = [rgb('#9FF0C6'), rgb('#2FD69A')], BLUE = [rgb('#8AD6FF'), rgb('#1A7FE0')];

export function salary(canvas, calm) {
  const light = lamp(canvas, N * (M - 1)), hung = (i) => { const x = ((i + 0.5) / N - 0.5) * 2.24; return Array.from({ length: M }, (_, k) => [x, -1.02 + 1.94 * (k / (M - 1))]); };
  // The bills hang on the right, rent at the very end, and what is yours hangs on the left.
  const owner = new Array(N).fill(-1); { let at = N; BILLS.forEach((b, j) => { for (let k = 0; k < b.v / 500; k++) owner[--at] = j; }); }
  const place = BILLS.map((_, j) => { const all = owner.flatMap((o, i) => (o === j ? [i] : [])); return { x: ((all[0] + all[all.length - 1] + 1) / 2 / N - 0.5) * 2.24, n: all.length, first: all[0] }; }), art = Object.fromEntries(Object.entries(ART).map(([k, v]) => [k, v.map((l) => even(l, M))])), fold = [[0, 138.5], [100, 90]], halves = [0, 1].map((t) => even(mark(t), M)).concat([0, 1].map((t) => even(fold.map(([x, y]) => [((t ? 200 - x : x) - 100) / 150, ((t ? 280 - y : y) - 140) / 150]), M)));
  const set = (lines, k, x, y, size) => lines[k % lines.length].map(([a, b]) => [x + a * size, y + b * size]);
  // Where a thread belongs once `stage` bills have left. The bill that has just left is in the middle; the ones before it wait where they hung.
  const goal = (i, stage) => { const o = owner[i], last = stage > BILLS.length; if (o < 0) return last ? { p: set(halves, i, 0, -0.06, 0.92), on: 1.05, c: i % 2 ? GREEN : BLUE, pen: 1.5 } : { p: hung(i), on: stage ? 0.42 : 0.85, c: GREEN, pen: 1 }; const b = BILLS[o], k = i - place[o].first, dye = b.dye.map(rgb); if (o >= stage) return { p: hung(i), on: stage ? 0.34 : 0.85, c: GREEN, pen: 1 }; if (o === stage - 1) return { p: set(art[b.art], k, 0, -0.04, 0.74), on: 1, c: dye, pen: 1.5 }; return { p: set(art[b.art], k, place[o].x, -0.86, 0.105), on: last ? 0 : 0.5, c: dye, pen: 0.8 }; };
  const now = Array.from({ length: N }, (_, i) => { const g = goal(i, 0); return { ...g, on: 0, from: null, to: g }; }); let stage = -1, clock = 0, at = 0;
  const api = {
    get stage() { return stage; }, end: BILLS.length + 1, threads: N,
    // For the cord that hangs them: where a thread starts, in the canvas's pixels, and whether it is still hanging there.
    hook(i, w, h) { const foot = min(150, h * 0.27); return [w / 2 + ((i + 0.5) / N - 0.5) * 2.24 * w * 0.445, (h - foot) * 0.0053 + 8]; }, hangs: (i) => (stage > BILLS.length || owner[i] >= 0 && owner[i] < stage ? 0 : 1),
    // And the right edge of the mark that what's yours turns into.
    edge(w, h) { const foot = min(150, h * 0.27), size = min(w * 0.445, (h - foot) * 0.485); return [w / 2 + size * 0.615, (h - foot) * 0.5 + 8 - size * 0.06, size]; },
    go(s) { stage = s; at = clock; now.forEach((t, i) => { t.from = { p: t.p, on: t.on, c: t.c, pen: t.pen }; t.to = goal(i, s); }); if (calm) { at = -99; api.draw(0); } },
    draw(dt) {
      clock += dt; const box = light.begin(); if (!box) return; const { w, h } = box, foot = min(150, h * 0.27), sx = w * 0.445, sy = (h - foot) * 0.485, size = min(sx, sy), mx = w / 2, my = (h - foot) * 0.5 + 8, base = max(1, min(sx, sy) / 175);
      now.forEach((t, i) => {
        const wait = stage > BILLS.length ? (owner[i] < 0 ? 0.5 + ((i * 37) % 11) / 11 * 0.28 : 0) : stage > 0 ? ((i * 37) % 11) / 11 * 0.28 : (i / N) * 0.8, q = clamp((clock - at - wait) / (stage > BILLS.length && owner[i] >= 0 ? 0.5 : stage > 0 ? 1.05 : 1.2)), e = ease(q), go = sin(e * PI), side = i % 2 ? 1 : -1; if (t.from) { t.p = t.to.p.map((b, k) => { const a = t.from.p[k], u = k / (M - 1), far = min(1, Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])), bend = go * far * 0.13 * side * sin(u * TAU + i); return [a[0] + (b[0] - a[0]) * e + bend, a[1] + (b[1] - a[1]) * e + bend * 0.6]; }); t.on = t.from.on + (t.to.on - t.from.on) * e; t.c = [0, 1].map((k) => mix(t.from.c[k], t.to.c[k], e)); t.pen = t.from.pen + (t.to.pen - t.from.pen) * e; if (q >= 1) { t.from = null; t.p = t.to.p; } } if (t.on < 0.02) return;
        // Hanging threads fill the width. Drawings keep their shape.
        const free = owner[i] < 0 ? stage <= BILLS.length : owner[i] >= stage, wide = (free ? e : 1 - e) * (stage < 1 ? 1 : 1), kx = free ? sx : size, was = stage > 0 && ((owner[i] === stage - 1) || (owner[i] < 0 && stage > BILLS.length)) ? sx : kx, fx = was + (kx - was) * e, small = owner[i] >= 0 && owner[i] < stage - 1, fx2 = small ? size + 0 : fx, X = (v, k) => mx + (small ? place[owner[i]].x * sx * (owner[i] === stage - 2 ? e : 1) + (v - place[owner[i]].x * (owner[i] === stage - 2 ? e : 1)) * size : v * fx2) + (free && stage <= BILLS.length ? sin(clock * 0.8 + i * 0.21 + k * 0.12) * 2.2 * (k / M) : 0), Y = (v) => my + v * (free ? sy : size + (sy - size) * (1 - e) * (small ? 0 : 1));
        const run = (k) => { const s = ((k / (M - 1) - clock * 0.22 + (i * 0.137)) % 1 + 1) % 1; return t.on * (0.72 + 0.6 * Math.exp(-(((s - 0.5) / 0.08) ** 2))); };
        for (let k = 0; k < M - 1; k++) { const a = t.p[k], b = t.p[k + 1]; light.add(X(a[0], k), Y(a[1]), X(b[0], k + 1), Y(b[1]), mix(t.c[0], t.c[1], k / M), mix(t.c[0], t.c[1], (k + 1) / M), run(k), run(k + 1), base * t.pen, free && stage <= BILLS.length ? 0.35 : 1); }
      });
      light.end(box);
    }
  };
  return api;
}
