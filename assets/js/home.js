// The homepage: an ordinary page of four scenes. Nothing is pinned and the scroll is never touched. The pictures are worked out from
// how far the page has gone, so they follow the finger both ways, and a sun rolls down through all of them.
import { first, firstSun, rise, person, seatSun, ripple, door, wings } from './wall.js';
import { sheet, fine, sun, type, clamp, lerp, span } from './paint.js';
import { deck, opened } from './deck.js';
import { TRY } from './people.js';
import { START, isPair, swatches } from './colours.js';
import { looms } from './loom.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, REPO = 'LightningEg/esfweb', root = document.documentElement;

/* ---------- the pictures ---------- */
const BAR = 56, { min, max, abs, floor, PI } = Math, [top, promises, tools, join] = ['#top', '#promises', '#tools', '#join'].map((q) => $(q)), rows = $$('.four li');
const me = { name: 'Your name', colour: START, open: 1, long: 0 }, table = deck($('#deck'), $('#dots'), calm), ball = $('#sun');
const leaf = (box) => { const canvas = $(':scope>canvas', box); return { canvas, paper: sheet(canvas), was: null }; }, L = { top: leaf(top), gate: { canvas: $('#gate'), paper: sheet($('#gate')), was: null }, join: leaf(join) }, title = $('#w');
let G = null, s = 0, t = 0, born = 0, landed = 0, last = 0, pace = 0.016, odd = false;
// Where everything is on the page. Measured once, and again when the page changes size.
function measure() {
  const at = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height }; }, inside = (e, o) => { const r = at($('.room', e)); return { ...r, y: r.y - o.y }; };
  const T = at(top), P = at(promises), J = at(join), F = rows.map(at), W = T.w, H = T.h + BAR, end = max(1, root.scrollHeight - innerHeight), Rt = inside(top, T), Rj = inside(join, J), a = firstSun(Rt), z = seatSun(Rj);
  // Every promise is painted by the time its scene fills the screen, one after another, and the last picture by the time its own does.
  const full = min(P.y - BAR, end), tall = (i) => F.slice(i).reduce((n, g) => n + g.h, 0), lead = max(full - tall(0), min(full * 0.3, H * 0.2)), start = F.map((f, i) => full - (full - lead) * tall(i) / tall(0)), done = min(J.y - BAR - H * 0.08, end), r = F[0].h * 0.47, D = at($('#gate')), g = door(W, D.h), big = max(a.r, z.r, r, g.r);
  g.y += D.y; g.s0 = max(full, g.y - H * 0.98); g.s1 = max(g.s0 + 60, g.y - H * 0.6); g.gone = g.y + g.r * 1.2 - BAR;
  G = { W, H, D, g, Rt, Rj, F, T, J, full, start, done, r, big, a: { ...a, y: a.y + T.y }, z: { ...z, y: z.y + J.y } };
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
  // The colour's round front goes off the page with the sun, so a finished band is already square and nothing snaps.
  const { a, z, g, r, F, W, start, full, done, J, H } = G; let x = -r * 3, y = 0, q = r, spin = 0; F.forEach((f, i) => {
    const p = calm ? 1 : span(s, start[i], start[i + 1] ?? full), left = i % 2 === 0, far = lerp(-f.h / 2, W + f.h / 2, p), key = p >= 1 ? '' : p <= 0 ? 'inset(0 100% 0 0)' : left ? `inset(0 ${W - far - f.h / 2}px 0 0 round 0 ${f.h}px ${f.h}px 0)` : `inset(0 0 0 ${W - far - f.h / 2}px round ${f.h}px 0 0 ${f.h}px)`;
    if (swept[i] !== key) { swept[i] = key; rows[i].style.clipPath = key; } if (p > 0 && p < 1) { x = left ? far : W - far; y = f.y + f.h / 2; spin = (left ? far : -far) / r; }
  });
  if (s <= start[0]) { const k = soft(s / max(1, start[0])); x = lerp(a.x, -F[0].h / 2, k); y = lerp(a.y + (1 - rise(t)) * H * 0.7, F[0].y + F[0].h / 2, k * k); q = lerp(a.r, r, k); spin = (x - a.x) / r - (1 - rise(t)) * 3; }
  // It rolls along the line where the promises end and the tools begin, and stops in the middle, where its wings open.
  const from = min(done - 60, max(done - H * 0.8, g.gone)); if (s > g.s0 && s <= from) { const k = soft(span(s, g.s0, g.s1)); x = lerp(-g.r * 1.6, g.x, k); y = g.y; q = g.r; spin = (x - g.x) / g.r; }
  if (s > from) { const k = soft((s - from) / (done - from)), u = 1 - k, y0 = J.y + r * 0.95; q = lerp(r * 0.7, z.r, k); x = u * u * -r * 2 + 2 * u * k * z.x * 1.1 + k * k * z.x; y = u * u * y0 + 2 * u * k * (y0 - r * 0.2) + k * k * z.y; spin = (x - z.x) / r; }
  const side = G.big * 1.1; ball.style.transform = `translate3d(${x - side}px,${y - side - BAR}px,0) rotate(${spin}rad) scale(${q / G.big})`;
}
function paint(dt, busy) {
  const { T, J, D, g, Rt, Rj, H, done } = G; roll(); odd = !odd; if (busy && odd) return;
  if (seen(T)) { const fold = calm ? 0 : span(s, H * 0.06, H * 0.62), wave = !fold && ripple(t); put(L.top, calm ? 1 : t < 2.4 || wave ? t : 'f' + n3(fold), (c) => first(c, Rt, H, calm ? 3 : t, fold, calm)); }
  const wide = calm ? 1 : span(s, lerp(g.s0, g.s1, 0.86), g.s1 + H * 0.15), shown = wide >= 1 ? '' : `inset(-20% ${n3(50 - 50 * soft(wide * 1.5 - 0.5))}%)`; if (title.style.clipPath !== shown) title.style.clipPath = shown;
  if (seen(D)) { if (wide < 1) landed = t; const lift = calm || wide < 1 ? null : ripple(t - landed, 1.2, 6); put(L.gate, n3(wide) + (lift ? ' ' + t : ''), (c, W, H) => wings(c, W, H, { open: wide, lift: lift && ((u) => lift(u) * 0.8), disc: calm })); }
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
  pace += (dt - pace) * 0.08; if (pace > 0.025 && fine.most > 1.6 && t > 1) { fine.most = 1.6; for (const l of Object.values(L)) l.was = null; } const busy = pace > 0.021 && abs(d) > 0.3; paint(dt, busy);
  const b = tools.getBoundingClientRect(), here = b.top + G.D.h / 2 < BAR && b.bottom > BAR; if (document.body.classList.contains('ink') !== here) { document.body.classList.toggle('ink', here); $('meta[name=theme-color]').content = here ? '#1C9C93' : '#B8331F'; }
  table.frame(dt, b.top < innerHeight && b.bottom > 0, abs(d) > 0.3, pace > 0.024 && t > 1);
}

