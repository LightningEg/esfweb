// The puzzles page: the scarab at the top goes round like it does on its card, the tax tracker opens to the whole screen,
// and problems people sent in take their place in their area.
import { sheet } from './paint.js';
import { puzzle } from './puzzle.js';
import { filing } from './filing.js';
import { opened } from './opened.js';
import { stage } from './stage.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, REPO = 'LightningEg/esfweb', AREAS = $$('.area').map((a) => a.id);

const canvas = $('.top canvas'), paper = sheet(canvas), show = puzzle(calm); show.rest(); let was = '';
stage(canvas, (dt) => { if ($(':popover-open')) return; const [W, H] = paper.size(), key = W + ' ' + H; if (calm && key === was) return; was = key; show.move(dt); paper.c.clearRect(0, 0, W, H); show.draw(paper.c, W, H, { x: 0, y: 0, w: W, h: H }); });

// The tax tracker: a company's steps are pieces, and you can put them in and take them out.
opened($('#tax'), calm, filing, (show, box) => {
  const firms = $$('.firms button', box), bits = $$('.bits button', box); let who = 1; const tell = () => { firms.forEach((b, i) => b.setAttribute('aria-pressed', String(i === who))); bits.forEach((b, i) => b.setAttribute('aria-pressed', String(show.has(who, i)))); };
  firms.forEach((b, i) => b.addEventListener('click', () => { who = i; show.pick(i); tell(); })); bits.forEach((b, i) => b.addEventListener('click', () => { show.turn(who, i); tell(); })); show.pick(who); tell();
});

// Problems people sent in. One appears here once we give its issue the "help wanted" label, in the area its other label names.
async function openProblems() {
  try { const k = 'esf-puzzles', old = JSON.parse(localStorage.getItem(k) || 'null'); if (old && Date.now() - old.at < 6e5) return old.items;
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=open&labels=help%20wanted&per_page=20`); if (!r.ok) return old ? old.items : [];
    const items = (await r.json()).filter((i) => !i.pull_request).map((i) => ({ text: String(i.title).slice(0, 70), area: i.labels.map((l) => l.name).find((n) => AREAS.includes(n)) || 'personal', url: `https://github.com/${REPO}/issues/${Number(i.number)}` })); localStorage.setItem(k, JSON.stringify({ at: Date.now(), items })); return items;
  } catch { return []; }
}
openProblems().then((items) => { for (const i of items) { const gap = $(`#${i.area} .gap`); gap.before(el('li', { className: 'piece' }, el('a', { textContent: i.text, href: i.url }))); $('a', gap).textContent = 'Yours?'; } });
