// The weavers' page: one painted scarab that takes each person's name and colour in turn, and a search by name or category.
import { portrait, calm } from './portrait.js';
import { fold } from './people.js';
import { CRAFTS, FIRST } from './crafts.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], input = $('#me'), found = $('#found'), more = $('#more');
const el = (name, props) => Object.assign(document.createElement(name), props); let people = [], craft = '', order = [], scarab = null, on = null;
const count = (n) => (n === 1 ? 'One person' : n + ' people'), seat = () => el('a', { className: 'btn', textContent: 'Take a seat', href: $('.join .btn').href });
function say(text, ...acts) { found.hidden = !text; found.firstChild.textContent = text; found.lastChild.replaceChildren(...acts); }
// Go through these people one at a time.
async function show(match) {
  order = people.filter((p) => !match || match(p)); if (!scarab || !order.length) return; const live = scarab.plan(), same = (p) => on && on.name === p.name && on.colour === p.colour;
  for (let i = 0; ; i = (i + 1) % order.length) {
    const p = order[i]; if (!same(p)) { on = p; scarab.sign(p, p.colour); } if (calm || order.length === 1) return; await scarab.rest(6.5); if (!live()) return;
  }
}
// Which categories the typed words mean: "acc" finds Money, through accounting.
const starts = (text, q) => fold(text).split(' ').some((w) => w.startsWith(q)) || fold(text).startsWith(q);
const means = (q) => Object.keys(CRAFTS).filter((k) => starts(CRAFTS[k].name, q) || (q.length > 1 && starts(CRAFTS[k].also, q)));
const has = (p, keys) => p.crafts.some((c) => keys.includes(c.toLowerCase()));
function look() {
  const q = fold(input.value.trim()), keys = craft ? [craft] : q ? means(q) : [], named = (p) => [p.name, p.github, p.cut && p.cut.replace('|', ' ')].some((s) => s && starts(s, q));
  const match = (p) => (craft ? has(p, keys) : !q || named(p) || has(p, keys)), hits = people.filter(match), slugs = hits.map((p) => p.slug);
  for (const r of $$('.who')) r.hidden = !slugs.includes(r.dataset.slug);
  $('#none').hidden = hits.length > 0; $$('[data-craft]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.craft === craft)));
  const what = craft ? CRAFTS[craft].name : q && keys.length === 1 && !people.some(named) ? CRAFTS[keys[0]].name : '';
  if (!craft && !q) say(''); else if (hits.length) say(what ? `${what}: ${count(hits.length).toLowerCase()}` : count(hits.length)); else say(what ? `${what}: no one yet. The first could be you.` : 'No one by that name or category yet.', seat());
  show(hits.length ? match : null);
}
input.addEventListener('input', () => { craft = ''; look(); });
more.addEventListener('click', () => { const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', String(open)); more.textContent = open ? 'Fewer' : 'More'; $$('[data-craft]').forEach((b, i) => { b.hidden = !open && i >= FIRST && b.dataset.craft !== craft; }); });
$$('[data-craft]').forEach((b) => b.addEventListener('click', () => { craft = craft === b.dataset.craft ? '' : b.dataset.craft; input.value = ''; look(); }));
try {
  people = (await (await fetch(new URL('../../data/weavers.json', import.meta.url))).json()).sort((a, b) => b.made.length - a.made.length);
  const first = people[0]; scarab = await portrait({ item: first, colour: first.colour, tap: () => { if (on && on.slug) location.href = on.slug + '/'; } });
  on = first; if (input.value) look(); else show(null);
} catch (e) { console.warn('The scarab could not be drawn.', e); document.body.classList.add('still-page'); }
