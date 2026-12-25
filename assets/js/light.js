// Align's light, drawn by hand on nothing but black. Three strands: A does most of the drawing, B and C join in.
// Each strand is a few fine threads that come loose while it moves and draw tight when it arrives.
// Every form lists the drawings it passes through, how long each takes, and how it lives once it is there.
import { rgb, mix } from './cloth.js';
import { lamp } from './lamp.js';
const { sin, cos, exp, sqrt, abs, min, max, PI, floor, round } = Math, TAU = PI * 2, NA = 128, NB = 48;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = (t) => t * t * (3 - 2 * t);

/* ---------- the pen ---------- */
// Walk along a drawn line and put down n points at even distances.
const even = (line, n) => {
  const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + sqrt((line[i][0] - line[i - 1][0]) ** 2 + (line[i][1] - line[i - 1][1]) ** 2)); const all = far[far.length - 1] || 1; let j = 0;
  return Array.from({ length: n }, (_, i) => { const d = i / (n - 1) * all; while (j < line.length - 2 && far[j + 1] < d) j++; const k = clamp((d - far[j]) / (far[j + 1] - far[j] || 1)); return [line[j][0] + (line[j + 1][0] - line[j][0]) * k, line[j][1] + (line[j + 1][1] - line[j][1]) * k]; });
};
// A soft line through the points given.
const soft = (p) => { const out = []; for (let i = 0; i < p.length - 1; i++) { const a = p[max(0, i - 1)], b = p[i], c = p[i + 1], d = p[min(p.length - 1, i + 2)]; for (let k = 0; k < 10; k++) { const t = k / 10; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } } out.push(p[p.length - 1]); return out; };
const both = (top, low) => [...even(top, NA / 2), ...even(low, NA / 2)]; // the upper edge left to right, then the lower one back
const ring = (x, y, r, n = NB) => Array.from({ length: n }, (_, i) => [x + r * sin(i / (n - 1) * TAU), y - r * cos(i / (n - 1) * TAU)]);

/* ---------- the drawings ---------- */
const FLAT = even([[-1.12, 0], [1.12, 0]], NA), HUSH = even([[-0.3, 0], [0.3, 0]], NB);
const BEAT = even([[-1.12, 0], [-0.66, 0], [-0.55, -0.13], [-0.44, 0], [-0.3, 0], [-0.21, 0.2], [-0.04, -0.86], [0.13, 0.68], [0.25, -0.08], [0.32, 0], [0.46, 0], [0.6, -0.22], [0.74, 0], [1.12, 0]], NA);
const ARCH = even(soft([[-0.5, 0.78], [-0.86, 0.3], [-0.82, -0.3], [-0.42, -0.5], [0, -0.42], [0.42, -0.5], [0.82, -0.3], [0.86, 0.3], [0.5, 0.78]]), NA);
const HEART = Array.from({ length: NA }, (_, i) => { const a = PI + i / (NA - 1) * TAU; return [0.86 * sin(a) ** 3, -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) * 0.0525 - 0.06]; });
const TANGLE = even(soft([[-0.86, 0.1], [-0.2, -0.62], [0.55, -0.36], [0.36, 0.4], [-0.42, 0.52], [-0.66, -0.16], [0.08, -0.16], [0.68, 0.18], [0.16, 0.66], [-0.34, 0.06], [0.2, -0.56], [0.82, -0.12]]), NA);
const EYE = both(soft([[-1, 0.02], [-0.56, -0.34], [0, -0.5], [0.56, -0.34], [1, 0.02]]), soft([[1, 0.02], [0.52, 0.34], [0, 0.44], [-0.52, 0.34], [-1, 0.02]]));
const PEAK = both([[-1.06, 0.62], [-0.62, 0.02], [-0.46, 0.16], [0.02, -0.4], [0.26, -0.08], [0.42, -0.2], [1.06, 0.62]], [[1.06, 0.62], [-1.06, 0.62]]);
const SHUT = both([[-0.44, -0.62], [0.44, -0.62]], [[0.44, -0.62], [0.44, 0.62], [-0.44, 0.62], [-0.44, -0.62]]);
const BOOK = both([...soft([[-0.98, -0.3], [-0.5, -0.46], [0, -0.22]]), ...soft([[0, -0.22], [0.5, -0.46], [0.98, -0.3]])], [[0.98, -0.3], ...soft([[0.98, 0.46], [0.5, 0.3], [0, 0.54]]), ...soft([[0, 0.54], [-0.5, 0.3], [-0.98, 0.46]]), [-0.98, -0.3]]);
const SPINE = even([[0, -0.22], [0, 0.54]], NB);
const page = (turn) => { const c = 0.94 * cos(turn), l = 0.5 * sin(turn); return even([...soft([[0, -0.22], [c * 0.5, -0.4 - l * 0.7], [c, -0.3 - l]]), ...soft([[c, 0.46 - l], [c * 0.5, 0.32 - l * 0.7], [0, 0.54]])], NB); };
const BIRD = both(soft([[-1.02, 0.02], [-0.62, -0.42], [-0.2, -0.3], [0, 0], [0.2, -0.3], [0.62, -0.42], [1.02, 0.02]]), soft([[1.02, 0.02], [0.6, -0.26], [0.22, -0.08], [0, 0.2], [-0.22, -0.08], [-0.6, -0.26], [-1.02, 0.02]]));
const CHICK = even(soft([[-1, 0], [-0.58, -0.46], [-0.14, -0.2], [0, 0.06], [0.14, -0.2], [0.58, -0.46], [1, 0]]), NB);
const put = (p, x, y, size, turn = 0) => { const c = cos(turn) * size, s = sin(turn) * size; return p.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]); };
const flap = (p, t, much) => p.map(([x, y]) => [x * (1 - 0.1 * much * abs(sin(t))), y - much * abs(x) ** 1.4 * sin(t)]);
const loop = (k, n) => Array.from({ length: n }, (_, i) => { const a = TAU * k / 3 + (i / (n - 1) - 0.5) * TAU / 3, r = 0.6 + 0.34 * cos(3 * a); return [r * sin(2 * a), -r * cos(2 * a)]; });
const LOOPS = [loop(0, NA), loop(1, NB), loop(2, NB)];
// One beat runs along the line, and what it passed slowly settles.
const beat = (head, again) => BEAT.map(([x, y], i) => { const s = i / (NA - 1), age = head - s, on = age >= 0 ? clamp(age / 0.03) * (1 - 0.5 * age) : again ? max(0, 1 - 0.5 * (1.25 + age)) : 0; return [x, y * on]; });

