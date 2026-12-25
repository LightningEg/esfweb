import { startGrid } from './grid.js';
import { weave } from './weave.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, REPO = 'LightningEg/esfweb';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t);

/* ---------- the grid ---------- */
const root = document.documentElement, tag = $('#tag'), say = $('.say'), lib = $('#library'), picture = async (src) => { const i = new Image(); i.src = new URL(src, import.meta.url); await i.decode(); return i; };
function label(item, at) {
  const name = item.open ? Object.assign(document.createElement('b'), { textContent: item.mine ? 'Yours. Who’s got this one?' : 'Open. Who’s got this one?' }) : Object.assign(document.createElement('a'), { textContent: 'Solved by ' + item.by, href: `weavers/${item.slug}/` });
  if (item.open && item.url) { const a = Object.assign(document.createElement('a'), { textContent: 'Open. Take this one', href: item.url }); tag.replaceChildren(item.text, a); } else tag.replaceChildren(item.text, name);
  const w = tag.offsetWidth, h = tag.offsetHeight, phone = innerWidth < 800, x = clamp(phone ? at.x - w / 2 : at.x < innerWidth / 2 ? at.x - at.half - w : at.x + at.half, 12, innerWidth - w - 12), y = phone ? say.getBoundingClientRect().top - h - 8 : clamp(at.y - h / 2, 64, innerHeight - h - 12); tag.style.transform = `translate(${x}px,${y}px)`; tag.classList.add('v');
}
// Problems people sent in. One appears here once we give its issue the "help wanted" label.
async function openProblems() {
  try { const k = 'esf-open', old = JSON.parse(localStorage.getItem(k) || 'null'); if (old && Date.now() - old.at < 6e5) return old.items;
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=open&labels=help%20wanted&per_page=20`); if (!r.ok) return old ? old.items : [];
    const items = (await r.json()).filter((i) => !i.pull_request).map((i) => ({ text: String(i.title).slice(0, 70), url: `https://github.com/${REPO}/issues/${Number(i.number)}` })); localStorage.setItem(k, JSON.stringify({ at: Date.now(), items })); return items;
  } catch { return []; }
}
let grid = null;
async function begin() {
  const people = await (await fetch(new URL('../../data/weavers.json', import.meta.url))).json(), made = people.map((p) => p.made.filter((m) => m.problem).map((m) => ({ text: m.problem, tool: m.tool, by: p.name, slug: p.slug })));
  // The founder's first four fill in quietly, then everyone gets their moment in turn.
  const [first, ...rest] = made, pieces = [...first.slice(0, 4), ...rest.flat(), ...first.slice(4)], [emblem, mark] = await Promise.all([picture('../img/esf-emblem-white.svg'), picture('../img/lightning-mark.svg')]); await Promise.race([document.fonts.load('700 60px Handjet'), new Promise((r) => setTimeout(r, 1500))]);
  grid = await startGrid({ canvas: $('#grid'), emblem, mark, header: $('.hero'), say, library: lib, slots: $$('.slot'), pieces, calm, onSay: label, onHush: () => tag.classList.remove('v'), onShelf: (on) => lib.classList.toggle('on', on) });
  window.esf = grid; openProblems().then((items) => items.length && grid.open(items));
}
const plain = (e) => { console.warn('The grid could not be drawn, showing the still page.', e); root.classList.remove('js'); document.body.classList.add('still-page'); $('#grid').hidden = true; };
begin().catch(plain); $('#grid').addEventListener('webglcontextlost', (e) => { e.preventDefault(); plain(e); });
$('#f').addEventListener('submit', (e) => {
  e.preventDefault(); const text = $('#q').value.trim(); if (!text) return $('#q').focus(); $('#q').blur();
  $('#nt').textContent = text; $('#np').textContent = 'This piece is still missing. Someone here can build it, and it might be you.'; $('#gh').href = `https://github.com/${REPO}/issues/new?template=problem.yml&title=${encodeURIComponent(text)}`; $('#ask').hidden = true; $('#send').hidden = false; $('#send').focus({ preventScroll: true }); if (grid) grid.add({ text });
});
$('#again').addEventListener('click', () => { $('#send').hidden = true; $('#ask').hidden = false; $('#q').value = ''; $('#q').focus(); });

