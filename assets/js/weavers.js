// The weavers' page: one painted scarab that takes each person's name and colour in turn, and a search that reads a question the way people ask it.
import { portrait, calm } from './portrait.js';
import { fold } from './people.js';
import { CRAFTS, FIRST } from './crafts.js';
import { live } from './live.js';
import { pair } from './colours.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], input = $('#me'), found = $('#found'), more = $('#more');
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
// What a question means. "who designed Lightning" is a tool and a kind of work; the small words around them say nothing.
const SMALL = new Set('who what did do does done made make makes making worked works work working on in at by the a an of for is was with whoever people person someone anyone behind app tool and to مين اللي عمل عملت عملوا في على علي بتاع بتاعة ال من شغل اشتغل البرنامج'.split(' ').map(fold));
const TOOLS = { lightning: 'Lightning', align: 'Align' }, ALSO = { lightning: ['lightning', 'لايتننج', 'لايتنينج'], align: ['align', 'ألاين', 'الاين'] };
const starts = (text, q) => fold(text).split(/[ /]/).some((w) => w.startsWith(q)), key = (c) => c.toLowerCase(), bare = (w) => w.replace(/^ال(?=..)/, '');
const about = (w) => { const all = Object.keys(CRAFTS), whole = all.filter((k) => key(CRAFTS[k].name) === w || fold(CRAFTS[k].also).split(' ').some((v) => v === w || bare(v) === bare(w))); return whole.length ? whole : w.length > 2 ? all.filter((k) => starts(CRAFTS[k].name, w) || starts(CRAFTS[k].also, w) || starts(CRAFTS[k].also, bare(w))) : []; };
function read(text) {
  const words = fold(text).replace(/[?؟.,!]/g, ' ').split(' ').filter((w) => w && !SMALL.has(w)), ask = { tool: '', kinds: [], names: [] };
  for (const w of words) { const t = Object.keys(ALSO).find((k) => ALSO[k].some((n) => w.length > 2 && fold(n).startsWith(w))), k = about(w); if (t) ask.tool = t; else if (k.length && !people.some((p) => called(p, w))) ask.kinds.push(...k); else ask.names.push(w); }
  if (ask.tool || ask.kinds.length) ask.names = ask.names.filter((w) => people.some((p) => called(p, w))); return ask; // a word nobody is called says nothing, once the rest of the question is clear
}
const called = (p, w) => [p.name, p.github, p.cut && p.cut.replace('|', ' ')].some((s) => s && starts(s, w));
// What this person did that answers the question, such as "Design, on Lightning". Someone with no such piece yet is still found by what they picked.
function answer(p, { tool, kinds, names }) {
  if (!names.every((w) => called(p, w))) return null; if (!tool && !kinds.length) return ''; const did = p.made.filter((m) => (!tool || m.tool === tool) && (!kinds.length || kinds.includes(key(m.craft))));
  if (did.length) { const on = new Map(); for (const t of Object.keys(TOOLS)) { const k = both([...new Set(did.filter((m) => m.tool === t).map((m) => m.craft))]); if (k) on.set(k, [...(on.get(k) || []), TOOLS[t]]); } return [...on].map(([k, t]) => `${k}, on ${both(t)}`).join('. '); }
  const picked = p.crafts.filter((c) => kinds.includes(key(c))); return picked.length && !tool ? picked.join(' and ') : null;
}
const both = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0] || ''), usual = new Map();
function look() {
  const text = input.value.trim(), ask = read(text); if (craft) ask.kinds = [craft]; const asked = !!(ask.tool || ask.kinds.length || ask.names.length), hits = new Map(); for (const p of people) { const a = answer(p, ask); if (a !== null) hits.set(p.slug, a); }
  for (const r of $$('.who')) { const a = hits.get(r.dataset.slug), line = $('.for', r) || r.insertBefore(el('p', { className: 'for' }), r.lastElementChild); if (!usual.has(r)) usual.set(r, line.textContent); r.hidden = a === undefined; line.textContent = (asked && a) || usual.get(r); line.hidden = !line.textContent; line.classList.toggle('did', !!(asked && a)); }
  $('#none').hidden = hits.size > 0; $$('[data-craft]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.craft === craft)));
  const kind = [...new Set(ask.kinds)].length === 1 ? CRAFTS[ask.kinds[0]].name : '', what = [kind, ask.tool && (kind ? 'on ' : 'Worked on ') + TOOLS[ask.tool]].filter(Boolean).join(', ');
  if (!asked) say(''); else if (hits.size) say(what ? `${what}: ${count(hits.size).toLowerCase()}` : count(hits.size)); else say(what ? `${what}: no one yet. The first could be you.` : 'No one by that name yet.', seat());
  show(hits.size ? (p) => hits.has(p.slug) : null);
}
input.addEventListener('input', () => { craft = ''; look(); });
more.addEventListener('click', () => { const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', String(open)); more.textContent = open ? 'Fewer' : 'More'; $$('[data-craft]').forEach((b, i) => { b.hidden = !open && i >= FIRST && b.dataset.craft !== craft; }); });
$$('[data-craft]').forEach((b) => b.addEventListener('click', () => { craft = craft === b.dataset.craft ? '' : b.dataset.craft; const { tool } = read(input.value); input.value = tool ? TOOLS[tool] : ''; look(); }));
// Someone listed from their own account. They have no page of their own yet, so what they wrote is here.
function join(p) {
  const li = el('li', { className: 'who' }), did = p.made.length, says = [p.background, p.words].filter(Boolean).map((t) => el('p', { textContent: t, dir: 'auto' })), to = p.linkedin ? ['LinkedIn', p.linkedin] : p.github ? ['GitHub', 'https://github.com/' + p.github] : null, does = el('ul', { className: 'does' }), words = el('div');
  li.dataset.slug = p.slug; li.style.setProperty('--p', pair(p.colour).ground); li.style.setProperty('--q', pair(p.colour).thread); does.append(...p.crafts.map((c) => el('li', { textContent: c }))); words.append(el('h3', { textContent: p.name, dir: 'auto' }), does, ...says);
  words.style.textAlign = 'left'; li.append(words, el('p', { className: 'for', textContent: did ? `${did} ${did === 1 ? 'piece' : 'pieces'}, in ${both([...new Set(p.made.map((m) => TOOLS[m.tool]))])}` : '', hidden: !did })); if (to) li.append(el('a', { className: 'btn', textContent: to[0], href: to[1] })); $('#list').append(li);
}
try {
  people = (await (await fetch(new URL('../../data/weavers.json', import.meta.url))).json()).sort((a, b) => b.made.length - a.made.length);
  const first = people[0]; scarab = await portrait({ item: first, colour: first.colour, tap: () => { if (on && on.slug && on.page !== false) location.href = on.slug + '/'; } });
  on = first; if (input.value) look(); else show(null);
  const joined = await live(people); if (joined.length) { joined.forEach(join); people.push(...joined); if (input.value || craft) look(); else show(null); }
} catch (e) { console.warn('The scarab could not be drawn.', e); document.body.classList.add('still-page'); }
import('./tape.js').then((m) => m.tapes());
