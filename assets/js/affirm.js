// Align's scene, in the light of Align's own affirmations: an excuse spelled in sparks, a soft beam with square sparks along it, and the answer over it.
// Nothing here is left to chance. Every spark has one place in the letters and one lane on the beam, and it travels between the two.
// The beam uncoils into a full circle for "unbreakable", a climb for "the impossible", and a spiral that keeps opening for "always learning".
import { BODY, clamp, lerp, ease, span } from './paint.js';
const { min, max, abs, sin, cos, atan2, ceil, floor, hypot, PI } = Math, TAU = PI * 2, N = 180, NIGHT = '#0A0A0A', BONE = '#F2E9D8', PIXEL = 'Handjet, monospace';
// Align's words and colours.
export const LINES = [
  { no: ['Not today.', 'I’m too tired.'], yes: ['I will be', 'unbreakable.'], dyes: ['255,217,201', '255,138,107', '255,95,143'] },
  { no: ['I’ll start again', 'on Monday.'], yes: ['I will', 'conquer the', 'impossible.'], dyes: ['211,226,255', '111,155,255', '176,123,255'] },
  { no: ['I already know', 'enough.'], yes: ['I will', 'always be', 'learning.'], dyes: ['255,240,196', '255,193,74', '255,128,56'] }
];
// Seconds: the excuse, its sparks becoming the beam, the answer, and the sparks spelling the next excuse.
const SAY = 1.8, OUT = 1.9, HOLD = 3, BACK = 1.5, ONE = SAY + OUT + HOLD + BACK, ALL = ONE * LINES.length;

/* ---------- shapes ---------- */
// A shape is kept as how long it is and which way it points at every step, so turning one into another bends it and never tears it.
function shape(points, { open = 0, wide = 1 } = {}) {
  const far = [0]; points.forEach((p, i) => { if (i) far.push(far[i - 1] + hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1])); }); const long = far.at(-1), way = []; let j = 0, was = null, x = 0, y = 0;
  for (let i = 0; i < N; i++) { const at = (i + 0.5) / N * long; while (j < points.length - 2 && far[j + 1] < at) j++; const a = points[j], b = points[j + 1]; let w = atan2(b[1] - a[1], b[0] - a[0]); if (was !== null) while (w - was > PI) w -= TAU; if (was !== null) while (w - was < -PI) w += TAU; way.push(w); was = w; const k = (at - far[j]) / (far[j + 1] - far[j] || 1); x += lerp(a[0], b[0], k) / N; y += lerp(a[1], b[1], k) / N; }
  return { long, way, x, y, open, wide, turn: way.reduce((n, w) => n + w, 0) / N };
}
const trace = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
// The beam part of the way from shape a to shape b.
function bend(a, b, k, out) {
  const step = lerp(a.long, b.long, k) / N, off = Math.round((a.turn - b.turn) / TAU) * TAU; let x = 0, y = 0, mx = 0, my = 0;
  for (let i = 0; i < N; i++) { const w = lerp(a.way[i], b.way[i] + off, k), dx = cos(w), dy = sin(w); x += dx * step / 2; y += dy * step / 2; out[i * 4] = x; out[i * 4 + 1] = y; out[i * 4 + 2] = -dy; out[i * 4 + 3] = dx; x += dx * step / 2; y += dy * step / 2; mx += out[i * 4] / N; my += out[i * 4 + 1] / N; }
  const ox = lerp(a.x, b.x, k) - mx, oy = lerp(a.y, b.y, k) - my; for (let i = 0; i < N; i++) { out[i * 4] += ox; out[i * 4 + 1] += oy; } return step * N;
}

/* ---------- light ---------- */
// One soft spot of each colour, laid along the beam closer than its own size, on a small sheet that the browser smooths up. Its haze is that sheet again, smaller still.
const spots = {}; const spot = (dye) => (spots[dye] ||= (() => { const c = document.createElement('canvas'), q = c.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); c.width = c.height = 64; for (let n = 0; n <= 10; n++) g.addColorStop(n / 10, `rgba(${dye},${(Math.exp(-((n / 10) ** 2) * 4.5) * (1 - n / 10)).toFixed(3)})`); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return c; })());
// How wide each layer is, how strong, and whether it takes the pale colour of the core.
const LAYERS = [[0.38, 0.26, 0], [0.15, 0.24, 0], [0.055, 0.25, 1]], SMALL = matchMedia('(max-width: 899px)').matches, Z = 1 / 3, SPARKS = SMALL ? 700 : 1000, APART = SMALL ? 0.46 : 0.3, part = (v) => v - floor(v), page = () => { const e = document.createElement('canvas'); return [e, e.getContext('2d', { alpha: false })]; };
const SEED = Array.from({ length: SPARKS }, (_, m) => { const lane = part(m * 0.754878) * 2 - 1, big = part(m * 0.56984); return { s: part(m * 0.618034), lane: lane * Math.abs(lane) ** 1.2 * (m % 9 ? 1 : 1.7), big: big ** 3.4, arc: (part(m * 0.324718) - 0.5) * 2, late: part(m * 0.8191725), dye: m % 5 === 0 ? 0 : 1 + m % 2 }; });