/* ---------- the colours: warm for exercise, blue for study, gold for reading ---------- */
const HOT = ['#FF5A4F', '#FF9A4A', '#FFD98A', '#FF7A5C', '#FF4F6D'], ROSE = ['#FF3F55', '#FF6B6B', '#FFB3A0', '#FF6B6B', '#FF3F55'], ICE = ['#3D7BFF', '#58C7FF', '#A9E8FF', '#58C7FF', '#3D7BFF'], DUSK = ['#3557E8', '#5C8CFF', '#B7D2FF', '#5C8CFF', '#3557E8'], SUN = ['#FFE9B0', '#FFD25E', '#FFE9B0'], PAPER = ['#FFB84A', '#FFE3A1', '#FFC861', '#FFE3A1', '#FFB84A'], WING = ['#FF9D3D', '#FFD777', '#FFF0C4', '#FFD777', '#FF9D3D'];
// The piece of a line between two places on it, so a light can travel along what is already drawn.
const part = (line, a, b) => { const n = line.length - 1, at = (s) => { const v = clamp(s) * n, i = min(n - 1, floor(v)), k = v - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]; }; return Array.from({ length: NB }, (_, i) => at(a + (b - a) * i / (NB - 1))); };
const THROUGH = BEAT.map(([x, y]) => [x * 0.98, y * 0.5 - 0.06]), RIDGE = even([[-1.06, 0.62], [-0.62, 0.02], [-0.46, 0.16], [0.02, -0.4]], NA);
const off = (p) => ({ p, on: 0 });