/* ---------- a tool, opened ---------- */
// Lightning: three steps that go round by themselves until someone picks one.
opened($('#open-lightning'), calm, (show, box) => {
  const beats = $$('.beats li', box), steps = $$('.steps button', box); steps.forEach((b, i) => b.addEventListener('click', () => show.go(i)));
  show.tell((n) => { beats.forEach((e, i) => e.classList.toggle('now', i === n)); steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); });
});
// Align: one light, from an excuse to the line you wrote.
opened($('#open-align'), calm, (show, box) => { show.tell((line) => { $('.ask', box).textContent = line; }); $('#tap').addEventListener('click', () => show.next()); });

// The next puzzle: a company's steps are pieces, and you can put them in and take them out.
opened($('#open-next'), calm, (show, box) => {
  const firms = $$('.firms button', box), bits = $$('.bits button', box); let who = 1; const tell = () => { firms.forEach((b, i) => b.setAttribute('aria-pressed', String(i === who))); bits.forEach((b, i) => b.setAttribute('aria-pressed', String(show.has(who, i)))); };
  firms.forEach((b, i) => b.addEventListener('click', () => { who = i; show.pick(i); tell(); })); bits.forEach((b, i) => b.addEventListener('click', () => { show.turn(who, i); tell(); })); show.pick(who); tell();
});

/* ---------- try your name on ---------- */
const input = $('#me'), who = TRY.get(); let colour = isPair(who.colour) ? who.colour : START, dye = 1; me.colour = colour; if (who.name) { input.value = who.name; me.name = who.name; }
input.addEventListener('input', () => { const v = input.value.trim(); me.name = v || 'Your name'; TRY.set({ name: v, colour }); });
$('#pick').innerHTML = swatches('Your two colours', colour); $$('#pick [data-colour]').forEach((b) => b.addEventListener('click', () => { colour = b.dataset.colour; dye = 0; $$('#pick [data-colour]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); TRY.set({ name: input.value.trim(), colour }); }));

/* ---------- problems nobody has solved yet ---------- */
// Problems people sent in. One appears here once we give its issue the "help wanted" label.
async function openProblems() {
  try { const k = 'esf-open', old = JSON.parse(localStorage.getItem(k) || 'null'); if (old && Date.now() - old.at < 6e5) return old.items;
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=open&labels=help%20wanted&per_page=20`); if (!r.ok) return old ? old.items : [];
    const items = (await r.json()).filter((i) => !i.pull_request).map((i) => ({ text: String(i.title).slice(0, 70), url: `https://github.com/${REPO}/issues/${Number(i.number)}` })); localStorage.setItem(k, JSON.stringify({ at: Date.now(), items })); return items;
  } catch { return []; }
}
openProblems().then((items) => { $('#open').append(...items.map((i) => el('li', {}, el('p', { textContent: i.text }), el('a', { textContent: 'Take this one', href: i.url })))); $('#unsolved').hidden = !items.length; });
const hash = () => {
  if (location.hash === '#library') return location.replace('library/'); // where the library used to open
  const how = $('#how'); if (location.hash === '#how' && how.showPopover && !how.matches(':popover-open')) how.showPopover();
  const i = table.cards.findIndex((k) => '#' + k.box.id === location.hash); if (i >= 0) { tools.scrollIntoView({ behavior: 'instant' }); table.to(i); }
}; addEventListener('hashchange', hash);

/* ---------- begin ---------- */
looms(); measure(); await type('560 40px Handjet', '600 16px Manrope', '700 16px Manrope', '700 20px Bricolage', '800 20px Bricolage'); measure(); hash(); s = scrollY; table.warm(); const sized = new ResizeObserver(measure); sized.observe($('main')); $$('.room').forEach((r) => sized.observe(r));
// The cards are dealt once, when they come into view.
const hand = $('#deck'); if (!calm && hand.getBoundingClientRect().top > innerHeight * 0.8) { hand.classList.add('wait'); new IntersectionObserver((e, o) => { if (e.some((v) => v.isIntersecting)) { hand.classList.add('dealt'); hand.classList.remove('wait'); o.disconnect(); setTimeout(() => hand.classList.remove('dealt'), 1100); } }, { threshold: 0.2 }).observe(hand); }
if (calm) ball.hidden = true;
// For tests and share pictures: esf.table.cards[0].show.jump(1) holds a card at one moment.
window.esf = { table }; requestAnimationFrame(frame);
