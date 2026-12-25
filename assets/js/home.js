// The homepage: four scenes painted on one wall, with the tools as cards on the third. Scrolling picks the scene, and the wall paints the way there by itself, so nobody is ever left halfway.
import { wall } from './wall.js';
import { sheet, type, clamp } from './paint.js';
import { deck, opened } from './deck.js';
import { TRY, fold } from './people.js';
import { COLOURS, swatches } from './colours.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, REPO = 'LightningEg/esfweb', root = document.documentElement, scenes = $$('.scene');

/* ---------- where we are ---------- */
const canvas = $('#wall'), paper = sheet(canvas), me = { name: 'Your name', colour: 'faience', open: 1, long: 0, lift: null };
const s = { t: [0, 0, 0, 0], me, rooms: [] };
let pos = 0, aim = 0, dirty = true, last = 0, held = false;
const TAKES = [2.5, 1.7, 1.8], TOOLS = 2, SEAT = 3, table = deck($('#deck'), $('#dots'), calm);
const fits = () => innerHeight >= 520 && 'popover' in root;
// Each scene leaves a room empty for its picture. Measure it once, and again when the page changes size.
function measure() { root.classList.toggle('staged', fits()); s.rooms = scenes.map((e) => { const r = $('.room', e); return r ? { x: r.offsetLeft, y: r.offsetTop, w: r.offsetWidth, h: r.offsetHeight } : null; }); table.measure(); dirty = true; }
const where = () => { const y = scrollY + innerHeight * 0.5; let i = 0; scenes.forEach((e, j) => { if (e.offsetTop <= y) i = j; }); return i; };
function tell() {
  const on = Math.abs(pos - aim) < 0.24 ? aim : -1; scenes.forEach((e, i) => e.classList.toggle('on', i === on)); const here = pos > 1.6 && pos < 2.3; document.body.classList.toggle('ink', here); $('meta[name=theme-color]').content = here ? '#1C9C93' : '#B8331F';
}
function step(dt) {
  aim = where(); const at = pos;
  if (pos !== aim) { if (calm) pos = aim; else { const i = Math.min(2, Math.floor(aim > pos ? pos : pos - 1e-6)), far = Math.abs(aim - pos), v = dt / TAKES[i] * (far > 1.2 ? 2.8 : 1); pos = aim > pos ? Math.min(aim, pos + v) : Math.max(aim, pos - v * 1.3); if (Math.floor(at + 1e-6) !== Math.floor(pos + 1e-6) && far > 1) pos = aim > at ? Math.floor(pos) + 1e-5 : pos; } dirty = true; }
  const still = pos === aim; if (still && !Number.isInteger(at) && aim === SEAT) s.t[SEAT] = 0;
  if (still) { s.t[aim] += calm ? 99 : dt; if (aim === 0 || aim === SEAT) dirty = true; }
  // A name being typed stretches the ring, and a new colour closes the wings and opens them again.
  if (aim === SEAT) { const h = clamp(s.rooms[SEAT].h * 0.24, 46, 120), want = (Math.max(5, me.name.length) * 0.44 + 1.5) * h; me.long = me.long && !calm ? me.long + (want - me.long) * (1 - Math.exp(-dt * 9)) : want; if (dye < 1) { const was = dye; dye = calm ? 1 : Math.min(1, dye + dt / 1.1); if (was < 0.42 && dye >= 0.42) me.colour = colour; me.open = 1 - Math.sin(Math.PI * Math.min(1, dye / 0.84)) ** 0.8 * (dye < 0.84 ? 1 : 0); if (dye >= 1) { me.colour = colour; me.open = 1; } } }
}
function paint() { const [W, H] = paper.size(); picture.draw(W, H, pos, s); dirty = false; }
const picture = wall(paper.c); picture.text($$('.four li').map((li) => [...$$('b', li).map((b) => b.textContent), $('p', li).textContent]));
const covered = () => !!document.querySelector(':popover-open');
function frame(now) {
  requestAnimationFrame(frame); if (held || document.hidden) { last = 0; return; } const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (covered()) return;
  if (!root.classList.contains('staged')) { const b = scenes[TOOLS].getBoundingClientRect(); table.frame(dt, b.top < innerHeight * 0.6 && b.bottom > innerHeight * 0.4); return; }
  step(dt); tell(); if (dirty) paint(); table.frame(dt, pos === aim && aim === TOOLS && s.t[TOOLS] > 0.7);
}

/* ---------- a tool, opened ---------- */
// Lightning: three steps that go by themselves until someone picks one.
opened($('#open-lightning'), calm, (show, box) => {
  const beats = $$('.beats li', box), steps = $$('.steps button', box); steps.forEach((b, i) => b.addEventListener('click', () => show.go(i)));
  show.tell((aim, beat) => { const n = Math.round(beat); beats.forEach((e, i) => e.classList.toggle('now', i === n && Math.abs(beat - n) < 0.3)); steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === aim))); });
});
// Align: an excuse becomes the line you wrote, and one tap shows what feeds it.
opened($('#open-align'), calm, (show, box) => {
  const claim = $('.ask', box), why = $('.word', box), tap = $('#tap'); tap.addEventListener('click', () => show.how());
  show.tell((part, line) => { if (part === 'yes') claim.textContent = line.yes.join(' '); why.textContent = part === 'how' ? line.why : part === 'who' ? 'Same dots. Now they line up.' : ''; why.classList.toggle('v', part === 'how' || part === 'who'); tap.textContent = part === 'how' ? 'Then what?' : part === 'who' ? 'Another one' : 'See how'; });
});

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
const hash = () => {
  if (location.hash === '#library' && library.showPopover && !library.matches(':popover-open')) library.showPopover();
  const i = table.cards.findIndex((k) => '#' + k.box.id === location.hash); if (i >= 0) { scrollTo({ top: scenes[TOOLS].offsetTop, behavior: 'instant' }); table.to(i); }
}; addEventListener('hashchange', hash);

/* ---------- begin ---------- */
measure(); await type(); measure(); hash(); pos = aim = where(); addEventListener('resize', measure); const sized = new ResizeObserver(measure); $$('.room').forEach((r) => sized.observe(r));
// Someone moving through with the keyboard is taken to the scene they reach.
scenes.forEach((e, i) => e.addEventListener('focusin', (ev) => { if (i !== aim && root.classList.contains('staged') && ev.target.matches(':focus-visible')) scrollTo({ top: e.offsetTop, behavior: calm ? 'auto' : 'smooth' }); }));
// For tests and share pictures: hold any moment still. window.esf.at(1.4), and esf.table.cards[0].show.jump(1).
window.esf = { table, at(p, o = {}) { held = true; pos = aim = p; Object.assign(s, o); tell(); if (!Number.isInteger(p)) scenes.forEach((e) => e.classList.remove('on')); paint(); } };
requestAnimationFrame(frame);
