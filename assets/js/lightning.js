// A sample salary, painted as strips. All of it looks like yours until what is already promised slides out, and what stays gold is Safe to spend.
// It takes the first few out by itself, so the point lands without a tap.
const MONEY = [['Yours', 6000], ['Emergency fund', 3000], ['Food', 6500], ['Your sister’s', 6000], ['Gam’eya', 4000], ['Car', 5500], ['Rent', 9000]];
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const SAY = { Rent: 'Rent, due Sunday', Car: 'Car instalment', 'Your sister’s': 'Your sister’s, held for her', Food: 'Food until payday' }, TAKES = MONEY.map(([n, v], k) => ({ k, n, v })).slice(1).reverse(), BANK = MONEY.reduce((s, m) => s + m[1], 0), money = (v) => Math.round(v).toLocaleString('en-US');
const out = MONEY.map(() => false), strips = MONEY.map(([n, v]) => { const e = el('span', {}, n, el('b', { textContent: money(v) })); e.style.setProperty('--v', v); return e; }); let shown = BANK, raf = 0, touched = false, last = 0;
const keys = TAKES.map(({ k, n, v }) => { const b = el('button', { type: 'button', onclick: () => { touched = true; set(k, !out[k]); } }, el('span', { textContent: SAY[n] || n }), el('b', { textContent: money(v) })); b.setAttribute('aria-pressed', 'false'); b.dataset.k = k; return b; }); $('takes').replaceChildren(...keys); $('tiles').replaceChildren(...strips);
const left = () => BANK - MONEY.reduce((n, m, k) => n + (out[k] ? m[1] : 0), 0);
function tick(ms) { const dt = Math.min(0.05, (ms - last) / 1000), goal = left(); last = ms; shown = calm || Math.abs(goal - shown) < 40 ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 7)); $('sum').textContent = money(shown); raf = shown === goal ? 0 : requestAnimationFrame(tick); }
function set(k, on) {
  out[k] = on; const n = out.filter(Boolean).length, all = n === TAKES.length; keys.find((b) => +b.dataset.k === k).setAttribute('aria-pressed', String(on)); strips[k].classList.toggle('gone', on);
  $('label').textContent = all ? 'Safe to spend today' : n ? 'Left so far' : 'Your bank says'; $('hint').textContent = all ? `Your bank says ${money(BANK)}. This is what’s really yours.` : 'Tap what’s already promised.'; $('again').hidden = !all; document.body.classList.toggle('done', all); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
}
$('again').addEventListener('click', () => { touched = true; TAKES.forEach(({ k }) => set(k, false)); keys[0].focus({ preventScroll: true }); });
if (!calm) TAKES.slice(0, 3).forEach(({ k }, i) => setTimeout(() => { if (!touched) set(k, true); }, 1800 + i * 1300));
