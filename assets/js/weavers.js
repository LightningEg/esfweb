// The weavers' page: everyone's name on the cloth, and a way to find yourself on it.
import { startCloth } from './cloth.js';
import { crowd } from './woven.js';
import { ME, TRY, woven, fold } from './people.js';
import { COLOURS, swatches } from './colours.js';
import { CRAFTS } from './crafts.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, input = $('#me'), found = $('#found');
const el = (name, props) => Object.assign(document.createElement(name), props); let people = [], craft = '', guest = null, match = null, patch = null;
const pieces = (n) => (n === 1 ? 'one piece' : n + ' pieces');
let colour = COLOURS[TRY.get().colour] ? TRY.get().colour : 'faience';
function say(text, ...acts) { found.hidden = !text; $('#pick').hidden = true; found.firstChild.textContent = text; found.lastChild.replaceChildren(...acts); }
function list() { let n = 0; for (const r of $$('.who')) { r.hidden = !!craft && !r.dataset.crafts.split(' ').includes(craft); n += !r.hidden; } $('#none').hidden = n > 0; $$('[data-craft]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.craft === craft))); }
const show = (m, g) => { match = m; guest = g; if (patch) patch.again(); };
function look() {
  const name = input.value.trim(), q = fold(name); $('.crafts').hidden = !!q; if (craft) { craft = ''; list(); }
  if (!q) { say(''); show(null, null); return; }
  const flat = (s) => fold(s || '').replace(/ /g, ''), hits = q.length < 2 ? [] : people.filter((p) => [p.name, p.github, p.cut && p.cut.replace('|', ' ')].some((s) => s && (fold(s).split(' ').some((w) => w.startsWith(q)) || flat(s).startsWith(flat(q)))));
  if (hits.length) {
    const p = hits[0], me = ME.get() === p.slug; show((i) => hits.some((h) => h.slug === i.slug), null);
    if (hits.length > 1) return say(`${hits.length} people. Keep typing.`);
    return say(me ? `That’s you, ${p.name}. ${p.made.length === 1 ? 'One piece' : p.made.length + ' pieces'} of this cloth.` : `${p.name} wove ${pieces(p.made.length)} of this cloth.`, ...(me ? [] : [el('button', { type: 'button', className: 'btn', textContent: 'That’s me', onclick: () => { ME.set(p.slug); look(); } })]), el('a', { className: me ? 'btn' : 'btn quiet', textContent: me ? 'Share my piece' : 'See the pieces', href: p.slug + '/' }));
  }
  if (q.length < 2) return say(''); say('It fits. Solve one problem and it stays lit.', el('a', { className: 'btn', textContent: 'Pick your first piece', href: 'https://lightningeg.com/forgeeks' })); $('#pick').hidden = false; show(null, { name, colour }); TRY.set({ name, colour });
}
input.addEventListener('input', look);
$('#pick').innerHTML = swatches('Your colour', colour); $$('[data-colour]').forEach((b) => b.addEventListener('click', () => { colour = b.dataset.colour; $$('[data-colour]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); look(); }));
$$('[data-craft]').forEach((b) => b.addEventListener('click', () => {
  craft = craft === b.dataset.craft ? '' : b.dataset.craft; input.value = ''; list(); const n = people.filter((p) => p.crafts.some((c) => c.toLowerCase() === craft)).length, name = craft && CRAFTS[craft].name;
  show(craft ? (i) => i.crafts.includes(craft) : null, null); say(!craft ? '' : n ? `${name}: ${n === 1 ? 'one person' : n + ' people'}.` : `${name}: no one yet. The first could be you.`);
}));
try {
  people = await (await fetch(new URL('../../data/weavers.json', import.meta.url))).json(); await Promise.race([document.fonts.load('700 60px Handjet'), new Promise((r) => setTimeout(r, 1500))]);
  const cloth = startCloth({ canvas: $('#cloth'), calm }), box = $('.names'), known = woven(people), links = known.map((p) => el('a', { href: p.slug + '/', ariaLabel: p.name })); box.append(...links); let plan = null, first = true;
  patch = cloth.weave(box, (w, h) => { plan = crowd(w, h, known.map((p) => ({ ...p, off: !!match && !match(p) })), guest); return plan.at; }, { order: (x, y, w, h) => (first ? Math.hypot(x, y) * 0.012 : Math.abs(x - w / 2) * 0.006 + y * 0.004), shown: () => { first = false; }, place: ({ w, h }, C) => crowd(w, h, known).all.forEach((r, i) => { links[i].style.cssText = `left:${r.x * C}px;top:${r.y * C}px;width:${r.w * C}px;height:${r.h * C}px`; }) });
  cloth.start(); window.esf = cloth; if (input.value) look();
} catch (e) { console.warn('The cloth could not be drawn.', e); document.body.classList.add('still-page'); $('.cloth').hidden = true; }
