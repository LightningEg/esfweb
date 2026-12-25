import { startCloth } from './cloth.js';
import { outline } from './woven.js';
import { salary, BILLS, PAY, YOURS } from './salary.js';
import { light, FORMS, HABITS } from './light.js';
import { seal } from './seal.js';
import { making } from './making.js';
import { hall } from './hall.js';
import { cord } from './cord.js';
import { stage, pauses, handle } from './stage.js';
import { ME, TRY, fold, woven } from './people.js';
import { COLOURS, swatches } from './colours.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, REPO = 'LightningEg/esfweb', root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), px = (v) => v.toFixed(1) + 'px';
let cloth = null;

/* ---------- the cloth ---------- */
const type = Promise.race([Promise.all([document.fonts.load('40px Marcellus'), document.fonts.load('700 40px "Reem Kufi"', 'ببلاش'), document.fonts.load('700 60px Handjet')]), new Promise((r) => setTimeout(r, 2000))]);
// Where the cloth's tiles fall on something else that is drawn, so metal and stone break into the very same tiles.
const tiles = (canvas) => () => { const size = cloth ? cloth.tile : 8, r = canvas.getBoundingClientRect(); return { size, x: -(r.left % size), y: -((r.top + scrollY) % size) }; };
async function weaveAll() {
  const people = await (await fetch(new URL('../../data/weavers.json', import.meta.url))).json(); await type;
  cloth = startCloth({ canvas: $('#cloth'), calm }); const money = lightning(); align(); $$('#open li').forEach(waiting); cloth.start(); window.esf = cloth;
  const play = await hero(people); play(); promises(); await Promise.all([steps().then((wires) => join(wires, money)), mine()]);
}
// The opening: the scarab opens its wings and lifts the sun, then turns over and there is the name of someone who solved something.
async function hero(people) {
  const canvas = $('#seal'), top = $('.hero'), bar = $('.hero .bar'), title = $('.hero .lines'), beats = [...title.children], say = $('.hero .say'), me = ME.get(), names = woven(people).sort((a, b) => (b.slug === me) - (a.slug === me)); let i = 0, idle = 0;
  const jewel = await seal({ canvas, calm, item: names[0], open: 0, floor: 9, zoom: innerWidth < 900 ? 1.12 : 1, tiles: tiles(canvas), place: (w, h) => { const t = top.getBoundingClientRect().top, a = bar.getBoundingClientRect().bottom - t, b = (w < 900 ? title : say).getBoundingClientRect().top - t, r = Math.min(w * 0.455, (b - a) / 2.09); return { x: w / 2, y: (a + b) / 2, r }; } }), { pass, wait } = pauses();
  stage(canvas, (dt) => { idle = Math.max(0, idle - dt); pass(dt); jewel.tear(calm ? 0 : clamp(scrollY / (innerHeight * 0.8)) * 1.32); jewel.draw(dt); }); top.classList.add('live');
  handle(canvas, jewel, { used: () => { idle = 9; }, tap: () => { if (jewel.back) location.href = `weavers/${names[i].slug}/`; else jewel.turn(1); } }); if (calm) return () => {};
  const rest = async (s) => { await wait(s); while (idle) await wait(idle); };
  const line = (k) => beats.forEach((b, j) => b.classList.toggle('off', j !== k));
  return async () => { for (;; i = (i + 1) % names.length) {
    if (names.length > 1) jewel.name(names[i]); line(0); jewel.wings(1, 2.4); await wait(1.5); jewel.pass(); await rest(4.4);
    jewel.turn(1); line(-1); await wait(0.9); line(1); jewel.dye(names[i].colour); await wait(1.4); jewel.pass(); await rest(4.6);
    jewel.turn(0); line(-1); await wait(0.9); line(2); await rest(4.7); line(-1); jewel.wings(0, 1.3); await wait(1.1); jewel.dye(null); await wait(0.5);
  } };
}
// How a tool gets made. The wires build one step, wait until it can be read, and move on. Choosing a step stops them there.
async function steps() {
  const canvas = $('#wires'), items = $$('#steps li'), wires = await making(canvas, calm); let at = -1, left = 0, own = calm; items.forEach((li) => { $('p', li).dataset.title = $('button', li).textContent; });
  const show = (i) => { at = i; wires.show(i); left = wires.lasts(i) + 3.6; items.forEach((li, k) => { li.classList.toggle('on', k === i); $('button', li).setAttribute('aria-pressed', String(k === i)); }); items[i].style.setProperty('--t', left + 's'); };
  items.forEach((li, i) => $('button', li).addEventListener('click', () => { own = true; $('#steps').classList.add('own'); show(i); })); $('#making').classList.add('live'); if (own) $('#steps').classList.add('own'); show(0);
  stage(canvas, (dt, seen) => { if (seen < 0.35 && !own) return; wires.draw(dt); if (!own && (left -= dt) <= 0) show((at + 1) % items.length); }); return wires;
}
// What carries you from one part to the next. The wires that drew the steps come loose, run down the page as one cord and open into the
// threads of a salary. What is yours at the end of the month runs on, into Align.
function join(wires, money) {
  const main = $('main'), bench = $('#wires'), weft = $('.pay .weft'), next = $('#align .weft'), one = cord($('#cord'), money.threads, calm), two = cord($('#cord2'), 12, calm), GOLD = [255, 196, 108], GREEN = [159, 240, 198], CORAL = [255, 177, 153]; let yours = 0, last = 0; root.classList.add('corded');
  const gap = (a, b) => (a.getBoundingClientRect().right + b.getBoundingClientRect().left) / 2, fade = (u) => clamp(u * 2.4), out = (u) => clamp((1 - u) * 3);
  const frame = (now) => {
    requestAnimationFrame(frame); const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; if (document.hidden) return; const M = main.getBoundingClientRect(), A = bench.getBoundingClientRect(), B = weft.getBoundingClientRect(), C = next.getBoundingClientRect(), ih = innerHeight, narrow = innerWidth < 800, side = M.width - Math.max(20, innerWidth * 0.03) / 2; if (!calm) wires.pull(clamp((ih * 0.36 - A.bottom) / (ih * 0.27)));
    if (!B.height) { one.draw(dt, {}); two.draw(dt, {}); return; }
    if (B.top > -80 && A.bottom < ih + 80) {
      const top = A.bottom - 4, hook = (i) => money.hook(i, B.width, B.height), end = B.top + hook(0)[1] - top, x = narrow ? side : gap($('.top>div'), $('#f')) - M.left, fan = narrow ? 74 : 165, span = Math.min(A.width * 0.84, (A.height / 2.12) * 2.2), mid = A.left + A.width / 2 - M.left, r = narrow ? 5 : 8, turn = narrow ? 58 : 130;
      one.draw(dt, { box: [0, top - M.top, M.width, end + 2], reach: ih * 0.86 - top, thick: r, dyes: [GOLD, GREEN, 0.5, 1], on: (i, s) => (s.last ? (money.hangs(i) ? 1 : 0.2) : 1), stretches: [
        { from: [(i) => mid + ((i + 0.5) / money.threads - 0.5) * span, 0], to: [x, turn], steps: 14, held: (e) => e, fade }, { from: [x, turn], to: [x, end - fan], way: 'cord', pen: 1.25 }, { from: [x, end - fan], to: [(i) => B.left - M.left + hook(i)[0], end], steps: 18, held: (e) => 1 - e, last: true }] });
    }
    yours += ((money.stage === money.end ? 1 : 0) - yours) * (1 - Math.exp(-dt * 2.4)); if (calm) yours = 1;
    if (C.top > -C.height && B.bottom < ih + B.height) {
      const [ex, ey, size] = money.edge(B.width, B.height), top = B.top + ey - size * 0.5, x0 = narrow ? side : gap(weft, $('#lightning .title')) - M.left, x1 = narrow ? side : gap($('#align .title'), next) - M.left, foot = Math.min(150, C.height * 0.27), k = Math.min(C.width * 0.455, (C.height - foot) * 0.475), end = C.top + (C.height - foot) * 0.52 + 4 - top, from = B.left - M.left + ex, to = C.left - M.left + C.width / 2 + (narrow ? 1 : -1) * k * 1.1, a = size * 0.5 + 90, bend = narrow ? 60 : 110, S1 = $('#lightning').getBoundingClientRect().bottom - top, S2 = $('#align').getBoundingClientRect().top - top;
      two.draw(dt, { box: [0, top - M.top, M.width, end + 30], reach: ih * 0.8 - top, thick: narrow ? 4 : 5, dyes: [GREEN, CORAL, 0.35, 0.95], on: (i, s) => (s.first ? yours : 0.3 + 0.7 * yours), stretches: [
        { from: [from, (i) => (i + 0.5) / 12 * size * 0.8], to: [x0, a], way: 'turn', steps: 16, held: (u) => u, fade, first: true }, { from: [x0, a], to: [x0, S1 - 10], way: 'cord', fade: (u) => clamp(yours + u * 4) }, { from: [x0, S1 - 10], to: [x1, S2 + 10], steps: 10, way: 'cord' }, { from: [x1, S2 + 10], to: [x1, end - bend], way: 'cord' }, { from: [x1, end - bend], to: [to, end], steps: 14, way: 'corner', held: (e) => 1 - e, fade: out }] });
    }
  }; requestAnimationFrame(frame);
}
// Lightning: you guess how much of a salary is yours, and the money answers. It plays by itself until someone guesses.
function lightning() {
  const pic = $('.pic.pay'), canvas = $('.light', pic), word = $('.word', pic), money = (v) => v.toLocaleString('en-US'), scene = salary(canvas, calm), { pass, wait } = pauses(); let turn = 0, begun = false;
  const say = (big, small) => { word.replaceChildren(money(big), el('small', { textContent: small })); word.classList.add('v'); }, end = (guess) => (!guess ? 'This is really yours to spend.' : guess === YOURS ? 'You knew. This is really yours.' : `You said ${money(guess)}. This is really yours.`);
  const play = async (guess = 0) => {
    const mine = ++turn; begun = true; keys.forEach((b) => b.setAttribute('aria-pressed', String(+b.value === guess))); if (calm) { scene.go(scene.end); return say(YOURS, end(guess)); }
    for (;;) {
      word.classList.remove('v'); scene.go(0); await wait(0.8); if (mine !== turn) return; say(PAY, 'Your salary lands.'); await wait(2.6); if (mine !== turn) return; let left = PAY;
      for (let i = 0; i < BILLS.length; i++) { scene.go(i + 1); await wait(0.55); if (mine !== turn) return; left -= BILLS[i].v; say(left, BILLS[i].say); await wait(1.75); if (mine !== turn) return; }
      word.classList.remove('v'); scene.go(scene.end); await wait(1); if (mine !== turn) return; say(YOURS, end(guess)); await wait(guess ? 1e9 : 7.5); if (mine !== turn) return;
    }
  };
  const keys = [20000, 12000, YOURS].map((v) => el('button', { type: 'button', value: v, textContent: money(v), onclick: () => play(v) })); $('.habits', pic).replaceChildren(...keys); keys.forEach((b) => b.setAttribute('aria-pressed', 'false')); word.setAttribute('role', 'status'); word.setAttribute('aria-live', 'off');
  if (calm) { play(); new ResizeObserver(() => scene.draw(0)).observe(canvas); } stage(canvas, (dt, seen) => { if (calm) return; if (!begun && seen > 0.45) play(); pass(dt); scene.draw(dt); }); return scene;
}
// Align: a habit turns into what it gives you, then into what you stand for. All three turn into you.
function align() {
  const pic = $('#align .pic'), word = $('.word', pic), canvas = $('.light', pic), glow = light(canvas, calm), done = new Set(calm ? HABITS.map((h) => h.name) : []), { pass, wait } = pauses(); let touched = false, turn = 0, begun = false;
  const say = (form) => { word.replaceChildren(form, el('small', { textContent: FORMS[form].say })); word.classList.add('v'); };
  const keys = HABITS.map((h, i) => { const b = el('button', { type: 'button', textContent: h.name, onclick: () => { touched = true; play(i); } }); b.style.setProperty('--hue', h.hue); return b; }), press = () => keys.forEach((b, i) => b.setAttribute('aria-pressed', String(done.has(HABITS[i].name))));
  const play = async (i) => {
    const mine = ++turn, h = HABITS[i]; begun = true; done.add(h.name); press();
    for (const form of [h.gives, h.feeds, ...(done.size === HABITS.length ? ['You'] : [])]) { glow.become(form); word.classList.remove('v'); if (!calm) await wait(0.9); if (mine !== turn) return; say(form); if (calm) glow.draw(); await wait(FORMS[form].stay); if (mine !== turn) return; }
    if (touched || calm) return; if (done.size === HABITS.length) { done.clear(); press(); } play(HABITS.findIndex((v) => !done.has(v.name)));
  };
  $('.habits', pic).replaceChildren(...keys); press(); if (calm) { glow.become('You'); say('You'); new ResizeObserver(() => glow.draw()).observe(canvas); }
  stage(canvas, (dt, seen) => { if (calm) return pass(dt); if (!begun && seen > 0.4) play(0); pass(dt); glow.move(dt); glow.draw(); });
}
// What we promise, cut into three pillars. On a phone you walk along them sideways.
function promises() {
  const canvas = $('#hall'), box = $('#temple'), pillars = $$('.pillar', box).map((e) => ({ el: e, order: e.dataset.order, words: { ar: $('.ar', e).textContent, en: $('h3', e).textContent, say: $('h3+p', e).textContent } })), scene = hall({ canvas, pillars, calm, tiles: tiles(canvas) }); box.classList.add('live');
  stage(canvas, (dt, seen, r) => scene.draw(dt, { torn: calm ? 1.6 : clamp((innerHeight - r.top) / (innerHeight * 0.85)) * 1.6, light: clamp((innerHeight - r.top) / (innerHeight + r.height)), seen }));
}
// Someone tries their name on, in any colour.
async function mine() {
  const canvas = $('#yours'), input = $('#me'); let who = TRY.get(), colour = COLOURS[who.colour] ? who.colour : 'faience', later = 0; if (who.name) input.value = who.name; $('#pick').innerHTML = swatches('Your colour', colour);
  const jewel = await seal({ canvas, calm, bare: true, res: 768, zoom: 1.12, item: { name: input.value }, face: input.value ? 1 : 0, dye: colour, place: (w, h) => ({ x: w / 2, y: h / 2, r: Math.min(w * 0.44, h * 0.44) }) }), { pass, wait } = pauses(); let turn = 0;
  stage(canvas, (dt) => { pass(dt); jewel.draw(dt); }); handle(canvas, jewel);
  const look = () => { TRY.set({ name: input.value.trim(), colour }); clearTimeout(later); later = setTimeout(() => { turn++; jewel.name({ name: input.value }); jewel.turn(input.value.trim() ? 1 : 0); }, 140); }; input.addEventListener('input', look);
  $$('#pick [data-colour]').forEach((b) => b.addEventListener('click', async () => { colour = b.dataset.colour; $$('#pick [data-colour]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); TRY.set({ name: input.value.trim(), colour }); jewel.dye(colour); const now = ++turn; jewel.turn(0); await wait(3.4); if (now === turn && input.value.trim()) jewel.turn(1); }));
}
const waiting = (li) => { if (cloth) cloth.weave(li, outline, { order: (x, y) => (x + y) * 0.008 }); };
const plain = (e) => { console.warn('The cloth could not be drawn, showing the still page.', e); root.classList.remove('js'); $$('.live').forEach((e) => e.classList.remove('live')); document.body.classList.add('still-page'); $('.cloth').hidden = true; };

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
  $('.library').classList.toggle('searching', !!words.length); if (words.length) $$('.more').forEach((d) => { d.open = true; }); if (words.length) { const hits = rows.filter((r) => !r.li.hidden); if (hits.length === 1) $('details', hits[0].li).open = true; }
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
