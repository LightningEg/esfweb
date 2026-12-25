import { Cloth } from './cloth.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), mixA = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

/* ---------- 2D helpers ---------- */
function fit(c) {
  const w = c.offsetWidth, h = c.offsetHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h };
}
const INK = '#0A0A0A', BONE = '#F2E9D8';

// The name, one character per column, seven holes for its seven bits.
function drawCard(c, lit) {
  const { x, w, h } = fit(c), T = 'Egyptian Social Fabric', g = w / T.length, r = Math.min(g * 0.32, h / 18);
  [...T].forEach((ch, i) => {
    if (i === lit) { x.fillStyle = INK; x.fillRect(i * g, 0, g, h); }
    x.fillStyle = i === lit ? BONE : INK;
    for (let b = 0; b < 7; b++) { x.beginPath(); x.arc((i + 0.5) * g, (b + 0.5) * h / 7, (ch.charCodeAt(0) >> (6 - b)) & 1 ? r : 1, 0, 7); x.fill(); }
  });
}
function motif(i, j) { const a = Math.abs(i), b = Math.abs(j), s = a + b, m = Math.max(a, b), n = Math.min(a, b); return s === 0 || (s < 6 && (n === 0 || a === b) && s > 1) || s === 7 || (s === 9 && n > 1) || (m === 9 && n % 3 === 0) || (a === b && a > 5); }
function drawBand(c, shift) {
  const { x, w, h } = fit(c), g = h / 24, n = Math.ceil(w / g) + 2, off = Math.floor(shift), sub = (shift - off) * g;
  x.fillStyle = INK; x.fillRect(0, 0, w, h); x.fillStyle = BONE;
  for (let k = -1; k < n; k++) for (let j = 1; j < 23; j++) { const q = k + off, i = ((q + 10) % 20 + 20) % 20 - 10; if (j === 1 || j === 22 ? q % 2 === 0 : motif(i, j - 12)) x.fillRect(k * g - sub, j * g, g - 0.8, g - 0.8); }
}