/* ---------- the story ---------- */
// steps: [seconds, k => the drawing at k, or the drawing to arrive at]. live: how it moves while it stays.
export const FORMS = {
  Energy: { say: 'That’s what exercise gives you.', stay: 3.9, steps: [
    [0.6, { A: { p: FLAT, on: 1, dye: HOT }, B: off(HUSH), C: off(HUSH) }],
    [1.3, (k) => ({ A: { p: beat(k * 1.25), on: 1, dye: HOT }, B: off(HUSH), C: off(HUSH) })]],
    live: (t) => ({ A: { p: beat((t * 0.95) % 1.25, true), on: 1, dye: HOT } }) },
  Health: { say: 'I will be unbreakable.', stay: 4.2, steps: [
    [0.75, { A: { p: ARCH, on: 1, dye: ROSE }, B: off(HUSH), C: off(HUSH) }],
    [0.65, { A: { p: HEART, on: 1, dye: ROSE }, B: off(HUSH), C: off(HUSH) }]],
    live: (t) => { const k = (t / 2.6) % 1, head = -0.1 + 1.5 * k; return { B: { p: part(THROUGH, head - 0.42, head), on: 0.95 * clamp(head * 5) * clamp((1.4 - head) * 5), dye: SUN } }; } }, // a beat goes through it
  Focus: { say: 'That’s what studying gives you.', stay: 4.4, steps: [
    [0.95, { A: { p: TANGLE, on: 0.75, dye: ICE }, B: { p: ring(0, 0, 0.9), on: 0, dye: SUN }, C: off(HUSH) }],
    [0.95, { A: { p: EYE, on: 1, dye: ICE }, B: { p: ring(0, -0.02, 0.4), on: 0.55, dye: SUN }, C: off(HUSH) }],
    [0.45, { A: { p: EYE, on: 1, dye: ICE }, B: { p: ring(0, -0.02, 0.2), on: 1.15, dye: SUN }, C: off(HUSH) }]],
    live: (t) => { const look = 0.26 * (ease(clamp((t - 0.35) / 0.3)) - 2 * ease(clamp((t - 0.95) / 0.35)) + ease(clamp((t - 1.6) / 0.3))); return { B: { p: ring(look, -0.02, 0.2), on: 1.15, dye: SUN } }; } },
  Ambition: { say: 'I will conquer the impossible.', stay: 4.4, steps: [
    [0.95, { A: { p: PEAK, on: 1, dye: DUSK }, B: { p: ring(0.02, 0.12, 0.2), on: 0.75, dye: SUN }, C: off(HUSH) }],
    [0.95, { A: { p: PEAK, on: 1, dye: DUSK }, B: { p: ring(0.02, -0.84, 0.17), on: 1.2, dye: SUN }, C: off(HUSH) }]],
    live: (t) => { const k = ease(clamp(t / 2.4)), head = k * 1.02; return { C: { p: part(RIDGE, head - 0.2 - 0.1 * k, head), on: 1.1 * clamp(t * 3), dye: SUN } }; } }, // someone climbs it, and stays at the top
  Learning: { say: 'That’s what reading gives you.', stay: 4.6, steps: [
    [0.85, { A: { p: SHUT, on: 1, dye: PAPER }, B: { p: even([[-0.3, -0.62], [-0.3, 0.62]], NB), on: 0.8, dye: SUN }, C: off(even([[-0.3, -0.62], [-0.3, 0.62]], NB)) }],
    [0.95, { A: { p: BOOK, on: 1, dye: PAPER }, B: { p: SPINE, on: 0.9, dye: SUN }, C: { p: page(0), on: 0.4, dye: SUN } }]],
    live: (t) => { const k = clamp((t % 1.5) / 1.15); return { C: { p: page(ease(k) * PI), on: 0.4 + 0.5 * sin(k * PI), dye: SUN } }; } },
  Curiosity: { say: 'I will always be learning.', stay: 4.6, steps: [
    [0.55, { A: { p: put(BOOK, 0, -0.12, 0.92), on: 1, dye: WING }, B: { p: SPINE, on: 0.4, dye: SUN }, C: { p: page(PI / 2), on: 1, dye: SUN } }],
    [1.0, { A: { p: put(BIRD, 0, -0.2, 0.96), on: 1, dye: WING }, B: { p: put(CHICK, -0.6, 0.52, 0.38), on: 0.85, dye: WING }, C: { p: put(CHICK, 0.58, 0.4, 0.46), on: 0.95, dye: SUN } }]],
    live: (t) => ({ A: { p: put(flap(BIRD, t * 4.2, 0.3), 0, -0.2 + 0.05 * sin(t * 4.2 + 1), 0.96), on: 1, dye: WING }, B: { p: put(flap(CHICK, t * 6.4, 0.4), -0.6 + 0.03 * t, 0.52 - 0.05 * t, 0.38), on: 0.85, dye: WING }, C: { p: put(flap(CHICK, t * 5.6, 0.4), 0.58 - 0.02 * t, 0.4 - 0.04 * t, 0.46), on: 0.95, dye: SUN } }) },
  You: { say: 'I will be who I said I’d be.', stay: 6.8, steps: [
    [0.9, { A: { p: put(BIRD, 0, -0.58, 0.44), on: 1, dye: ROSE }, B: { p: put(CHICK, -0.52, 0.34, 0.42, -TAU / 3), on: 1, dye: WING }, C: { p: put(CHICK, 0.52, 0.34, 0.42, TAU / 3), on: 1, dye: ICE } }],
    [1.7, (k) => { const e = ease(k), turn = (1 - e) * -2.2; return { A: { p: put(LOOPS[0], 0, 0, 0.5 + 0.5 * e, turn), on: 1, dye: ROSE }, B: { p: put(LOOPS[1], 0, 0, 0.5 + 0.5 * e, turn), on: 1, dye: WING }, C: { p: put(LOOPS[2], 0, 0, 0.5 + 0.5 * e, turn), on: 1, dye: ICE } }; }]],
    live: (t) => Object.fromEntries([ROSE, WING, ICE].map((dye, i) => ['ABC'[i], { p: put(LOOPS[i], 0, 0, 1, 0.16 * t * ease(clamp(t / 1.5))), on: 1, dye }])) }
};
// What each habit gives you, and what that feeds.
export const HABITS = [
  { name: 'Exercise', gives: 'Energy', feeds: 'Health', hue: '#FFA596' },
  { name: 'Study', gives: 'Focus', feeds: 'Ambition', hue: '#AEBFFF' },
  { name: 'Read', gives: 'Learning', feeds: 'Curiosity', hue: '#FFCB66' }
];

