// The homepage: an ordinary page of four scenes. Nothing is pinned and the scroll is never touched. The pictures are worked out from
// how far the page has gone, so they follow the finger both ways, and a sun rolls down through all of them.
import { first, firstSun, rise, hem, person, seatSun, ripple } from './wall.js';
import { sheet, fine, sun, type, clamp, lerp, span } from './paint.js';
import { deck, opened } from './deck.js';
import { TRY, fold } from './people.js';
import { COLOURS, swatches } from './colours.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, REPO = 'LightningEg/esfweb', root = document.documentElement;

/* ---------- the pictures ---------- */
const BAR = 56, { min, max, abs, floor, PI } = Math, [top, promises, tools, join] = ['#top', '#promises', '#tools', '#join'].map((q) => $(q)), rows = $$('.four li');
const me = { name: 'Your name', colour: 'faience', open: 1, long: 0 }, table = deck($('#deck'), $('#dots'), calm), ball = $('#sun');
const leaf = (box) => { const canvas = $(':scope>canvas', box) || $('.hem', box); return { canvas, paper: sheet(canvas), was: null }; }, L = { top: leaf(top), hem: leaf(promises), join: leaf(join), hem2: leaf(tools) };
let G = null, s = 0, t = 0, born = 0, last = 0, pace = 0.016, odd = false;
// Where everything is on the page. Measured once, and again when the page changes size.
function measure() {
  const at = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; }, inside = (e, o) => { const r = at($('.room', e)); return { ...r, y: r.y - o.y }; };
  const T = at(top), P = at(promises), J = at(join), F = rows.map(at), W = T.w, H = T.h + BAR, end = max(1, root.scrollHeight - innerHeight), Rt = inside(top, T), Rj = inside(join, J), a = firstSun(Rt), z = seatSun(Rj), h1 = at(L.hem.canvas), h2 = at(L.hem2.canvas);
  // Every promise is painted by the time its scene fills the screen, one after another, and the last picture by the time its own does.
  const full = min(P.y - BAR, end), tall = (i) => F.slice(i).reduce((n, g) => n + g.h, 0), lead = max(full - tall(0), min(full * 0.3, H * 0.2)), start = F.map((f, i) => full - (full - lead) * tall(i) / tall(0)), done = min(J.y - BAR - H * 0.08, end), r = F[0].h * 0.47, big = max(a.r, z.r, r);
  G = { W, H, Rt, Rj, F, T, J, h1, h2, full, start, done, r, big, a: { ...a, y: a.y + T.y }, z: { ...z, y: z.y + J.y } };
  const side = big * 2.2, d = min(2, devicePixelRatio || 1), c = ball.getContext('2d'); ball.width = ball.height = Math.ceil(side * d); ball.style.width = ball.style.height = side + 'px'; c.scale(d, d); sun(c, side / 2, side / 2, big);
  for (const l of Object.values(L)) l.was = null; table.measure();
}
const soft = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seen = (b) => b.y < s + innerHeight + 80 && b.y + b.h > s - 80;
// Paints a picture only when something in it has changed. `key` says what it was painted from.
function put(l, key, draw) { if (l.was === key) return; l.was = key; const [W, H] = l.paper.size(); l.paper.c.clearRect(0, 0, W, H); draw(l.paper.c, W, H); }
const n3 = (v) => Math.round(v * 1000) / 1000;
// The sun leaves the first scarab, lays the four promises down there and back, and comes in again at the end to sit on yours.
let swept = [];
function roll() {
  const { a, z, r, F, W, start, full, done, h2, H } = G; let x = -r * 3, y = 0, q = r, spin = 0; F.forEach((f, i) => {
    const p = calm ? 1 : span(s, start[i], start[i + 1] ?? full), left = i % 2 === 0, far = lerp(-f.h / 2, W + f.h / 2, p), key = p >= 1 ? '' : p <= 0 ? 'inset(0 100% 0 0)' : left ? `inset(0 ${max(0, W - far - f.h / 2)}px 0 0 round 0 ${f.h}px ${f.h}px 0)` : `inset(0 0 0 ${max(0, W - far - f.h / 2)}px round ${f.h}px 0 0 ${f.h}px)`;
    if (swept[i] !== key) { swept[i] = key; rows[i].style.clipPath = key; } if (p > 0 && p < 1) { x = left ? far : W - far; y = f.y + f.h / 2; spin = (left ? far : -far) / r; }
  });
  if (s <= start[0]) { const k = soft(s / max(1, start[0])); x = lerp(a.x, -F[0].h / 2, k); y = lerp(a.y + (1 - rise(t)) * H * 0.7, F[0].y + F[0].h / 2, k * k); q = lerp(a.r, r, k); spin = (x - a.x) / r - (1 - rise(t)) * 3; }
  const from = done - H * 0.8; if (s > from) { const k = soft((s - from) / (done - from)), u = 1 - k, y0 = h2.y + h2.h / 2; q = lerp(r * 0.7, z.r, k); x = u * u * -r * 2 + 2 * u * k * z.x * 1.1 + k * k * z.x; y = u * u * y0 + 2 * u * k * (y0 - r) + k * k * z.y; spin = (x - z.x) / r; }
  const side = G.big * 1.1; ball.style.transform = `translate3d(${x - side}px,${y - side - BAR}px,0) rotate(${spin}rad) scale(${q / G.big})`;
}
function paint(dt, busy) {
  const { T, J, Rt, Rj, H, h1, h2, full, done } = G; roll(); odd = !odd; if (busy && odd) return;
  if (seen(T)) { const fold = calm ? 0 : span(s, H * 0.06, H * 0.62), wave = !fold && ripple(t); put(L.top, calm ? 1 : t < 2.4 || wave ? t : 'f' + n3(fold), (c) => first(c, Rt, H, calm ? 3 : t, fold, calm)); }
  if (seen(h1)) { const q = calm ? 1 : span(s, full - H * 0.34, full + H * 0.04); put(L.hem, n3(q), (c, W, h) => hem(c, W, h, q)); }
  if (seen(h2)) { const y = h2.y - s, q = calm ? 1 : span(H - y, 0, h2.h * 1.3); put(L.hem2, n3(q), (c, W, h) => hem(c, W, h, q)); }
  if (!seen(J)) return; const k = calm ? 1 : span(s, done - H * 0.55, done); if (k < 1) born = t;
  // A name being typed stretches the ring, and a new colour closes the wings and opens them again.
  const h = clamp(Rj.h * 0.24, 46, 120), want = (max(5, me.name.length) * 0.44 + 1.5) * h; me.long = me.long && !calm && abs(want - me.long) > 0.3 ? me.long + (want - me.long) * (1 - Math.exp(-dt * 9)) : want;
  if (dye < 1) { const was = dye; dye = calm ? 1 : min(1, dye + dt / 1.1); if (was < 0.42 && dye >= 0.42) me.colour = colour; me.open = dye < 0.84 ? 1 - Math.sin(PI * dye / 0.84) ** 0.8 : 1; if (dye >= 1) me.colour = colour; }
  const lift = calm || k < 1 ? null : ripple(t - born, 3, 8); put(L.join, [n3(k), me.name, me.colour, me.open, me.long, lift ? t : 0].join(), (c) => person(c, Rj, { ...me, k, lift, disc: calm }));
}
const covered = () => !!document.querySelector(':popover-open');
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden || covered()) { last = 0; return; } const dt = last ? min(0.05, (now - last) / 1000) : 0.016; last = now; t += dt;
  // The pictures arrive a breath after the finger, which rounds off the steps of a mouse wheel.
  const d = scrollY - s; s = calm || abs(d) < 0.3 || abs(d) > G.H * 2.5 ? scrollY : s + d * (1 - Math.exp(-dt * 20)); 
  // On a slow phone the sun keeps up with the finger on every frame, and the heavier pictures on every other one.
  pace += (dt - pace) * 0.08; if (pace > 0.025 && fine.most > 1.25 && t > 1) { fine.most = 1.25; for (const l of Object.values(L)) l.was = null; } const busy = pace > 0.021 && abs(d) > 0.3; paint(dt, busy);
  const b = tools.getBoundingClientRect(), here = b.top < BAR + 40 && b.bottom > BAR; if (document.body.classList.contains('ink') !== here) { document.body.classList.toggle('ink', here); $('meta[name=theme-color]').content = here ? '#1C9C93' : '#B8331F'; }
  table.frame(dt, b.top < innerHeight && b.bottom > 0, busy);
}

