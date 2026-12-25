// Align's scene: one swarm of painted dots, the way Align's own story tells it. An excuse shakes, breaks, and lands as the line you wrote.
// "See how" pours the same dots from the habit, through what it gives you, into what you stand for, and then into a person.
import { RED, BLUE, TEAL, GOLD, CREAM, INK, HEAD, BODY, clamp, lerp, span, words } from './paint.js';
import { carve } from './bust.js';
const { sin, cos, sqrt, min, max, PI, floor, abs } = Math, TAU = PI * 2, CIRCLE = PI * (3 - sqrt(5)), DUST = '#7A675C';
const ss = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }; // starts and lands without a jerk
export const LINES = [
  { no: ['Not today.', 'I’m too tired.'], yes: ['I will be', 'unbreakable.'], ground: RED, ink: CREAM, dyes: [GOLD, CREAM, '#FFB3A1'], chain: ['Exercise', 'Energy', 'Health'], why: 'Energy feeds your health.' },
  { no: ['I’ll start again', 'on Monday.'], yes: ['I will', 'conquer the', 'impossible.'], ground: BLUE, ink: CREAM, dyes: [GOLD, CREAM, '#9FB4FF'], chain: ['Study', 'Focus', 'Ambition'], why: 'Focus feeds your ambition.' },
  { no: ['I already know', 'enough.'], yes: ['I will', 'always be', 'learning.'], ground: GOLD, ink: INK, dyes: [RED, INK, BLUE], chain: ['Read', 'Learning', 'Curiosity'], why: 'Learning feeds your curiosity.' }
];
// How long each part takes, travelling included, and what comes after it by itself.
const NEXT = { blur: [0.5, 'no'], no: [2.7, 'yes'], yes: [4.9, 'no'], how: [6, 'who'], who: [6.5, 'no'] };

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const letters = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }).getContext('2d', { willReadFrequently: true });
// How big each line is and where it stands. A claim fills the width line by line, like a poster; an excuse is said at one size.
function set(lines, w, h, { face, weight, lead, start, full }) {
  letters.font = `${weight} 100px ${face}`; const m = lines.map((l) => letters.measureText(l)), one = min(...m.map((v) => w / v.width), h / (lines.length * lead * 100), 1.9), z = m.map((v) => (full ? min(w * (start ? 0.94 : 1) / v.width, 3) : one)), tall = m.map((v, i) => (full ? (v.actualBoundingBoxAscent + v.actualBoundingBoxDescent + 13) * z[i] : lead * 100 * z[i])), all = tall.reduce((a, v) => a + v, 0), fit = full ? min(1, h / all) : 1; let y = (h - all * fit) / 2;
  return lines.map((text, i) => { const size = 100 * z[i] * fit, at = { text, font: `${weight} ${size}px ${face}`, x: start ? 0 : w / 2, y: y + (full ? (m[i].actualBoundingBoxAscent + 6) * z[i] * fit : size * (lead * 0.5 + 0.34)) }; y += tall[i] * fit; return at; });
}
const write = (c, type, start) => { c.textBaseline = 'alphabetic'; c.textAlign = start ? 'left' : 'center'; for (const l of type) { c.font = l.font; c.fillText(l.text, l.x, l.y); } };
// Where the dots sit to spell these lines inside a box, and how big they are.
function spell(type, w, h, most, start) {
  const c = letters.canvas; c.width = Math.ceil(w); c.height = Math.ceil(h); letters.fillStyle = '#000'; write(letters, type, start); const px = letters.getImageData(0, 0, c.width, c.height).data;
  for (let g = 2.4; ; g += 0.2) { const got = []; let row = 0; for (let y = g / 2; y < h; y += g * 0.866, row++) for (let x = row % 2 ? g : g / 2; x < w; x += g) if (px[(floor(y) * c.width + floor(x)) * 4 + 3] > 120) got.push([x, y]); if (got.length <= most) return { got, r: g * 0.57 }; }
}