const ink = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
export function affirm(calm, { full = false } = {}) {
  let t = 0, rush = null, room = null, shapes = [], sets = [], b = 1, plates = new Map(), glowed = -1, glowOf = '', film = null, shooting = 0, told = () => {}, said = -1; const beam = new Float32Array(N * 4), [low, q] = page(), [mist, fog] = page();
  // On a phone the card's glow is drawn ahead, all of it, as soon as the page is open, and kept on one sheet. Opened, there is only one thing to draw.
  const reel = SMALL && !full && !calm;
  const flat = LINES.map((l) => l.dyes.map((d) => `rgb(${d})`));
  // The places of the sparks in an excuse: a fine grid over its letters, as many points as there are sparks, from left to right.
  function spell(lines, x, y, w, size) {
    const z = 3, h = lines.length * size * 1.3, W = ceil(w * z), H = ceil(h * z), e = ink.canvas; e.width = W; e.height = H; ink.font = `600 ${size * z}px ${BODY}`; ink.textAlign = 'center'; ink.textBaseline = 'middle'; ink.fillStyle = '#fff'; lines.forEach((s, i) => ink.fillText(s, W / 2, (i + 0.5) * size * 1.3 * z));
    const { data } = ink.getImageData(0, 0, W, H); let n = 0; for (let i = 3; i < data.length; i += 4) if (data[i] > 127) n++; const step = Math.sqrt(n / SPARKS) * 0.99, dots = [];
    for (let j = step / 2; j < H; j += step) for (let i = step / 2; i < W; i += step) if (data[(floor(j) * W + floor(i)) * 4 + 3] > 110) dots.push([x - w / 2 + i / z, y - h / 2 + j / z]); dots.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return { dot: step / z * 0.84, at: SEED.map((_, m) => dots[floor((m + 0.5) / SPARKS * dots.length)] || [x, y]) };
  }
  function build(R) {
    room = { ...R }; plates.clear(); glowOf = ''; film = null; shooting++; low.width = 1; b = min(R.w * 0.45, R.h * 0.44); const x = R.x + R.w / 2, y = R.y + R.h / 2, up = -atan2(R.h * 0.92, R.w), from = up + PI / 2 - PI, circle = (r) => trace(240, (s) => [x + cos(from + s * TAU) * r, y + sin(from + s * TAU) * r]), run = hypot(R.w, R.h) * 0.62;
    const coil = shape(circle(b * 0.3), { wide: 0.55 });
    const climb = trace(200, (s) => { const u = (s * 2 - 1) * run, v = sin(s * TAU) * b * 0.13; return [x + cos(up) * u - sin(up) * v, y + sin(up) * u + cos(up) * v]; }), spiral = trace(400, (s) => { const a = from + 0.4 + s * TAU * 2.25, r = b * (0.12 + 1.0 * s ** 0.86); return [x + cos(a) * r, y + sin(a) * r]; });
    shapes = [coil, shape(circle(b)), coil, shape(climb, { open: 1 }), coil, shape(spiral, { open: 1 })]; shapes[5].x = x; shapes[5].y = y;
    const wide = (s, face, weight) => { ink.font = `${weight} 100px ${face}`; return ink.measureText(s).width / 100; }, W = min(R.w, b * 2.3);
    // The excuse is small print. The answer is set like Align's posters: each line as wide as the room lets it be.
    sets = LINES.map((l) => { const small = min(full ? 44 : 30, ...l.no.map((s) => W * 0.92 / wide(s, BODY, 600))), most = b * 1.05, sizes = l.yes.map((s) => min(most, W / wide(s, PIXEL, 600))), k = min(1, b * 2.1 / sizes.reduce((n, v) => n + v * 0.8, 0)), big = sizes.map((v) => v * k); let top = y - big.reduce((n, v) => n + v * 0.8, 0) / 2;
      return { no: spell(l.no, x, y, min(R.w, W), small), yes: l.yes.map((s, i) => { const v = big[i], at = top + v * 0.4; top += v * 0.8; return [s, at, v]; }) }; });
  }
  // Each line of an answer is set once, soft shadow and all, and kept as a picture.
  function plate(s, size, d) { let e = plates.get(s); if (e && e.d === d) return e; e = document.createElement('canvas'); const g = e.getContext('2d'), h = size * 1.3; g.font = `600 ${size}px ${PIXEL}`; const w = g.measureText(s).width + size * 0.6; e.width = ceil(w * d); e.height = ceil(h * d); g.scale(d, d); g.font = `600 ${size}px ${PIXEL}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = BONE; g.shadowColor = 'rgba(10,10,10,.55)'; g.shadowBlur = size * 0.12 * d; g.fillText(s, w / 2, h / 2); Object.assign(e, { d, w, h }); plates.set(s, e); return e; }
  // Everything about one moment: which excuse, how far along, and where the beam is.
  function pose(t, beam) {
    const i = floor(t / ONE) % 3, j = (i + 1) % 3, u = t % ONE, go = span(u, SAY, SAY + OUT), back = span(u, SAY + OUT + HOLD, ONE), away = back > 0, from = shapes[i * 2 + (away ? 1 : 0)], to = shapes[(i * 2 + (away ? 2 : 1)) % 6], k = ease(away ? back : span(go, 0.12, 1)), round = t / ALL * TAU, long = bend(from, to, k, beam), open = lerp(from.open, to.open, k), wide = lerp(from.wide, to.wide, k);
    // How bright the beam is, and the brighter stretches that travel along it.
    return { i, j, u, go, back, away, round, long, wide, d: LINES[i].dyes, fade: (s) => 1 - open * (1 - ease(s / 0.16) * ease((1 - s) / 0.1)), lit: away ? 1 - ease(span(back, 0, 0.75)) : ease(span(go, 0.22, 0.85)), calmly: 1 - 0.22 * ease((u - SAY - OUT * 0.55) / 0.9) * (1 - ease(back)), flow: (s) => 0.62 + 0.38 * sin(s * TAU * 2 - round * 9) * cos(s * TAU + round * 6) };
  }
  function glow({ long, wide, fade, flow, calmly, lit, round, d }, beam, w, h, low, q, mist, fog) {
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.fillStyle = '#000'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'lighter';
    for (const [size, much, core] of LAYERS) { const r = b * size * lerp(0.62, 1, wide), n = max(8, ceil(long / (r * APART))); for (let m = 0; m < n; m++) { const s = (m + 0.5) / n, p = min(N - 1, floor(s * N)) * 4, x = (beam[p] - r) * Z, y = (beam[p + 1] - r) * Z, f = flow(s), e = fade(s) * much * (APART / 0.3) * calmly * lit * (core ? f * f * 1.5 : 0.45 + 0.75 * f), mix = 0.5 + 0.5 * sin(s * TAU + round * 4), one = (dye, a) => { q.globalAlpha = min(1, a); q.drawImage(spot(dye), x, y, r * 2 * Z, r * 2 * Z); }; if (core) one(d[0], e); else { one(d[1], e * (1 - mix)); one(d[2], e * mix); } } }
    fog.drawImage(low, 0, 0, mist.width, mist.height); q.globalAlpha = 0.9; q.drawImage(mist, 0, 0, w, h); q.globalAlpha = 1; q.fillStyle = NIGHT; q.fillRect(0, 0, w, h);
  }
  // Thirty pictures a second while the glow changes shape, fifteen while it rests.
  const cell = (t) => { const n = floor(t * 30), u = t % ONE; return u > SAY + OUT + 0.07 && u < SAY + OUT + HOLD - 0.07 ? n - n % 2 : n; };
  function shoot(w, h) {
    const mine = ++shooting, at = new Map(), own = new Float32Array(N * 4), cells = []; for (let n = 0; n < ALL * 30; n++) { const f = cell((n + 0.5) / 30); if (f === n && pose((n + 0.5) / 30, own).lit > 0.01) { at.set(n, cells.length); cells.push(n); } }
    const cols = max(1, floor(4096 / w)), rows = ceil(cells.length / cols); if (rows * h > 4096) return; const [e, g] = page(), [one, a] = page(), [two, z] = page(); e.width = min(cols, cells.length) * w; e.height = rows * h; one.width = w; one.height = h; two.width = mist.width; two.height = mist.height; let k = 0;
    // A few at a time, in the gaps, so the page never waits for it. Until it is finished the card paints for itself.
    const later = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 250 }) : (f) => setTimeout(f, 24), some = () => { if (mine !== shooting) return; const end = performance.now() + 7; do { const n = cells[k]; glow(pose((n + 0.5) / 30, own), own, w, h, one, a, two, z); g.drawImage(one, (k % cols) * w, floor(k / cols) * h); k++; } while (k < cells.length && performance.now() < end); if (k < cells.length) later(some); else film = { e, at, cols }; }; later(some);
  }
  // The answer comes in one line after another, k from 0 to 1.
  function say(c, rows, k) {
    if (k <= 0) return; const d = c.getTransform().a, n = rows.length, x = room.x + room.w / 2;
    rows.forEach(([s, y, size], i) => { const a = ease(k * (1 + (n - 1) * 0.22) - i * 0.22), z = lerp(1.12, 1, a); if (a <= 0) return; const p = plate(s, size, d), w = p.w * z, h = p.h * z; c.globalAlpha = a; c.drawImage(p, x - w / 2, y - h / 2, w, h); c.globalAlpha = 1; });
  }
  return {
    get filmed() { return !!film; }, tell: (fn) => { told = fn; }, jump(v) { t = v; said = -1; }, rest() { t = calm ? SAY + OUT + 1 : 0; rush = null; said = -1; }, begin() { this.rest(); },
    // On to the next one, by the same road, only faster.
    next() { const i = floor(t / ONE), to = (i + (t % ONE < SAY + OUT ? 0 : 1)) * ONE + SAY + OUT; if (calm) t = (to + 1) % ALL; else rush = to; },
    move(dt) { if (calm) return; t += rush === null ? dt : dt * 3; if (rush !== null && t >= rush) rush = null; if (t >= ALL) { t -= ALL; if (rush !== null) rush -= ALL; } },
    draw(c, W, H, R) {
      if (!room || R.x !== room.x || R.y !== room.y || R.w !== room.w || R.h !== room.h) build(R);
      if (reel && low.width === 1) { const w = ceil(W * Z), h = ceil(H * Z); low.width = w; low.height = h; mist.width = ceil(w / 5); mist.height = ceil(h / 5); shoot(w, h); }
      const P = pose(t, beam), { i, j, u, go, back, away, wide, fade, flow, calmly, round } = P;
      if (said !== i) { said = i; told(LINES[i].yes.join(' ')); }
      if (P.lit <= 0.01) { c.fillStyle = NIGHT; c.fillRect(0, 0, W, H); } else {
        const w = ceil(W * Z), h = ceil(H * Z); if (low.width !== w || low.height !== h) { low.width = w; low.height = h; mist.width = ceil(w / 5); mist.height = ceil(h / 5); glowOf = ''; film = null; if (reel) shoot(w, h); }
        const n = film && film.at.get(cell(t)); if (n !== undefined && n !== null) c.drawImage(film.e, (n % film.cols) * w, floor(n / film.cols) * h, w, h, 0, 0, W, H); else {
          // The glow is painted afresh a few times a second: often while it changes shape, less while it rests. The sparks move on every frame.
          const still = go >= 1 && !away, of = i + (still ? 'rest' : away ? 'back' : 'go'); if (of !== glowOf || abs(t - glowed) > (still ? 0.075 : 0.03)) { glowOf = of; glowed = t; glow(P, beam, w, h, low, q, mist, fog); } c.drawImage(low, 0, 0, W, H);
        }
      }
      // The sparks. home: how far a spark still is, or already is, inside the letters of an excuse. On the beam it keeps its lane and runs along.
      const unit = clamp(b / 135, 0.9, 2.2), set = sets[away ? j : i].no, inks = flat[i], next = flat[away ? j : i]; let ink = '';
      for (let m = 0; m < SPARKS; m++) {
        const e = SEED[m], wait = (m / SPARKS * 0.6 + e.late * 0.4) * 0.45, home = ease(away ? (back - wait) / 0.55 : 1 - (go - wait) / 0.55), s = part(e.s + t / ALL * 3), p = floor(s * N) * 4, off = e.lane * b * 0.3 * lerp(0.55, 1, wide), size = lerp((0.9 + 3.4 * e.big * (0.4 + 0.6 * flow(s))) * unit, set.dot, home), glow = home < 1 ? fade(s) * min(1, 0.4 + 0.9 * flow(s)) * (0.82 + 0.18 * sin(round * 12 + m * 2.4)) * calmly : 0;
        let x = beam[p] + beam[p + 2] * off, y = beam[p + 1] + beam[p + 3] * off; if (home > 0) { const [hx, hy] = set.at[m], dx = hx - x, dy = hy - y, swing = sin(PI * home) * 0.32 * e.arc; x += dx * home - dy * swing; y += dy * home + dx * swing; }
        const a = lerp(glow, 0.92, home); if (a < 0.03) continue; c.globalAlpha = a; const now = home > 0.5 ? next[1] : inks[e.dye]; if (now !== ink) c.fillStyle = ink = now; c.fillRect(x - size / 2, y - size / 2, size, size);
      }
      c.globalAlpha = 1; say(c, sets[i].yes, span(u, SAY + OUT * 0.5, SAY + OUT + 0.35) * (1 - span(back, 0, 0.42)));
    }
  };
}
