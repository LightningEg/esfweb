// The homepage: five scenes painted on one wall. Scrolling picks the scene, and the wall paints the way there by itself, so nobody is ever left halfway.
import { wall } from './wall.js';
import { sheet, type, clamp } from './paint.js';
import { light, FORMS, HABITS } from './light.js';
import { pauses } from './stage.js';
import { TRY, fold } from './people.js';
import { COLOURS, swatches } from './colours.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, REPO = 'LightningEg/esfweb', root = document.documentElement, scenes = $$('.scene');
const { pass, wait } = pauses();

/* ---------- where we are ---------- */
const canvas = $('#wall'), paper = sheet(canvas), glow = light(calm), me = { name: 'Your name', colour: 'faience', open: 1, long: 0, lift: null };
const s = { t: [0, 0, 0, 0, 0], beat: 0, bt: 0, glow, me, rooms: [] };
let pos = 0, aim = 0, beatAim = 0, dirty = true, last = 0, held = false;
const TAKES = [2.5, 1.6, 1.5, 1.8], BEAT = 1.35, HOLD = [5.4, 4.2];
const fits = () => innerHeight >= 520 && 'popover' in root;
// Each scene leaves a room empty for its picture. Measure it once, and again when the page changes size.
function measure() { root.classList.toggle('staged', fits()); s.rooms = scenes.map((e) => { const r = $('.room', e); return r ? { x: r.offsetLeft, y: r.offsetTop, w: r.offsetWidth, h: r.offsetHeight } : null; }); dirty = true; }
const where = () => { const y = scrollY + innerHeight * 0.5; let i = 0; scenes.forEach((e, j) => { if (e.offsetTop <= y) i = j; }); return i; };
function tell() {
  const on = Math.abs(pos - aim) < 0.24 ? aim : -1; scenes.forEach((e, i) => e.classList.toggle('on', i === on)); const near = Math.round(pos), ink = pos > 2.12 && pos < 3.3, beat = Math.round(s.beat); document.body.classList.toggle('ink', ink);
  $('meta[name=theme-color]').content = ink ? '#FBF0DA' : near === 2 ? ['#0F7F6C', '#F3B43F', '#14307F'][beat] : '#B8331F'; document.body.classList.toggle('gold', near === 2 && !ink && beat === 1); document.body.classList.toggle('blue', beat === 2);
}
function step(dt) {
  aim = where(); const at = pos;
  if (pos !== aim) { if (calm) pos = aim; else { const i = Math.min(3, Math.floor(aim > pos ? pos : pos - 1e-6)), far = Math.abs(aim - pos), v = dt / TAKES[i] * (far > 1.2 ? 2.8 : 1); pos = aim > pos ? Math.min(aim, pos + v) : Math.max(aim, pos - v * 1.3); if (Math.floor(at + 1e-6) !== Math.floor(pos + 1e-6) && far > 1) pos = aim > at ? Math.floor(pos) + 1e-5 : pos; } dirty = true; }
  const still = pos === aim; if (still && !Number.isInteger(at)) { if (aim === 4) s.t[4] = 0; if (aim === 3 && !begun) begun = 1; }
  if (still) { s.t[aim] += calm ? 99 : dt; }
  if (still && aim === 2) {
    if (s.beat !== beatAim) { const v = dt / BEAT; s.beat = calm ? beatAim : beatAim > s.beat ? Math.min(beatAim, s.beat + v) : Math.max(beatAim, s.beat - v * 1.4); s.bt = 0; dirty = true; mark(); }
    else { s.bt += calm ? 99 : dt; if (!calm && auto && beatAim < 2 && s.bt > HOLD[beatAim]) go(beatAim + 1); dirty ||= s.bt < 6; }
  }
  if (still && (aim === 0 || aim === 3 || aim === 4)) dirty = true;
  if (aim === 3 && still) { pass(dt); if (begun === 1) { begun = 2; play(0); } glow.move(dt); }
  // A name being typed stretches the ring, and a new colour closes the wings and opens them again.
  if (aim === 4) { const h = clamp(s.rooms[4].h * 0.24, 46, 120), want = (Math.max(5, me.name.length) * 0.44 + 1.5) * h; me.long = me.long && !calm ? me.long + (want - me.long) * (1 - Math.exp(-dt * 9)) : want; if (dye < 1) { const was = dye; dye = calm ? 1 : Math.min(1, dye + dt / 1.1); if (was < 0.42 && dye >= 0.42) me.colour = colour; me.open = 1 - Math.sin(Math.PI * Math.min(1, dye / 0.84)) ** 0.8 * (dye < 0.84 ? 1 : 0); if (dye >= 1) { me.colour = colour; me.open = 1; } } }
}
function paint() { const [W, H] = paper.size(); picture.draw(W, H, pos, s); dirty = false; }
const picture = wall(paper.c); picture.text($$('.four li').map((li) => [...$$('b', li).map((b) => b.textContent), $('p', li).textContent]));
function frame(now) { requestAnimationFrame(frame); if (held || document.hidden || !root.classList.contains('staged')) { last = 0; return; } const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; step(dt); tell(); if (dirty) paint(); }