/* ---------- moving it ---------- */
const spread = (dye, n) => { const c = dye.map((h) => (typeof h === 'string' ? rgb(h) : h)); return Array.from({ length: n }, (_, i) => { const t = min(c.length - 1.001, i / (n - 1) * (c.length - 1)), j = floor(t); return mix(c[j], c[j + 1], t - j); }); };
const kept = new Map(), dyes = (dye, n) => { if (!dye) return null; const k = dye.join() + n; if (!kept.has(k)) kept.set(k, spread(dye, n)); return kept.get(k); };
const KEYS = ['A', 'B', 'C'], full = (d, was) => Object.fromEntries(KEYS.map((q) => { const v = (d && d[q]) || was[q], n = v.p.length; return [q, { p: v.p, on: v.on, c: v.c || dyes(v.dye, n) || was[q].c }]; }));
const NONE = { A: { p: FLAT, on: 0, c: spread(HOT, NA) }, B: { p: HUSH, on: 0, c: spread(SUN, NB) }, C: { p: HUSH, on: 0, c: spread(SUN, NB) } };
const between = (a, b, k) => Object.fromEntries(KEYS.map((q) => [q, { p: b[q].p.map((v, i) => [a[q].p[i][0] + (v[0] - a[q].p[i][0]) * k, a[q].p[i][1] + (v[1] - a[q].p[i][1]) * k]), on: a[q].on + (b[q].on - a[q].on) * k, c: k >= 1 ? b[q].c : b[q].c.map((v, i) => mix(a[q].c[i], v, k)) }]));

const LOOSE = { A: [0, 1, -1, 0.55, -0.55], B: [0, 1, -1], C: [0, 1, -1] };

export const even_ = even;
export function light(canvas, calm) {
  let form = null, step = 0, t = 0, clock = 0, from = NONE, now = NONE, slack = 1;
  const pen_ = lamp(canvas, (NA - 1) * 5 + (NB - 1) * 6);
  const end = (s) => (typeof s[1] === 'function' ? s[1](1) : s[1]), pose = () => {
    if (!form) return; const s = form.steps[step];
    if (s) { const k = clamp(t / s[0]), to = full(typeof s[1] === 'function' ? s[1](k) : s[1], from); now = between(from, to, typeof s[1] === 'function' ? ease(clamp(k * 2.2)) : ease(k)); if (k >= 1) { from = now = to; t -= s[0]; step++; } } else { now = between(from, full(form.live(t), from), ease(clamp(t / 0.35))); }
  };
  return {
    become(name) { form = FORMS[name]; from = now; step = 0; t = 0; if (calm) { step = form.steps.length; now = from = full(end(form.steps[step - 1]), NONE); slack = 0; } },
    move(dt) { clock += dt; t += dt; pose(); const to = form && step < form.steps.length ? 1 : 0; slack += (to - slack) * (1 - exp(-dt * (to ? 6 : 2.2))); },
    draw() {
      const at = pen_.begin(); if (!at) return; const { w, h } = at;
      const foot = min(150, h * 0.27), size = min(w * 0.455, (h - foot) * 0.475), mx = w / 2, my = (h - foot) * 0.52 + 4, wide = max(1.5, size / 84), add = pen_.add;
      for (const q of KEYS) { const v = now[q]; if (v.on < 0.02) continue; const m = v.p.length, N = v.p.map((_, i) => { const a = v.p[max(0, i - 2)], b = v.p[min(m - 1, i + 2)], x = b[0] - a[0], y = b[1] - a[1], l = sqrt(x * x + y * y) || 1; return [-y / l, x / l]; });
        LOOSE[q].forEach((f, j) => { const pts = v.p.map(([x, y], i) => { const s = i / (m - 1), amp = f * (0.026 + 0.07 * slack) * sin(PI * s) ** 0.5 * sin(s * 11 + clock * (0.9 + j * 0.21) + j * 2.1); return [mx + (x + N[i][0] * amp) * size, my + (y + N[i][1] * amp) * size]; }), pen = f ? wide * 0.36 : wide, on = (i) => { const s = i / (m - 1), run = ((s - clock * 0.3) % 1 + 1) % 1; return v.on * (f ? 0.42 : 0.86) * (1 + 0.55 * exp(-(((run - 0.5) / 0.07) ** 2))); };
          for (let i = 0; i < m - 1; i++) add(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], v.c[i], v.c[i + 1], on(i), on(i + 1), pen, f ? 0 : 1); }); }
      pen_.end(at);
    }
  };
}
