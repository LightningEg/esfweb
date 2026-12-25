// The weavers' page: one scarab that takes each person's name and colour in turn, and a way to find yours.
import { portrait, calm } from './portrait.js';
import { ME, TRY, fold } from './people.js';
import { COLOURS, swatches } from './colours.js';
import { CRAFTS } from './crafts.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], input = $('#me'), found = $('#found');
const el = (name, props) => Object.assign(document.createElement(name), props); let people = [], craft = '', order = [], scarab = null, on = null;
const pieces = (n) => (n === 1 ? 'one piece' : n + ' pieces');
let colour = COLOURS[TRY.get().colour] ? TRY.get().colour : 'faience';
function say(text, ...acts) { found.hidden = !text; $('#pick').hidden = true; found.firstChild.textContent = text; found.lastChild.replaceChildren(...acts); }
function list() { let n = 0; for (const r of $$('.who')) { r.hidden = !!craft && !r.dataset.crafts.split(' ').includes(craft); n += !r.hidden; } $('#none').hidden = n > 0; $$('[data-craft]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.craft === craft))); }
// Go through these people one at a time, or cut the name a guest typed. A single name stays, and turns over now and then.
async function show(match, guest) {
  order = guest ? [guest] : people.filter((p) => !match || match(p)); if (!scarab || !order.length) return; const live = scarab.plan(), same = (p) => on && on.name === p.name && on.colour === p.colour;
  for (let i = 0; ; i = (i + 1) % order.length) {
    const p = order[i]; if (!same(p)) { on = p; await scarab.sign(p, p.colour, live); if (!live()) return; } if (calm) return; await scarab.rest(6.5); if (!live()) return;
    scarab.jewel.turn(0); await scarab.rest(order.length > 1 ? 2.4 : 4.6); if (!live()) return; if (order.length === 1) scarab.jewel.turn(1);
  }
}
function look() {
  const name = input.value.trim(), q = fold(name); $('.crafts').hidden = !!q; if (craft) { craft = ''; list(); }
  if (!q) { say(''); show(null, null); return; }
  const flat = (s) => fold(s || '').replace(/ /g, ''), hits = q.length < 2 ? [] : people.filter((p) => [p.name, p.github, p.cut && p.cut.replace('|', ' ')].some((s) => s && (fold(s).split(' ').some((w) => w.startsWith(q)) || flat(s).startsWith(flat(q)))));
  if (hits.length) {
    const p = hits[0], me = ME.get() === p.slug; show((i) => hits.some((h) => h.slug === i.slug), null);
    if (hits.length > 1) return say(`${hits.length} people. Keep typing.`);
    return say(me ? `That’s you, ${p.name}. ${p.made.length === 1 ? 'One piece' : p.made.length + ' pieces'} signed.` : `${p.name} has signed ${pieces(p.made.length)}.`, ...(me ? [] : [el('button', { type: 'button', className: 'btn', textContent: 'That’s me', onclick: () => { ME.set(p.slug); look(); } })]), el('a', { className: me ? 'btn' : 'btn quiet', textContent: me ? 'Share my piece' : 'See the pieces', href: p.slug + '/' }));
  }
  if (q.length < 2) return say(''); say('It fits. Finish one piece people can use, and it stays.', el('a', { className: 'btn', textContent: 'Take a seat', href: 'https://discord.gg/fukkUs263W' })); $('#pick').hidden = false; show(null, { name, colour }); TRY.set({ name, colour });
}
input.addEventListener('input', look);
$('#pick').innerHTML = swatches('Your colour', colour); $$('[data-colour]').forEach((b) => b.addEventListener('click', () => { colour = b.dataset.colour; $$('[data-colour]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); look(); }));
$$('[data-craft]').forEach((b) => b.addEventListener('click', () => {
  craft = craft === b.dataset.craft ? '' : b.dataset.craft; input.value = ''; list(); const n = people.filter((p) => p.crafts.some((c) => c.toLowerCase() === craft)).length, name = craft && CRAFTS[craft].name;
  show(craft ? (i) => i.crafts.some((c) => c.toLowerCase() === craft) : null, null); say(!craft ? '' : n ? `${name}: ${n === 1 ? 'one person' : n + ' people'}.` : `${name}: no one yet. The first could be you.`);
}));
try {
  people = (await (await fetch(new URL('../../data/weavers.json', import.meta.url))).json()).sort((a, b) => b.made.length - a.made.length);
  const first = people[0]; scarab = await portrait({ item: first, colour: first.colour, tap: () => { const p = order.find((o) => o === on); if (scarab.jewel.back && p && p.slug) location.href = p.slug + '/'; else scarab.jewel.turn(1); } });
  on = first; document.querySelector('.people').classList.add('live'); if (input.value) look(); else show(null, null);
} catch (e) { console.warn('The scarab could not be drawn.', e); document.body.classList.add('still-page'); }