/* ---------- Lightning's three steps ---------- */
let auto = !calm; const beats = $$('#beats li'), steps = $$('#steps button');
const mark = () => { const n = Math.round(s.beat); beats.forEach((e, i) => e.classList.toggle('now', i === n && Math.abs(s.beat - n) < 0.3)); steps.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === beatAim)); }); };
const go = (n) => { beatAim = n; mark(); };
steps.forEach((b, i) => b.addEventListener('click', () => { auto = false; if (i === beatAim) { s.bt = 0; if (i) s.beat = i - 0.999; } go(i); if (i === 0) auto = true; })); mark();

/* ---------- Align: one habit, what it gives you, and what that feeds ---------- */
let begun = 0, turn = 0, touched = false; const claim = $('#word'), word = $('#why'), done = new Set();
const press = () => keys.forEach((k, i) => k.setAttribute('aria-pressed', String(done.has(HABITS[i].name)))), say = (f) => { word.textContent = FORMS[f].say; word.classList.add('v'); };
// The line you wrote stays at the top while the picture shows what feeds it.
async function claims(text) { if (claim.textContent === text) return; if (!calm) { claim.classList.add('off'); await wait(0.3); } claim.textContent = text; claim.classList.remove('off'); }
const keys = HABITS.map((h, i) => el('button', { type: 'button', textContent: h.name, onclick: () => { if (!touched) done.clear(); touched = true; begun = 2; play(i); } })); $('#habits').replaceChildren(...keys);
async function play(i) {
  const mine = ++turn, h = HABITS[i]; done.add(h.name); press();
  for (const form of [h.gives, h.feeds, ...(done.size === HABITS.length ? ['You'] : [])]) { glow.become(form); word.classList.remove('v'); claims(form === 'You' ? FORMS.You.claim : FORMS[h.feeds].claim); if (!calm) await wait(0.9); if (mine !== turn) return; say(form); dirty = true; if (!calm) await wait(FORMS[form].stay); if (mine !== turn) return; }
  if (touched || calm) return; if (done.size === HABITS.length) { done.clear(); press(); } play(HABITS.findIndex((v) => !done.has(v.name)));
}
press(); if (calm) { begun = 2; glow.become('You'); say('You'); claims(FORMS.You.claim); }

