// The weavers' page: everyone who chose to be shown, each in their own two colours. An address ending in ?their-name opens one person.
import { portrait, bug, gate } from './portrait.js';
import { fold, ME } from './people.js';
import { CRAFTS, FIRST, icon } from './crafts.js';
import { live, page } from './live.js';
import { pair } from './colours.js';
import { TOOLS, logo } from './tools.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], input = $('#me'), found = $('#found'), more = $('#more'), list = $('#list'), one = $('#one');
const el = (n, p = {}, ...kids) => { const e = Object.assign(document.createElement(n), p); e.append(...kids); return e; }; let people = [], craft = '';
const art = (html) => { const e = el('span'); e.innerHTML = html; return e.firstChild; };
const IN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM2.8 9.8h4.4V21H2.8zM9.8 9.8H14v1.6c.6-1.1 2-2 4-2 3.5 0 4.2 2.3 4.2 5.4V21h-4.4v-5.5c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9.8z"/></svg>';
const HUB = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';

/* ---------- one person, drawn the same way everywhere ---------- */
// Each part of a name stays whole, so "El-Feki" never breaks at its hyphen.
const name = (p) => p.name.split(' ').flatMap((w, i) => [...(i ? [' '] : []), el('span', { textContent: w })]);
const wear = (e, p) => { const c = pair(p.colour); e.style.setProperty('--p', c.ground); e.style.setProperty('--q', c.thread); return e; };
function links(p) {
  const to = (what, href, svg, cls) => { const a = el('a', { className: cls, href, rel: 'me noopener' }, art(svg)); a.setAttribute('aria-label', `${p.name} on ${what}`); return a; }, box = el('div', { className: 'links' });
  if (/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\//.test(p.linkedin)) box.append(to('LinkedIn', p.linkedin, IN, 'ic')); if (p.github) box.append(to('GitHub', 'https://github.com/' + encodeURIComponent(p.github), HUB, 'ic line')); return box;
}
const says = (p) => [p.background, p.words].filter(Boolean).map((t) => el('p', { className: 'intro', textContent: t, dir: 'auto' })), kinds = (p) => el('ul', { className: 'kinds' }, ...p.crafts.map((c) => { const li = el('li', {}, el('span', { textContent: c })); li.insertAdjacentHTML('afterbegin', icon(c)); return li; }));
// On the list, every person has a gate of their own: the winged sun over it, their name, what they do, what we say they worked on, and two or three lines they wrote.
// A name is measured, so no word is ever cut.
const pen = el('canvas').getContext('2d'), CUT = '100px Marcellus, "Reem Kufi", serif', wide = (t) => Math.max(0.5, pen.measureText(t).width / 100);
function card(p, i) {
  const canvas = el('canvas'), tools = p.tools.filter((t) => TOOLS[t.tool]), about = p.background || p.words, box = el('div', { className: 'in' }, el('h2', { dir: 'auto' }, el('a', { href: page(p) }, ...name(p))), kinds(p));
  if (tools.length) box.append(el('div', { className: 'on' }, el('p', { textContent: 'Worked on' }), el('ul', {}, ...tools.map((t) => el('li', { className: t.did ? 'told' : '' }, logo(t.tool), el('b', { textContent: TOOLS[t.tool].name }), ...(t.did ? [el('span', { textContent: t.did, dir: 'auto' })] : []))))));
  // Only the person themselves sees the empty place for their words.
  if (about) box.append(el('p', { className: 'about', textContent: about, dir: 'auto' })); else if (ME.get() === p.slug) box.append(el('p', { className: 'about' }, el('a', { href: '../me/', textContent: 'Write two or three lines about yourself' })));
  box.append(links({ ...p, github: '' })); const li = wear(el('li', { className: 'face' }, canvas, box), p);
  li.style.setProperty('--all', wide(p.name)); li.style.setProperty('--long', Math.max(...p.name.split(' ').map(wide))); li.dataset.slug = p.slug; canvas.setAttribute('aria-hidden', 'true'); gate(canvas, p.colour, i * 0.09); return li;
}
// The tools come from whoever runs ESF, never from the person.
const given = (t) => el('li', { className: t.tool }, el('a', { href: `../${t.tool}/` }, logo(t.tool), el('b', { textContent: TOOLS[t.tool].name }), el('span', { textContent: t.did || 'See what it does', dir: 'auto' })));
function open(p) {
  document.title = `${p.name}, weaver at Egyptian Social Fabric`; $('#all').hidden = true; one.hidden = false; $('#meet').hidden = false; const canvas = el('canvas'), tools = p.tools.filter((t) => TOOLS[t.tool]), mine = ME.get() === p.slug; canvas.setAttribute('aria-hidden', 'true');
  const share = el('button', { type: 'button', className: 'btn', textContent: mine ? 'Share my page' : 'Share' }); share.addEventListener('click', () => pass(p, share, mine));
  one.append(wear(el('section', { className: 'pf' }, el('div', { className: 'art' }, canvas), el('div', { className: 'txt' }, el('h1', { dir: 'auto' }, ...name(p)), ...says(p), el('div', { className: 'row' }, kinds(p), links(p)), ...(mine ? [el('div', { className: 'acts' }, share, el('a', { className: 'btn quiet', textContent: 'Edit', href: '../me/' }))] : [])), ...(tools.length ? [el('ul', { className: 'work' }, ...tools.map(given))] : [])), p));
  if (p.made.length) one.append(wear(el('section', { className: 'done' }, el('h2', { textContent: 'Solved so far' }), el('ul', {}, ...p.made.filter((m) => TOOLS[m.tool]).map((m) => el('li', {}, el('a', { href: `../${m.tool}/` }, el('b', { textContent: m.problem || m.what, dir: 'auto' }), el('span', { textContent: `${m.what}, in ${TOOLS[m.tool].name}`, dir: 'auto' })))))), p));
  portrait(canvas, p.colour);
}
// Your own page, passed on: with a picture where the phone can send one, or the address copied.
async function pass(p, b, mine) {
  const c = el('canvas', { width: 1080, height: 1350 }), g = c.getContext('2d'), d = pair(p.colour), url = page(p), line = (t, y, size, max) => { g.font = `${size}px Marcellus, "Reem Kufi", serif`; while (g.measureText(t).width > max) g.font = `${size -= 2}px Marcellus, "Reem Kufi", serif`; g.fillText(t, 540, y); };
  g.fillStyle = d.ground; g.fillRect(0, 0, 1080, 1350); bug(g, { x: 540, y: 500, size: 900, colour: p.colour }); g.fillStyle = d.thread; g.textAlign = 'center'; line(p.name, 1130, 110, 960); line('egyptiansocialfabric.com', 1260, 40, 960);
  try { const blob = await new Promise((r) => c.toBlob(r, 'image/png')), file = new File([blob], p.slug + '.png', { type: 'image/png' }), data = { text: (mine ? 'Here is my place in the Egyptian Social Fabric. ' : `${p.name}, at the Egyptian Social Fabric. `) + url }; if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ ...data, files: [file] }); await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } catch (e) { if (e.name !== 'AbortError') b.textContent = 'Copy the address above'; }
}