/* ---------- the pillars: three real Egyptian orders, stitched ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const stitch = (x, g, i, j, light) => { if (light < (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16) x.fillRect(i * g, j * g, g - 0.6, g - 0.6); };
const round = (q) => clamp(Math.cos(Math.asin(clamp(q, -1, 1)) + 0.55) * 1.05); // light from the left
// Each order gives, for a height v in the capital (0 top, 1 neck), its half width and its carving.
const ORDERS = {
  papyrus: { half: (v) => 0.385 + 0.112 * Math.pow(1 - v, 2.6), carve: (a, v) => { const r = Math.abs(((a * 5.2) % 1 + 1) % 1 - 0.5) * 2; return r < 0.16 ? 0 : (v > 0.45 && r < 1.7 * (v - 0.42) ? 0.45 : 1); } },
  lotus: { half: (v) => 0.30 + 0.155 * Math.sin(Math.PI * clamp(0.2 + v * 0.72)), carve: (a, v) => { const r = Math.abs(((a * 3.4 + 0.5) % 1 + 1) % 1 - 0.5) * 2; return r < 0.14 ? 0 : v > 0.5 && r < (v - 0.5) * 1.5 ? 0.35 : 1; } },
  palm: { half: (v) => 0.36 + 0.125 * Math.pow(1 - v, 1.5), top: (q) => 0.13 * Math.pow(Math.abs(((q * 4.5 + 0.5) % 1 + 1) % 1 - 0.5) * 2, 2), carve: (a, v) => { const f = ((a * 3 + 0.5) % 1 + 1) % 1 - 0.5; return Math.abs(f) < 0.05 || Math.abs(Math.abs(f) - 0.5) < 0.05 ? 0 : ((v * 15 - Math.abs(f) * 7) % 1 + 1) % 1 < 0.3 ? 0.15 : 1; } }
};
function drawPillar(c, order, k) {
  const { x, w, h } = fit(c), g = w / Math.round(w / (w > 420 ? 4.4 : 3.6)), W = Math.round(w / g), H = Math.ceil(h / g), O = ORDERS[order], ab = Math.round(H * 0.035), cap = ab + Math.round(Math.min(W * 0.62, H * 0.3)), neck = cap + 15, base = H - 12; x.fillStyle = INK;
  for (let j = Math.floor(H * (1 - k)); j < H; j++) for (let i = 0; i < W; i++) {
    const q = (i + 0.5) / W - 0.5; let half, light = 1;
    if (j < ab) { half = 0.3; if (Math.abs(q) > half) continue; light = j === 0 || j === ab - 1 || Math.abs(q) > half - 0.012 ? 0 : 0.82 - (q + half) * 0.5; }
    else if (j < cap) { const v = (j - ab) / (cap - ab); if (O.top && v < O.top(q)) continue; half = O.half(v); const r = q / half; if (Math.abs(r) > 1) continue; const a = Math.asin(r) / Math.PI * 2; light = Math.abs(q) > half - 1.2 / W || (O.top ? v < O.top(q) + 0.025 : v < 0.02) ? 0 : round(r) * O.carve(a, v) + 0.12 * O.carve(a, v); }
    else if (j < neck) { half = 0.375; const r = q / half; if (Math.abs(r) > 1) continue; light = (j - cap) % 3 === 0 || Math.abs(q) > half - 1.2 / W ? 0 : round(r) + 0.15; }
    else if (j < base) { const v = (j - neck) / (base - neck); half = 0.372 + 0.022 * Math.sin(Math.PI * clamp(v * 1.05)) + 0.012 * v; const r = q / half; if (Math.abs(r) > 1) continue; const a = Math.asin(r) / Math.PI * 2, f = ((a * 4 + 0.5) % 1 + 1) % 1 * 2 - 1; light = Math.abs(f) > 0.93 || Math.abs(q) > half - 1.2 / W ? 0 : round(r) * (0.55 + 0.45 * Math.sqrt(1 - f * f)) + 0.16;
      if (v > 0.84) { const s = (v - 0.84) / 0.16; if (Math.abs(f) < s * 0.9 && Math.abs(f) > s * 0.9 - 0.2) light = 0; } }
    else { half = 0.47; const r = q / half; if (Math.abs(r) > 1) continue; light = j === base || Math.abs(q) > half - 1.2 / W ? 0 : round(r) + 0.05; }
    stitch(x, g, i, j, light);
  }
}
// The lintel: a cavetto cornice of upright leaves, a rolled torus, and the sun carried on wings.
function drawBeam(c, k) {
  const { x, w, h } = fit(c), g = h / 32, W = Math.ceil(w / g), H = 32, mid = W / 2, shown = W / 2 * k; if (!k) return; x.fillStyle = INK;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const d = i + 0.5 - mid; if (Math.abs(d) > shown) continue; const inset = j < 3 ? 0 : j < 14 ? Math.round(Math.sqrt((j - 3) / 11) * 5) : 5; if (i < inset || i >= W - inset) continue;
    let light = 1; const wing = Math.abs(d), sun = Math.hypot(d, j - 23.5);
    if (j < 3) light = 0; else if (j < 14) light = Math.floor((i + 400) / 3) % 2 ? 0.95 - (j - 3) * 0.03 : (j < 5 ? 0.9 : 0.12); else if (j < 18) light = (i + j) % 6 < 3 ? 0 : 0.8;
    else { light = j === 18 || j === H - 1 ? 0 : 0.96; if (sun < 5.6) light = 0; else if (sun < 6.8) light = 1; else if (wing < 46 && j > 19 + wing * 0.03 && j < 28.5 - wing * 0.17) light = Math.floor(wing - (j - 19) * 0.5) % 4 === 0 || j < 20.4 + wing * 0.03 || Math.abs(j - 23) < 0.6 ? 1 : 0; }
    stitch(x, g, i, j, light);
  }
}
const temple = $('#temple'), beam = $('.beam'), pillars = $$('.pillar canvas'); let raised = 0, builtAt = -1;

/* ---------- cartridge labels ---------- */
const art = {
  // One income leaving as five.
  lightning(c, t) {
    const { x, w, h } = fit(c), S = [[9, '#0C6038'], [6, '#1F5FD6'], [4, '#49A878'], [7, '#7FB6F2'], [3, '#9CCB5B']], N = 29, gap = h * 0.075, p = (h * 0.84 - gap * 4) / N; let i = 0, yy = h * 0.08;
    S.forEach(([n, col], s) => { x.strokeStyle = col; x.lineWidth = p * 0.56; const a = 0.1 + s * 0.05, b = 0.62 + s * 0.06;
      for (let j = 0; j < n; j++, i++) { const y1 = yy + (j + 0.5) * p, y0 = h / 2 + (i - N / 2) * p * 0.5; x.beginPath();
        for (let q = -0.02; q <= 1.03; q += 0.025) { const e = clamp((q - a) / (b - a)), k = e * e * e * (e * (e * 6 - 15) + 10); x.lineTo(q * w, mix(y0, y1, k) + Math.sin(q * 6 + s + t * 0.9) * h * 0.012 * k); } x.stroke(); }
      yy += n * p + gap; });
  },
  // Align's own idea: uneven columns, then the walls go and the dots find one level.
  align(c, t) {
    const { x, w, h } = fit(c), cols = 24, g = w * 0.84 / cols, x0 = w * 0.08, base = h * 0.92, k = ease(clamp(Math.sin(t * 0.7) * 1.4 + 0.5));
    const set = [[6, 9, '#F23A22'], [12, 6, '#2B35D8'], [6, 12, '#F2A20C']], level = (6 * 9 + 12 * 6 + 6 * 12) / 24; let i = 0;
    for (const [n, tall, col] of set) for (let m = 0; m < n; m++, i++) { x.fillStyle = col; const H = mix(tall, level, k) + Math.sin(t * 2 + i * 0.5) * 0.35 * k * (1 - k) * 4;
      for (let r = 0; r < Math.ceil(H); r++) { x.beginPath(); x.arc(x0 + (i + 0.5) * g, base - (r + 0.5) * g, g * 0.4 * clamp(H - r), 0, 7); x.fill(); } }
  },
  // An unfinished cloth. The visitor's pointer weaves it.
  turn(c, t, st) {
    const { x, w, h } = fit(c), n = 26, g = w / n, m = Math.ceil(h / g);
    if (!st.cells) { st.cells = new Map(); st.at = (px, py) => { const cx = Math.floor(px / w * n), cy = Math.floor(py / h * m); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) for (const s of [1, -1]) st.cells.set((s > 0 ? cx + dx : n - 1 - cx - dx) + ',' + (cy + dy), performance.now()); }; }
    const now = performance.now();
    if (!st.touched) { const a = t * 0.9; st.at(w * (0.5 + 0.38 * Math.cos(a * 1.3)), h * (0.5 + 0.4 * Math.sin(a * 1.9))); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const age = st.cells.has(i + ',' + j) ? (now - st.cells.get(i + ',' + j)) / 9000 : 2; if (age > 1 && age < 2) st.cells.delete(i + ',' + j);
      const on = age < 1, z = on ? g * (1 - 0.1) * (1 - Math.pow(age, 6)) : g * 0.22; x.fillStyle = on ? BONE : '#6A645A'; x.fillRect((i + 0.5) * g - z / 2, (j + 0.5) * g - z / 2, z, z); }
  }
};
const labels = $$('[data-art]').map((c) => ({ c, fn: art[c.dataset.art], st: {}, on: false }));
const labelIO = new IntersectionObserver((es) => { es.forEach((e) => { labels.find((l) => l.c === e.target).on = e.isIntersecting; }); kick(); });
labels.forEach((l) => labelIO.observe(l.c));
for (const l of labels) if (l.c.dataset.art === 'turn') l.c.addEventListener('pointermove', (e) => { if (!l.st.at) return; const r = l.c.getBoundingClientRect(); l.st.touched = true; l.st.at(e.clientX - r.left, e.clientY - r.top); });
if (matchMedia('(hover: hover)').matches && !calm.matches) for (const k of $$('.cart')) {
  k.addEventListener('pointermove', (e) => { const r = k.getBoundingClientRect(); k.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 9 + 'deg'); k.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 7 + 'deg'); });
  k.addEventListener('pointerleave', () => { k.style.removeProperty('--rx'); k.style.removeProperty('--ry'); });
}