/* ---------- try your name on ---------- */
const input = $('#me'), who = TRY.get(); let colour = COLOURS[who.colour] ? who.colour : 'faience', dye = 1; me.colour = colour; if (who.name) { input.value = who.name; me.name = who.name; }
input.addEventListener('input', () => { const v = input.value.trim(); me.name = v || 'Your name'; TRY.set({ name: v, colour }); });
$('#pick').innerHTML = swatches('Your colour', colour); $$('#pick [data-colour]').forEach((b) => b.addEventListener('click', () => { colour = b.dataset.colour; dye = 0; $$('#pick [data-colour]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); TRY.set({ name: input.value.trim(), colour }); }));

/* ---------- the library ---------- */
// Problems people sent in. One appears here once we give its issue the "help wanted" label.
async function openProblems() {
  try { const k = 'esf-open', old = JSON.parse(localStorage.getItem(k) || 'null'); if (old && Date.now() - old.at < 6e5) return old.items;
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=open&labels=help%20wanted&per_page=20`); if (!r.ok) return old ? old.items : [];
    const items = (await r.json()).filter((i) => !i.pull_request).map((i) => ({ text: String(i.title).slice(0, 70), url: `https://github.com/${REPO}/issues/${Number(i.number)}` })); localStorage.setItem(k, JSON.stringify({ at: Date.now(), items })); return items;
  } catch { return []; }
}
const library = $('#library'), list = $('#open'), q = $('#q'), count = $('#n'), found = $$('.solved li').map((li) => ({ li, text: fold(li.textContent) }));
const add = (text, link) => { const li = el('li', {}, el('p', { textContent: text }), link); list.prepend(li); return li; };
list.append(el('li', {}, el('p', { textContent: 'Yours?' }), el('button', { type: 'button', className: 'link', textContent: 'Tell us the problem', onclick: () => q.focus() })));
const find = () => {
  const words = fold(q.value).split(' ').filter((w) => w.length > 1); let n = 0; for (const r of found) { const on = words.every((w) => r.text.includes(w)); r.li.hidden = !on; if (words.length && on) n++; }
  if (words.length) { const hits = found.filter((r) => !r.li.hidden); if (hits.length === 1) $('details', hits[0].li).open = true; }
  $$('.shelf').forEach((e) => { e.hidden = !!words.length && !$$('.solved li', e).some((li) => !li.hidden); }); count.replaceChildren(...(!words.length ? [] : n ? [n === 1 ? 'One answer.' : n + ' answers.'] : ['Nobody has solved that yet. ', el('button', { className: 'link', textContent: 'Add it' })])); return words.length ? n : -1;
};
q.addEventListener('input', find);
$('#f').addEventListener('submit', (e) => {
  e.preventDefault(); const text = q.value.trim(), n = find(); if (n < 0) return q.focus(); q.blur(); const to = (e2) => e2.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  if (n) { const r = found.find((v) => !v.li.hidden).li; $('details', r).open = true; return to(r); }
  $('#gh').href = `https://github.com/${REPO}/issues/new?template=problem.yml&title=${encodeURIComponent(text)}`; $('#send').hidden = false; q.value = ''; find(); to(add(text, el('b', { textContent: 'Yours. Who’s got this one?' })));
});
openProblems().then((items) => items.forEach((i) => add(i.text, el('a', { textContent: 'Take this one', href: i.url }))));
const hash = () => { if (location.hash === '#library' && library.showPopover && !library.matches(':popover-open')) library.showPopover(); }; addEventListener('hashchange', hash);

/* ---------- begin ---------- */
measure(); await type(); measure(); hash(); pos = aim = where(); addEventListener('resize', measure); const sized = new ResizeObserver(measure); $$('.room').forEach((r) => sized.observe(r));
// Someone moving through with the keyboard is taken to the scene they reach.
scenes.forEach((e, i) => e.addEventListener('focusin', (ev) => { if (i !== aim && root.classList.contains('staged') && ev.target.matches(':focus-visible')) scrollTo({ top: e.offsetTop, behavior: calm ? 'auto' : 'smooth' }); }));
// For tests and share pictures: hold any moment still. window.esf.at(1.4), or at(2, { beat: 0.5, bt: 2 }).
window.esf = { at(p, o = {}) { held = true; pos = aim = p; Object.assign(s, o); beatAim = Math.round(s.beat); if (o.form) { glow.become(o.form); say(o.form); if (FORMS[o.form].claim) claim.textContent = FORMS[o.form].claim; for (let i = 0; i < 200; i++) glow.move(0.02); } mark(); tell(); if (!Number.isInteger(p)) scenes.forEach((e) => e.classList.remove('on')); paint(); } };
requestAnimationFrame(frame);