/* ---------- finding someone ---------- */
// What a question means. "who designed Lightning" is a tool and a kind of work; the small words around them say nothing.
const count = (n) => (n === 1 ? 'one person' : n + ' people');
function say(text, write) { found.hidden = !text; found.firstChild.textContent = text; found.lastChild.replaceChildren(...(write ? [el('a', { className: 'btn', textContent: 'Email us', href: $('.join .btn').href })] : [])); }
const SMALL = new Set('who what did do does done made make makes making worked works work working on in at by the a an of for is was with whoever people person someone anyone behind app tool and to مين اللي عمل عملت عملوا في على علي بتاع بتاعة ال من شغل اشتغل البرنامج'.split(' ').map(fold));
const ALSO = { lightning: ['lightning', 'لايتننج', 'لايتنينج'], align: ['align', 'ألاين', 'الاين'] };
const starts = (text, q) => fold(text).split(/[ /]/).some((w) => w.startsWith(q)), key = (c) => c.toLowerCase(), bare = (w) => w.replace(/^ال(?=..)/, '');
const about = (w) => { const all = Object.keys(CRAFTS), whole = all.filter((k) => key(CRAFTS[k].name) === w || fold(CRAFTS[k].also).split(' ').some((v) => v === w || bare(v) === bare(w))); return whole.length ? whole : w.length > 2 ? all.filter((k) => starts(CRAFTS[k].name, w) || starts(CRAFTS[k].also, w) || starts(CRAFTS[k].also, bare(w))) : []; };
const called = (p, w) => [p.name, p.github].some((s) => s && starts(s, w));
function read(text) {
  const words = fold(text).replace(/[?؟.,!]/g, ' ').split(' ').filter((w) => w && !SMALL.has(w)), ask = { tool: '', kinds: [], names: [] };
  for (const w of words) { const t = Object.keys(ALSO).find((k) => ALSO[k].some((n) => w.length > 2 && fold(n).startsWith(w))), k = about(w); if (t) ask.tool = t; else if (k.length && !people.some((p) => called(p, w))) ask.kinds.push(...k); else ask.names.push(w); }
  if (ask.tool || ask.kinds.length) ask.names = ask.names.filter((w) => people.some((p) => called(p, w))); return ask; // a word nobody is called says nothing, once the rest of the question is clear
}
const fits = (p, { tool, kinds, names }) => names.every((w) => called(p, w)) && (!tool || p.tools.some((t) => t.tool === tool)) && (!kinds.length || p.crafts.some((c) => kinds.includes(key(c))));
function look() {
  const ask = read(input.value.trim()); if (craft) ask.kinds = [craft]; const asked = !!(ask.tool || ask.kinds.length || ask.names.length), hits = people.filter((p) => fits(p, ask)), on = new Set(hits.map((p) => p.slug));
  for (const li of list.children) li.hidden = !on.has(li.dataset.slug); $$('[data-craft]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.craft === craft)));
  const kind = new Set(ask.kinds).size === 1 ? CRAFTS[ask.kinds[0]].name : '', what = [kind, ask.tool && (kind ? 'on ' : 'Worked on ') + TOOLS[ask.tool].name].filter(Boolean).join(', ');
  if (!asked) say(''); else if (hits.length) say(what ? `${what}: ${count(hits.length)}` : count(hits.length).replace(/^o/, 'O')); else say(what ? `${what}: no one yet. The first could be you.` : 'No one by that name yet.', true);
}
input.addEventListener('input', () => { craft = ''; look(); });
more.addEventListener('click', () => { const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', String(open)); more.textContent = open ? 'Fewer' : 'More'; $$('[data-craft]').forEach((b, i) => { b.hidden = !open && i >= FIRST && b.dataset.craft !== craft; }); });
$$('[data-craft]').forEach((b) => b.addEventListener('click', () => { craft = craft === b.dataset.craft ? '' : b.dataset.craft; const { tool } = read(input.value); input.value = tool ? TOOLS[tool].name : ''; look(); }));

const slug = location.search.slice(1).split(/[&=]/)[0];
try {
  people = await live(); const p = slug && people.find((x) => x.slug === slug);
  if (p) open(p); else { if (slug) history.replaceState(null, '', location.pathname); await Promise.all([document.fonts.load(CUT), document.fonts.load(CUT, 'محمد')]).catch(() => {}); pen.font = CUT; list.append(...people.map(card)); const many = people.length > 6; list.classList.toggle('many', many); input.hidden = $('.crafts').hidden = !many; $('#none').hidden = people.length > 0; look(); }
} catch (e) { console.warn('The weavers could not be loaded.', e); $('#none').hidden = false; $('#none').textContent = 'We couldn’t load the weavers. Check your connection and reload the page.'; }