/* ---------- the cloth and its story ---------- */
const canvas = $('#cloth'), panel = $('#panel'), story = $('#story'), closing = $('#closing'), steps = $$('.step'), ticks = $$('.ticks i'), card = $('#card'), band = $('#band');
let cloth = null, raf = 0, t0 = performance.now(), active = -1, lit = -2, bandAt = null, closeAt = 0, last = 0, slow = 0, frames = 0;
const ptr = { x: 0, y: 0, k: 0, on: 0 };

function camera(i, vw, vh) {
  const wide = vw > 860;
  if (i === 0) return { cell: Math.max(vw, vh) / (wide ? 24 : 16), pivot: [vw * (wide ? 0.62 : 0.5), vh * (wide ? 0.5 : 0.34)], center: [33, 45], angle: -0.17, wave: 0.9 };
  return { cell: (wide ? Math.min(vw * 0.54, vh * 0.94) : Math.min(vw * 0.98, vh * 0.54)) / 128, pivot: wide ? [vw * 0.7, vh * 0.5] : [vw * 0.5, vh * 0.31], center: [64, 64], angle: 0, wave: 0.85 };
}
const blend = (a, b, t) => ({ cell: Math.exp(mix(Math.log(a.cell), Math.log(b.cell), t)), pivot: mixA(a.pivot, b.pivot, t), center: mixA(a.center, b.center, t), angle: mix(a.angle, b.angle, t), wave: mix(a.wave, b.wave, t) });