/* ---------- 2D helpers ---------- */
function fit(c) {
  const w = c.offsetWidth, h = c.offsetHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h };
}
const INK = '#0A0A0A', BONE = '#F2E9D8';


/* ---------- your name, on the loom ---------- */
const loom = $('#loom'), me = $('#me'); let from = weave('Your name'), to = from, since = -1e9, loomOn = false, drawn = '';
function drawLoom(now) {
  const { x, w, h } = fit(loom), g = clamp(w / 46, 9, 15), W = Math.ceil(w / g), H = Math.ceil(h / g), k = calm ? 1 : clamp((now - since) / 1100), done = k * (H + 6), ox = Math.floor(W / 2), oy = Math.floor(H / 2);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const lead = done - (H - j) - (j % 2 ? i : W - i) / W * 2, f = clamp(lead), on = f > 0.5 ? to(i - ox, j - oy) : from(i - ox, j - oy), s = Math.max(0.08, Math.abs(1 - 2 * f)), z = g - 1; const y = j * g + z * (1 - s) / 2; x.fillStyle = on ? BONE : '#2A2620'; x.fillRect(i * g, y, z, z * s); x.fillStyle = on ? '#FFFFFF88' : '#FFFFFF14'; x.fillRect(i * g, y, z, 1); x.fillStyle = on ? '#0A0A0A33' : '#0A0A0A88'; x.fillRect(i * g, y + z * s - 1.5, z, 1.5); }
  return k < 1;
}
me.addEventListener('input', () => { const n = me.value.trim(); from = to; to = weave(n || 'Your name'); since = performance.now(); drawn = ''; $('#mine').textContent = n || 'Your name'; $('#join').href = `https://github.com/${REPO}/issues/new?template=weaver.yml` + (n ? '&name=' + encodeURIComponent(n) : ''); kick(); });
new IntersectionObserver(([e]) => { if (e.isIntersecting && !loomOn) { loomOn = true; from = () => 0; since = performance.now(); drawn = ''; kick(); } }, { threshold: 0.25 }).observe(loom);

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
const temple = $('#temple'), beam = $('.beam'), pillars = $$('.pillar canvas'), strip = $('#band'); let raised = 0, builtAt = '', stripAt = null, raf = 0;
function frame(now) {
  raf = 0; const vh = innerHeight, near = (e) => { const r = e.getBoundingClientRect(); return r.top < vh && r.bottom > 0 ? r : null; }; let busy = false;
  if (loomOn && near(loom)) { const key = loom.offsetWidth + ':' + loom.offsetHeight; if (key !== drawn) { if (drawLoom(now)) busy = true; else drawn = key; } }
  const b = near(strip); if (b) { const at = calm ? 0 : (vh - b.top) / 14; if (stripAt !== at) { stripAt = at; drawBand(strip, at); } }
  const te = temple.getBoundingClientRect();
  if (te.top < vh * 0.82 && te.bottom > 0) {
    if (!raised) raised = now; const el = calm ? 9 : (now - raised) / 1000, key = Math.min(el, 3.4) + ':' + innerWidth;
    if (key !== builtAt) { builtAt = key; pillars.forEach((c, i) => drawPillar(c, c.dataset.order, ease(clamp((el - i * 0.35) / 1.5)))); drawBeam(beam, ease(clamp((el - 2) / 1.2))); }
    pillars.forEach((c, i) => c.parentNode.classList.toggle('up', el > 1 + i * 0.35)); if (el < 3.4) busy = true;
  }
  if (busy) kick();
}
function kick() { if (!raf) raf = requestAnimationFrame(frame); }
addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { stripAt = null; builtAt = drawn = ''; kick(); });
drawBand(strip, 0); pillars.forEach((c) => drawPillar(c, c.dataset.order, calm ? 1 : 0)); drawBeam(beam, calm ? 1 : 0); kick();