/* ---------- a tool, opened ---------- */
// Lightning: three steps that go round by themselves until someone picks one.
opened($('#open-lightning'), calm, (show, box) => {
  const beats = $$('.beats li', box), steps = $$('.steps button', box); steps.forEach((b, i) => b.addEventListener('click', () => show.go(i)));
  show.tell((n) => { beats.forEach((e, i) => e.classList.toggle('now', i === n)); steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); });
});
// Align: one light, from an excuse to the line you wrote.
opened($('#open-align'), calm, (show, box) => { show.tell((line) => { $('.ask', box).textContent = line; }); $('#tap').addEventListener('click', () => show.next()); });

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
  const i = table.cards.findIndex((k) => '#' + k.box.id === location.hash); if (i >= 0) { tools.scrollIntoView({ behavior: 'instant' }); table.to(i); }
}; addEventListener('hashchange', hash);

/* ---------- begin ---------- */
measure(); await type('560 40px Handjet', '600 16px Manrope', '700 16px Manrope', '700 20px Bricolage', '800 20px Bricolage'); measure(); hash(); s = scrollY; const sized = new ResizeObserver(measure); sized.observe($('main')); $$('.room').forEach((r) => sized.observe(r));
// The cards are dealt once, when they come into view.
const hand = $('#deck'); if (!calm && hand.getBoundingClientRect().top > innerHeight * 0.8) { hand.classList.add('wait'); new IntersectionObserver((e, o) => { if (e.some((v) => v.isIntersecting)) { hand.classList.add('dealt'); hand.classList.remove('wait'); o.disconnect(); } }, { threshold: 0.2 }).observe(hand); }
if (calm) ball.hidden = true;
// For tests and share pictures: esf.table.cards[0].show.jump(1) holds a card at one moment.
window.esf = { table }; requestAnimationFrame(frame);