// In a card the dots play once: the excuse is read, breaks, and lands as the line. Opened, they go on, and "See how" works.
export function poster(calm, { full = false } = {}) {
  const wide = full && innerWidth >= 900, N = wide ? 3400 : 2100, F = () => new Float32Array(N), ax = F(), ay = F(), ar = F(), bx = F(), by = F(), br = F(), zx = F(), zy = F(), wait = F(), turn = F(), far = F(), u = F(), ac = new Array(N).fill(DUST), bc = new Array(N).fill(DUST), order = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } for (let i = 0; i < N; i++) { turn[i] = rnd() * TAU; far[i] = rnd(); u[i] = rnd(); }
  const maker = carve(wide ? 0.0265 : 0.034); let person = null; const poke = { x: -999, y: -999, on: 0 };
  let part = '', n = 0, t = 0, room = null, was = CREAM, ground = CREAM, told = () => {}, clock = 0, discs = [], solid = [];

  function colours(next) { for (let i = 0; i < N; i++) { ac[i] = bc[i]; bc[i] = next(i); } }
  // Give every dot its next place. Spare dots double up on places already taken.
  function lay() {
    const { w, h } = room, L = LINES[n];
    if (part === 'blur') { const cx = w / 2, cy = h / 2; for (let i = 0; i < N; i++) { const a = turn[i], d = sqrt(far[i]) * 0.62; bx[i] = cx + cos(a) * d * w; by[i] = cy + sin(a) * d * h; br[i] = 1 + u[i] * 1.6; } return; }
    if (part === 'no' || part === 'yes') { const yes = part === 'yes', bw = yes ? w : w * 0.88, bh = yes ? h : h * 0.5, type = set(yes ? L.yes : L.no, bw, bh, yes ? { face: HEAD, weight: 400, start: wide, full: true } : { face: BODY, weight: 600, lead: 1.25, start: wide }), s = spell(type, bw, bh, N, wide), dy = yes ? 0 : h * 0.25, dx = yes || wide ? 0 : w * 0.06, m = s.got.length; if (yes) solid = type; order.forEach((i, j) => { const p = s.got[j % m]; bx[i] = p[0] + dx; by[i] = p[1] + dy; br[i] = j < m ? s.r : 0; }); return; }
    if (part === 'how') { const shares = [0.16, 0.28, 0.56], gap = min(w * 0.86, h * 1.15) / (2 * shares.reduce((a, v) => a + sqrt(v * N), 0)), at = wide ? [[0.17, 0.72], [0.45, 0.5], [0.79, 0.3]] : [[0.22, 0.76], [0.46, 0.49], [0.77, 0.24]]; let first = 0;
      discs = shares.map((v, d) => { const m = floor(v * N), disc = { x: at[d][0] * w, y: at[d][1] * h, r: sqrt(m) * gap, first, m, gap }; first += m; return disc; }); return; }
    if (part === 'who' && person) { const k = min(h / 1.76, w / 1.5), m = person.length; order.forEach((i, j) => { br[i] = j < m ? person[j].r * k : 0; }); }
  }
  const seat = (d, j, at) => { const r = sqrt(j + 0.5) * d.gap, a = j * CIRCLE + at; at_[0] = d.x + r * cos(a); at_[1] = d.y + r * sin(a); }, at_ = [0, 0];
  // Where dot number j of the swarm is, t seconds into the part it is in. Dots that will end in the last disc pass through the first two.
  function pour(j, tt) {
    const last = j < discs[1].first ? 0 : j < discs[2].first ? 1 : 2, k = j - discs[last].first, share = k / discs[last].m; seat(discs[0], (j * 0.38) % (N * 0.38), 0); let x = at_[0], y = at_[1];
    for (let d = 1; d <= last; d++) { const go = 1.15 + (d - 1) * 0.8 + share * (last === 2 ? 1.9 : 1.2), q = ss((tt - go) / 0.85); if (q <= 0) break; seat(discs[d], d === last ? k : k * 0.5, tt * 0.12); const side = sin(q * PI) * (26 + 22 * far[j]) * (d % 2 ? -1 : 1); x = lerp(x, at_[0], q) + side * 0.7; y = lerp(y, at_[1], q) + side * 0.7; }
    if (last === 0) { seat(discs[0], k, tt * 0.12); const q = ss((tt - 1.2) / 2.4); x = lerp(x, at_[0], q); y = lerp(y, at_[1], q); } at_[0] = x; at_[1] = y;
  }
  const rank = new Uint32Array(N); order.forEach((i, j) => { rank[i] = j; });
  const T = 1.05; // one dot's journey
  function place(i, tt) { // sets zx, zy and returns how big it is
    const k = calm ? 1 : ss((tt - wait[i]) / T); let x = bx[i], y = by[i];
    if (part === 'how') { pour(rank[i], tt); x = at_[0]; y = at_[1]; } else if (part === 'who' && person) { const s = person[rank[i] % person.length], a = calm ? 0 : sin(clock * 0.45) * 0.16, m = min(room.h / 1.76, room.w / 1.5); x = room.w / 2 + (s.x * cos(a) + (s.z - 0.1) * sin(a)) * m; y = room.h * 0.5 - s.y * m + 4; }
    else if (part === 'no' && !calm) { const o = 1.1 + far[i] * 0.9; x += sin(clock * 9 + turn[i]) * o * k; y += cos(clock * 11 + turn[i]) * o * k; } // an excuse never sits still
    if (k < 1) { const b = sin(PI * k), burst = part === 'yes' ? 0.42 : part === 'how' ? 0.1 : 0.2, d = b * (0.25 + far[i]) * burst * min(room.w, room.h * 1.2), a = turn[i] + k * 2.6; x = lerp(ax[i], x, k) + cos(a) * d; y = lerp(ay[i], y, k) + sin(a) * d; }
    if (poke.on > 0.02) { const px = x - poke.x, py = y - poke.y, q = sqrt(px * px + py * py) || 1, R = wide ? 90 : 62; if (q < R) { const f = (1 - q / R) ** 2 * R * 0.8 * poke.on; x += px / q * f; y += py / q * f; } }
    zx[i] = x; zy[i] = y; const to = part === 'how' ? discs[0].gap * 0.62 : br[i]; return k < 1 ? max(lerp(ar[i], to, k), sin(PI * k) * (1 + far[i])) : to;
  }
  function start(next) {
    if (room && part) for (let i = 0; i < N; i++) { const r = place(i, t); ax[i] = zx[i]; ay[i] = zy[i]; ar[i] = r; }
    if (next === 'no' && (part === 'yes' || part === 'who')) n = (n + 1) % LINES.length; if (next === 'who' && !person) { while (!person) grow(); }
    part = next; t = 0; const L = LINES[n]; was = ground; ground = part === 'no' || part === 'blur' ? CREAM : part === 'who' ? BLUE : L.ground;
    colours(part === 'who' ? (i) => [CREAM, TEAL, GOLD][person[rank[i] % person.length].c] : part === 'how' ? (i) => { const j = rank[i]; return j < N * 0.16 ? L.dyes[0] : j < N * 0.44 ? L.dyes[1] : L.dyes[2]; } : part === 'yes' ? () => L.ink : () => DUST);
    if (room) { lay(); for (let i = 0; i < N; i++) wait[i] = part === 'blur' ? 0 : part === 'how' ? (1 - ay[i] / room.h) * 0.35 + u[i] * 0.15 : (part === 'yes' ? abs(ax[i] / room.w - 0.5) * 0.35 : ax[i] / room.w * 0.45) + u[i] * 0.22; if (part === 'blur') for (let i = 0; i < N; i++) { ax[i] = bx[i]; ay[i] = by[i]; ar[i] = br[i]; } }
    told(part, L);
  }
  // Waiting for its turn: the excuse is already said, and has a moment left to be read.
  const lay0 = () => { t = NEXT.no[0] - 1.5; clock = 1; bc.fill(DUST); ac.fill(DUST); wait.fill(0); if (room) { lay(); for (let i = 0; i < N; i++) { ax[i] = bx[i]; ay[i] = by[i]; ar[i] = br[i]; } } told(part, LINES[n]); };
  const grow = () => { const r = maker.next(); if (r.done) { person = r.value; for (let i = person.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); [person[i], person[j]] = [person[j], person[i]]; } } };
  return {
    lines: LINES, tell: (fn) => { told = fn; }, get part() { return part; },
    // Words on this ground are dark.
    get dark() { const g = t > 0.45 || calm ? ground : was; return g === CREAM || g === GOLD; }, get ground() { return ground; },
    get done() { return !full && part === 'yes' && t > 2.4; }, rest() { n = 0; was = ground = CREAM; if (calm) return this.jump('yes', 0, 99); part = 'no'; lay0(); },
    warm() { if (!person) grow(); }, // carve a little of the person at a time, so nothing stutters
    size(r) { if (room && r.w === room.w && r.h === room.h) return; room = { w: r.w, h: r.h }; if (part) { lay(); for (let i = 0; i < N; i++) { ax[i] = bx[i]; ay[i] = by[i]; } } },
    begin() { n = 0; ground = CREAM; start(calm ? 'yes' : 'blur'); },
    how() { start(part === 'how' ? 'who' : part === 'who' ? (calm ? 'no' : 'no') : 'how'); if (calm && part === 'no') start('yes'); },
    jump(p, line = 0, at = 4) { n = line; if (p === 'who') while (!person) grow(); start(p); start(p); n = line; t = at; clock = 1; },
    poke(x, y, on) { poke.x = x; poke.y = y; poke.want = on; },
    move(dt) { t += dt; clock += dt; poke.on += ((poke.want ? 1 : 0) - poke.on) * (1 - Math.exp(-dt * 9)); if (!calm && part && t > NEXT[part][0] && (full || part !== 'yes')) start(NEXT[part][1]); },
    draw(c, W, H, R, k = 1, back = true) {
      this.size(R); if (!part) this.begin(); const far_ = sqrt(max(R.x + R.w / 2, W - R.x - R.w / 2) ** 2 + max(R.y + R.h / 2, H - R.y - R.h / 2) ** 2) + 12, q = calm ? 1 : ss(span(t, 0.12, 0.95));
      if (back) { c.fillStyle = was; c.fillRect(0, 0, W, H); } if (q > 0 && (back || ground !== CREAM)) { if (q >= 1 && k >= 1) { c.fillStyle = ground; c.fillRect(0, 0, W, H); } else { c.beginPath(); c.arc(R.x + R.w / 2, R.y + R.h / 2, far_ * q * k, 0, TAU); c.fillStyle = ground; c.fill(); if (was !== ground) { c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); } } }
      c.save(); c.translate(R.x, R.y); const sets = new Map();
      const dry = part !== 'yes' ? 0 : calm ? 1 : span(t, 1.5, 1.85) * clamp(1 - poke.on * 4) * k; // the paint sets
      for (let i = 0; i < N; i++) { const r = place(i, t) * k * (1 - 0.7 * dry); if (r < 0.15) continue; const dye = calm || t > wait[i] + T * 0.42 ? bc[i] : ac[i]; let s = sets.get(dye); if (!s) sets.set(dye, s = new Path2D()); s.moveTo(zx[i] + r, zy[i]); s.arc(zx[i], zy[i], r, 0, TAU); }
      for (const [dye, s] of sets) { c.fillStyle = dye; c.fill(s); }
      if (dry > 0) { c.globalAlpha = dry; c.fillStyle = LINES[n].ink; write(c, solid, wide); c.globalAlpha = 1; }
      if (part === 'how') { const L = LINES[n], size = wide ? 24 : 18; discs.forEach((d, i) => { const a = calm ? 1 : span(t, [0.75, 2.3, 3.3][i], [1.15, 2.7, 3.7][i]), left = i > 0, x = left ? d.x - d.r - 12 : d.x + d.r + 12 + (i ? 0 : (1 - span(t, 1.2, 3.6)) * (calm ? 0 : d.r * 0.55)); words(c, L.chain[i], x, d.y + size * 0.35, { size, weight: 600, fill: L.ink, align: left ? 'right' : 'left', alpha: a * k }); }); }
      c.restore();
    }
  };
}
