// A sample salary, woven. All of it looks like yours until what is already promised rolls up to its day, and what stays green is Safe to spend.
// It takes the first few out by itself, so the point lands without a tap.
import { startCloth } from './cloth.js';
import { MONEY, bands, salary } from './woven.js';
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const SAY = { Rent: 'Rent, due Sunday', Car: 'Car instalment', 'Your sister’s': 'Your sister’s, held for her', Food: 'Food until payday' }, TAKES = MONEY.map(([n, v], k) => ({ k, n, v })).slice(1).reverse(), BANK = MONEY.reduce((s, m) => s + m[1], 0), money = (v) => Math.round(v).toLocaleString('en-US');
const out = MONEY.map(() => false), gone = MONEY.map(() => 0), tags = MONEY.map(([n, v], k) => el('span', { className: k ? '' : 'mine' }, n, el('b', { textContent: money(v) }))); let shown = BANK, raf = 0, touched = false, patch = null, last = 0;
const keys = TAKES.map(({ k, n, v }) => { const b = el('button', { type: 'button', onclick: () => { touched = true; set(k, !out[k]); } }, el('span', { textContent: SAY[n] || n }), el('b', { textContent: money(v) })); b.setAttribute('aria-pressed', 'false'); b.dataset.k = k; return b; }); $('takes').replaceChildren(...keys); $('tiles').replaceChildren(...tags);
const left = () => BANK - MONEY.reduce((n, m, k) => n + (out[k] ? m[1] : 0), 0);
function tick(ms) {
  const dt = Math.min(0.05, (ms - last) / 1000), goal = left(); last = ms; let busy = false, moved = false;
  MONEY.forEach((_, k) => { const to = out[k] ? 1 : 0; if (gone[k] === to) return; moved = true; gone[k] = calm ? to : Math.abs(to - gone[k]) <= dt / 0.8 ? to : gone[k] + Math.sign(to - gone[k]) * (dt / 0.8); if (gone[k] !== to) busy = true; }); if (moved && patch) patch.set();
  if (shown !== goal) { shown = calm || Math.abs(goal - shown) < 40 ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 7)); $('sum').textContent = money(shown); busy = busy || shown !== goal; } raf = busy ? requestAnimationFrame(tick) : 0;
}
function set(k, on) {
  out[k] = on; const n = out.filter(Boolean).length, all = n === TAKES.length; keys.find((b) => +b.dataset.k === k).setAttribute('aria-pressed', String(on)); tags[k].classList.toggle('v', on); tags[0].classList.toggle('v', all);
  $('label').textContent = all ? 'Safe to spend today' : n ? 'Left so far' : 'Your bank says'; $('hint').textContent = all ? `Your bank says ${money(BANK)}. This is what’s really yours.` : 'Tap what’s already promised.'; $('again').hidden = !all; document.body.classList.toggle('done', all); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
}
$('again').addEventListener('click', () => { touched = true; TAKES.forEach(({ k }) => set(k, false)); keys[0].focus({ preventScroll: true }); });
try {
  const cloth = startCloth({ canvas: $('cloth'), calm }); patch = cloth.weave($('tiles'), (w, h) => salary(gone)(w, h), { order: (x, y) => x * 0.005 + y * 0.008, place: ({ w, h }, C) => bands(w, h).forEach((b, i) => { tags[i].style.left = (b.x * C).toFixed(1) + 'px'; tags[i].style.top = ((b.end + 2.6) * C).toFixed(1) + 'px'; }) }); cloth.start(); window.esf = cloth;
} catch (e) { console.warn('The cloth could not be drawn.', e); document.body.classList.add('still-page'); document.querySelector('.cloth').hidden = true; }
if (!calm) TAKES.slice(0, 3).forEach(({ k }, i) => setTimeout(() => { if (!touched) set(k, true); }, 2200 + i * 1500));
window.demo = { left, set };