function setStep(i) { if (i === active) return; active = i; steps.forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', String(k !== i)); }); ticks.forEach((s, k) => s.classList.toggle('on', k <= i)); }

function frame(now) {
  const still = calm.matches, vw = innerWidth, vh = canvas.clientHeight || innerHeight, time = still ? 4 : (now - t0) / 1000; let busy = false;
  const p = panel.getBoundingClientRect(), s = story.getBoundingClientRect(), z = closing.getBoundingClientRect();
  if (cloth) {
    ptr.k = mix(ptr.k, still ? 0 : ptr.on, 0.09);
    const base = { time, pointer: [ptr.x, ptr.y, ptr.k] }; let scene = null;
    if (s.bottom > 0) {
      const span = s.height - vh, raw = clamp(-s.top / span) * (steps.length - 1), i = Math.min(steps.length - 2, Math.floor(raw)), f = raw - i, t = still ? (f > 0.5 ? 1 : 0) : ease(clamp((f - 0.24) / 0.52));
      const open = still ? (s.top < vh * 0.5 ? 1 : 0) : ease(clamp(1 - s.top / vh));
      if (open < 1 || raw === 0) {
        const sz = p.width / 128 * 1.02, home = { cell: sz, pivot: [p.left + p.width / 2, p.top + p.height / 2], center: [64, 64.5], angle: 0, wave: 0.6 };
        const from = [p.left, p.top, p.width, p.height], born = still ? 1 : clamp((now - t0 - 250) / 3200);
        scene = { ...base, ...blend(home, camera(0, vw, vh), open), rect: mixA(from, [0, 0, vw, vh], open), from: born < 1 ? -1 : 0, to: 0, prog: born };
        const col = born < 1 ? Math.floor(born * 22) : Math.floor(time * 2.2) % 22; if (col !== lit && p.bottom > 0) { lit = col; drawCard(card, still ? -1 : col); }
      } else scene = { ...base, ...blend(camera(i, vw, vh), camera(i + 1, vw, vh), t), rect: [0, 0, vw, vh], from: i, to: i + 1, prog: t };
      if (s.top < vh * 0.6) setStep(Math.round(raw)); else setStep(0);
      story.classList.toggle('open', s.top < vh * 0.35);
    } else if (z.top < vh && z.bottom > 0) {
      if (!closeAt) closeAt = now; const k = still ? 1 : ease(clamp((now - closeAt - 200) / 3600)), wide = vw > 860;
      scene = { ...base, cell: Math.min(vw * 0.92, vh * 1.05) / 128, pivot: [vw / 2, z.top + z.height * (wide ? 0.5 : 0.44)], center: [64, 62], angle: 0, wave: 1.25, rect: [0, z.top, vw, z.height], from: -1, to: 6, prog: k };
    }
    if (z.top > vh) closeAt = 0;
    if (scene) { cloth.draw(scene); busy = true; canvas.hidden = false; } else if (!canvas.hidden) { cloth.clear(); canvas.hidden = true; }
    if (busy && last) { const dt = now - last; frames++; slow = mix(slow, Math.min(dt, 100), 0.06); if (frames > 45 && slow > 26 && cloth.quality > 0.7) { cloth.quality = Math.max(0.7, cloth.quality * 0.78); frames = 0; slow = 16; } }
  }
  const b = band.getBoundingClientRect(); if (b.top < vh && b.bottom > 0) { const sh = still ? 0 : (vh - b.top) / 14; if (bandAt !== sh) { bandAt = sh; drawBand(band, sh); } }
  const te = temple.getBoundingClientRect();
  if (te.top < vh * 0.82 && te.bottom > 0) {
    if (!raised) raised = now; const el = still ? 9 : (now - raised) / 1000, key = Math.min(el, 3.4) + ':' + vw;
    if (key !== builtAt) { builtAt = key; pillars.forEach((c, i) => drawPillar(c, c.dataset.order, ease(clamp((el - i * 0.35) / 1.5)))); drawBeam(beam, ease(clamp((el - 2) / 1.2))); }
    pillars.forEach((c, i) => c.parentNode.classList.toggle('up', el > 1 + i * 0.35)); if (el < 3.4) busy = true;
  }
  for (const l of labels) if (l.on) { l.fn(l.c, still ? 1.2 : time, l.st); busy = true; }
  last = now; raf = busy && !still ? requestAnimationFrame(frame) : 0;
}
function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { bandAt = null; lit = -2; builtAt = -1; kick(); }); calm.addEventListener('change', kick);
addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = e.pointerType === 'touch' ? 0 : 1; }, { passive: true });
document.addEventListener('pointerleave', () => { ptr.on = 0; });
addEventListener('pointerdown', (e) => { if (cloth && !calm.matches && !e.target.closest('a,button')) cloth.ripple(e.clientX, e.clientY, (performance.now() - t0) / 1000, 0.75); }, { passive: true });

const atlas = new Image(); atlas.src = new URL('../img/weave.png', import.meta.url);
atlas.decode().then(() => { cloth = new Cloth(canvas, atlas); document.documentElement.classList.add('woven'); t0 = performance.now(); setStep(0); kick(); })
  .catch((e) => { console.warn('The cloth could not be drawn, showing the still page.', e); document.documentElement.classList.remove('js'); });
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cloth = null; document.documentElement.classList.remove('js', 'woven'); });
drawCard(card, -1); drawBand(band, 0); pillars.forEach((c) => drawPillar(c, c.dataset.order, calm.matches ? 1 : 0)); drawBeam(beam, calm.matches ? 1 : 0); kick();
if (document.fonts) document.fonts.ready.then(kick);
