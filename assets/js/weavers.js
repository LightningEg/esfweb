// The weavers' page: everyone's name on the wall, and a way to find yourself on it.
import { startWall } from './wall.js';
import { ME, piecesOf, labeller, fold } from './people.js';
import { CRAFTS } from './crafts.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tag = $('#tag'), input = $('#me'), found = $('#found'), panel = $('.panel');
const el = (name, props) => Object.assign(document.createElement(name), props); let people = [], wall = null, craft = '';
const pieces = (n) => (n === 1 ? 'one piece' : n + ' pieces');
function say(text, ...acts) { found.hidden = !text; found.firstChild.textContent = text; found.lastChild.replaceChildren(...acts); }
function list() { let n = 0; for (const r of $$('.who')) { r.hidden = !!craft && !r.dataset.crafts.split(' ').includes(craft); n += !r.hidden; } $('#none').hidden = n > 0; $$('[data-craft]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.craft === craft))); }
function look() {
  const name = input.value.trim(), q = fold(name); if (craft) { craft = ''; list(); }
  if (!q) { say(''); return wall && wall.find(null); }
  const flat = (s) => fold(s || '').replace(/ /g, ''), hits = q.length < 2 ? [] : people.filter((p) => [p.name, p.github, p.cut && p.cut.replace('|', ' ')].some((s) => s && (fold(s).split(' ').some((w) => w.startsWith(q)) || flat(s).startsWith(flat(q)))));
  if (hits.length) {
    const p = hits[0], me = ME.get() === p.slug; if (wall) wall.find((i) => hits.some((h) => h.slug === i.slug));
    if (hits.length > 1) return say(`${hits.length} people. Keep typing.`);
    return say(me ? `That’s you, ${p.name}. ${p.made.length === 1 ? 'One piece' : p.made.length + ' pieces'} of this wall.` : `${p.name} wove ${pieces(p.made.length)} of this wall.`, ...(me ? [] : [el('button', { type: 'button', className: 'btn', textContent: 'That’s me', onclick: () => { ME.set(p.slug); if (wall) wall.me(p.slug); look(); } })]), el('a', { className: me ? 'btn' : 'btn quiet', textContent: me ? 'Share my piece' : 'See the pieces', href: p.slug + '/' }));
  }
  if (wall) wall.find(null, name); say('Your name fits. Solve one problem and it stays.', el('a', { className: 'btn', textContent: 'Pick your first piece', href: 'https://lightningeg.com/forgeeks' }));
}
input.addEventListener('input', look);
$$('[data-craft]').forEach((b) => b.addEventListener('click', () => {
  craft = craft === b.dataset.craft ? '' : b.dataset.craft; input.value = ''; list(); const n = people.filter((p) => p.crafts.some((c) => c.toLowerCase() === craft)).length, name = craft && CRAFTS[craft].name;
  if (wall) wall.find(craft ? (i) => i.craft === craft : null); say(!craft ? '' : n ? `${name}: ${n === 1 ? 'one person' : n + ' people'}.` : `${name}: no one yet. The first could be you.`);
}));
try {
  people = await (await fetch(new URL('../../data/weavers.json', import.meta.url))).json(); await Promise.race([document.fonts.load('700 60px Handjet'), new Promise((r) => setTimeout(r, 1500))]);
  wall = await startWall({ canvas: $('#wall'), host: $('#first'), pieces: piecesOf(people), all: true, floor: panel.offsetHeight, calm, me: ME.get(), onSay: (item, at) => { if (item.yours) return input.focus(); labeller(tag, '', () => panel.getBoundingClientRect().top)(item, at); }, onHush: () => tag.classList.remove('v') }); window.esf = wall; if (input.value) look();
} catch (e) { console.warn('The wall could not be drawn.', e); document.body.classList.add('still-page'); $('#wall').hidden = true; }
