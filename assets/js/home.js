import { startCloth } from './cloth.js';
import { opening, money, bands, outline, name } from './woven.js';
import { light, FORMS, HABITS } from './light.js';
import { ME, TRY, fold, woven } from './people.js';
import { COLOURS, swatches } from './colours.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, REPO = 'LightningEg/esfweb', root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), px = (v) => v.toFixed(1) + 'px';
let cloth = null;

/* ---------- the cloth ---------- */
const picture = async (src) => { const i = new Image(); i.src = new URL(src, import.meta.url); await i.decode(); return i; };
async function weaveAll() {
  const people = await (await fetch(new URL('../../data/weavers.json', import.meta.url))).json(), [emblem] = await Promise.all([picture('../img/esf-emblem-white.svg'), Promise.race([document.fonts.load('700 60px Handjet'), new Promise((r) => setTimeout(r, 1500))])]);
  cloth = startCloth({ canvas: $('#cloth'), calm }); hero(people, emblem); lightning(); align(); mine(); $$('#open li').forEach(waiting); cloth.start(); window.esf = cloth;
}
// The opening: the scarab, then the people, then every problem they solved, one after another. The rest stays black.
function hero(people, emblem) {
  const top = $('.hero'), say = $('.say'), tag = $('#tag'), slug = ME.get(), names = woven(people).sort((a, b) => (b.slug === slug) - (a.slug === slug)), problems = people.flatMap((p) => p.made.filter((m) => m.problem).map((m) => ({ text: m.problem, tool: m.tool, by: p.name, slug: p.slug, colour: p.colour, linkedin: p.linkedin })));
  let slot = { x: 20, y: 400 }, plan = null, solved = calm ? 99 : 0, called = calm, from = null, C = 8, turn = 0;
  const paint = (w, h, c) => { C = c; const low = Math.floor((say.getBoundingClientRect().top - top.getBoundingClientRect().top) / c) - 1; if (!plan || plan.w !== w || plan.low !== low) { const phone = top.offsetWidth < 800, side = $('.r'); slot = { x: phone ? 20 : side.offsetLeft, y: say.offsetTop - 12 }; plan = { ...opening({ w, h, low, phone, keep: phone ? null : { x: Math.floor(slot.x / c) - 1, y: low - 10, w: Math.ceil(290 / c), h: 11 }, emblem, people: names, problems }), w, low }; } return plan.at(solved, called); };
  const patch = cloth.weave(top, paint, { order: (x, y) => { const o = from || (plan && plan.scarab) || { x: 0, y: 0 }; return Math.hypot(x - o.x, y - o.y) * (from ? 0.028 : 0.018); }, shown: () => { if (!calm) setTimeout(people_, 1500); } });
  const show = (i) => { const p = plan.pieces[i], m = problems[i]; if (!p) return; tag.replaceChildren(m.text, el('a', { textContent: 'Solved by ' + m.by, href: `weavers/${m.slug}/` }), ...(m.linkedin ? [el('a', { className: 'in', textContent: 'LinkedIn', href: m.linkedin })] : [])); tag.classList.add('v'); tag.style.transform = `translate(${slot.x}px,${slot.y - tag.offsetHeight}px)`; };
  const people_ = () => { called = true; from = plan.names[0] ? { x: plan.names[0].x, y: plan.names[0].y } : null; patch.again(); setTimeout(next, 1700); };
  const next = () => { // one more problem solved
    const far = scrollY > innerHeight * 0.7; if (far || document.hidden) return setTimeout(next, 900); const n = plan.pieces.length;
    if (solved < n) { solved++; from = plan.pieces[solved - 1]; patch.again(); cloth.ring(from.x * C, from.y * C, 1.1); show(solved - 1); } else { show(turn++ % n); }
    setTimeout(() => tag.classList.remove('v'), 2700); setTimeout(next, solved < n ? 3000 : 5200);
  };
}
function lightning() {
  const pic = $('.pic.money'); const tags = bands(100, 100).map((b, i) => el('span', { className: i ? '' : 'mine' }, b.label, el('b', { textContent: b.v.toLocaleString('en-US') }))); pic.replaceChildren(...tags);
  cloth.weave(pic, money, { order: (x, y) => y * 0.028 + x * 0.003, place: ({ w, h }, C) => bands(w, h).forEach((b, i) => { tags[i].style.left = px(b.x * C); tags[i].style.top = px((b.end + 2.6) * C); }) });
}
// Align: a habit turns into what it gives you, then into what you stand for. All three turn into you.
function align() {
  const pic = $('.pic.days'), word = $('.word', pic), glow = light(calm), done = new Set(calm ? HABITS.map((h) => h.name) : []); let touched = false, queue = [], timer = 0, last = 0, live = false;
  const say = (form) => { word.replaceChildren(form, el('small', { textContent: FORMS[form].say })); word.classList.add('v'); };
  const show = (form) => { glow.become(form); word.classList.remove('v'); if (calm) { say(form); if (live) patch.set(); } else setTimeout(() => say(form), 700); };
  const go = () => { clearTimeout(timer); const form = queue.shift(); if (form) { show(form); timer = setTimeout(go, FORMS[form].stay * 1000); } else if (!touched && !calm) { if (done.size === HABITS.length) { done.clear(); press(); } play(HABITS.findIndex((h) => !done.has(h.name))); } };
  const keys = HABITS.map((h, i) => { const b = el('button', { type: 'button', textContent: h.name, onclick: () => { touched = true; play(i); } }); b.style.setProperty('--hue', h.hue); return b; }), press = () => keys.forEach((b, i) => b.setAttribute('aria-pressed', String(done.has(HABITS[i].name))));
  const play = (i) => { const h = HABITS[i]; done.add(h.name); press(); queue = [h.gives, h.feeds, ...(done.size === HABITS.length ? ['You'] : [])]; go(); };
  $('.habits', pic).replaceChildren(...keys); press(); if (calm) show('You');
  const patch = cloth.weave($('.weft', pic), glow.paint, { shown: () => { live = true; if (calm) return; requestAnimationFrame(tick); if (!touched) play(0); } });
  const tick = (ms) => { requestAnimationFrame(tick); const y = patch.at.y * cloth.tile; if (document.hidden || y > scrollY + innerHeight || y + patch.at.h * cloth.tile < scrollY) { last = 0; return; } if (last && ms - last < 30) return; glow.move(last ? Math.min(0.1, (ms - last) / 1000) : 0.03); last = ms; patch.set(); };
}
// Someone tries their name on, in any colour.
function mine() {
  const box = $('.pic.mine'), input = $('#me'); let who = TRY.get(), colour = COLOURS[who.colour] ? who.colour : 'faience'; if (who.name) input.value = who.name; $('#pick').innerHTML = swatches('Your colour', colour);
  const patch = cloth.weave(box, (w, h) => { const t = input.value.trim(); return t ? name({ name: t, colour }, w, h) : outline(w, h); }, { order: (x, y, w, h) => Math.hypot(x, (y - h / 2) * 1.4) * 0.011 });
  const look = () => { TRY.set({ name: input.value.trim(), colour }); patch.again(); }; input.addEventListener('input', look);
  $$('#pick [data-colour]').forEach((b) => b.addEventListener('click', () => { colour = b.dataset.colour; $$('#pick [data-colour]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); if (!input.value.trim()) input.focus(); look(); }));
}
const waiting = (li) => { if (cloth) cloth.weave(li, outline, { order: (x, y) => (x + y) * 0.008 }); };
const plain = (e) => { console.warn('The cloth could not be drawn, showing the still page.', e); root.classList.remove('js'); document.body.classList.add('still-page'); $('.cloth').hidden = true; };

/* ---------- the library ---------- */
// Problems people sent in. One appears here once we give its issue the "help wanted" label.
async function openProblems() {
  try { const k = 'esf-open', old = JSON.parse(localStorage.getItem(k) || 'null'); if (old && Date.now() - old.at < 6e5) return old.items;
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=open&labels=help%20wanted&per_page=20`); if (!r.ok) return old ? old.items : [];
    const items = (await r.json()).filter((i) => !i.pull_request).map((i) => ({ text: String(i.title).slice(0, 70), url: `https://github.com/${REPO}/issues/${Number(i.number)}` })); localStorage.setItem(k, JSON.stringify({ at: Date.now(), items })); return items;
  } catch { return []; }
}
const list = $('#open'), q = $('#q'), count = $('#n'), rows = $$('.solved li').map((li) => ({ li, text: fold(li.textContent) }));
const add = (text, link) => { const li = el('li', {}, el('p', { textContent: text }), link); list.prepend(li); if (cloth) waiting(li); return li; };
list.append(el('li', {}, el('p', { textContent: 'Yours?' }), el('button', { type: 'button', className: 'link', textContent: 'Tell us the problem', onclick: () => q.focus() })));
const find = () => {
  const words = fold(q.value).split(' ').filter((w) => w.length > 1); let n = 0; for (const r of rows) { const on = words.every((w) => r.text.includes(w)); r.li.hidden = !on; if (words.length && on) n++; }
  $('.library').classList.toggle('searching', !!words.length); if (words.length) { const hits = rows.filter((r) => !r.li.hidden); if (hits.length === 1) $('details', hits[0].li).open = true; }
  $$('.shelf').forEach((s) => s.classList.toggle('none', !!words.length && !$$('.solved li', s).some((li) => !li.hidden))); count.replaceChildren(...(!words.length ? [] : n ? [n === 1 ? 'One answer.' : n + ' answers.'] : ['Nobody has solved that yet. ', el('button', { className: 'link', textContent: 'Add it to the cloth' })])); return words.length ? n : -1;
};
q.addEventListener('input', find);
$('#f').addEventListener('submit', (e) => {
  e.preventDefault(); const text = q.value.trim(), n = find(); if (n < 0) return q.focus(); q.blur(); const go = (to) => to.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  if (n) { const r = rows.find((v) => !v.li.hidden).li; $('details', r).open = true; return go(r); }
  $('#gh').href = `https://github.com/${REPO}/issues/new?template=problem.yml&title=${encodeURIComponent(text)}`; $('#send').hidden = false; q.value = ''; find(); go(add(text, el('b', { textContent: 'Yours. Who’s got this one?' })));
});
weaveAll().catch(plain); $('#cloth').addEventListener('webglcontextlost', (e) => { e.preventDefault(); plain(e); });
openProblems().then((items) => items.forEach((i) => add(i.text, el('a', { textContent: 'Take this one', href: i.url }))));

/* ---------- 2D helpers ---------- */
function fit(c) {
  const w = c.offsetWidth, h = c.offsetHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h };
}
const DARK = '#12110F', LIGHT = '#F2E9D8';

/* ---------- the pillars: three real Egyptian orders, stitched ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const stitch = (x, g, i, j, light) => { x.fillStyle = light * 0.86 < (BAYER[(j & 3) * 4 + (i & 3)] + 0.5) / 16 ? DARK : LIGHT; x.fillRect(i * g, j * g, g - 0.6, g - 0.6); };
const round = (q) => clamp(Math.cos(Math.asin(clamp(q, -1, 1)) + 0.55) * 1.05); // light from the left
// Each order gives, for a height v in the capital (0 top, 1 neck), its half width and its carving.
const ORDERS = {
  papyrus: { half: (v) => 0.385 + 0.112 * Math.pow(1 - v, 2.6), carve: (a, v) => { const r = Math.abs(((a * 5.2) % 1 + 1) % 1 - 0.5) * 2; return r < 0.16 ? 0 : (v > 0.45 && r < 1.7 * (v - 0.42) ? 0.45 : 1); } },
  lotus: { half: (v) => 0.30 + 0.155 * Math.sin(Math.PI * clamp(0.2 + v * 0.72)), carve: (a, v) => { const r = Math.abs(((a * 3.4 + 0.5) % 1 + 1) % 1 - 0.5) * 2; return r < 0.14 ? 0 : v > 0.5 && r < (v - 0.5) * 1.5 ? 0.35 : 1; } },
  palm: { half: (v) => 0.36 + 0.125 * Math.pow(1 - v, 1.5), top: (q) => 0.13 * Math.pow(Math.abs(((q * 4.5 + 0.5) % 1 + 1) % 1 - 0.5) * 2, 2), carve: (a, v) => { const f = ((a * 3 + 0.5) % 1 + 1) % 1 - 0.5; return Math.abs(f) < 0.05 || Math.abs(Math.abs(f) - 0.5) < 0.05 ? 0 : ((v * 15 - Math.abs(f) * 7) % 1 + 1) % 1 < 0.3 ? 0.15 : 1; } }
};
function drawPillar(c, order, k) {
  const { x, w, h } = fit(c), g = w / Math.round(w / (w > 420 ? 4.4 : 3.6)), W = Math.round(w / g), H = Math.ceil(h / g), O = ORDERS[order], ab = Math.round(H * 0.035), cap = ab + Math.round(Math.min(W * 0.62, H * 0.3)), neck = cap + 15, base = H - 12;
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
  const { x, w, h } = fit(c), g = h / 32, W = Math.ceil(w / g), H = 32, mid = W / 2, shown = W / 2 * k; if (!k) return;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const d = i + 0.5 - mid; if (Math.abs(d) > shown) continue; const inset = j < 3 ? 0 : j < 14 ? Math.round(Math.sqrt((j - 3) / 11) * 5) : 5; if (i < inset || i >= W - inset) continue;
    let light = 1; const wing = Math.abs(d), sun = Math.hypot(d, j - 23.5);
    if (j < 3) light = 0; else if (j < 14) light = Math.floor((i + 400) / 3) % 2 ? 0.95 - (j - 3) * 0.03 : (j < 5 ? 0.9 : 0.12); else if (j < 18) light = (i + j) % 6 < 3 ? 0 : 0.8;
    else { light = j === 18 || j === H - 1 ? 0 : 0.96; if (sun < 5.6) light = 0; else if (sun < 6.8) light = 1; else if (wing < 46 && j > 19 + wing * 0.03 && j < 28.5 - wing * 0.17) light = Math.floor(wing - (j - 19) * 0.5) % 4 === 0 || j < 20.4 + wing * 0.03 || Math.abs(j - 23) < 0.6 ? 1 : 0; }
    stitch(x, g, i, j, light);
  }
}
const temple = $('#temple'), beam = $('.beam'), pillars = $$('.pillar canvas'); let raised = 0, builtAt = '', raf = 0;
function frame(now) {
  raf = 0; const te = temple.getBoundingClientRect(); if (te.top > innerHeight * 0.9 || te.bottom < 0) return; if (!raised) raised = now;
  const el_ = calm ? 9 : (now - raised) / 1000, at = Math.min(el_, 2.6) + ':' + innerWidth; if (at !== builtAt) { builtAt = at; pillars.forEach((c, i) => drawPillar(c, c.dataset.order, ease(clamp((el_ - i * 0.25) / 1.2)))); drawBeam(beam, ease(clamp((el_ - 1.5) / 1)));  } if (el_ < 2.6) kick();
}
function kick() { if (!raf) raf = requestAnimationFrame(frame); }
addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { builtAt = ''; kick(); }); kick();
