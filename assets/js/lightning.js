// A sample balance, one tile for each 100 pounds. Take out what is already promised, and what stays is Safe to spend.
// It takes the first few out by itself, so the point lands without a tap.
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, BANK = 40000, TILE = 100;
const TAKES = [['Your sister’s, held for her', 6000, '#7FB6F2'], ['Rent, due Sunday', 9000, '#1F5FD6'], ['Car instalment', 5500, '#5B8DE8'], ['Gam’eya', 4000, '#49A878'], ['Food until payday', 6500, '#2E9AA8'], ['Emergency fund', 3000, '#8CCBB0']];
const out = TAKES.map(() => false), total = BANK / TILE, owner = []; TAKES.forEach(([, v], k) => { for (let i = 0; i < v / TILE; i++) owner.push(k); }); while (owner.length < total) owner.push(-1);
const now = new Float32Array(total), c = $('tiles'), x = c.getContext('2d'); let shown = BANK, raf = 0, touched = false, when = TAKES.map(() => -1e9), last = 0;
const left = () => BANK - TAKES.reduce((n, [, v], k) => n + (out[k] ? v : 0), 0), money = (v) => Math.round(v).toLocaleString('en-US');
$('takes').innerHTML = TAKES.map(([n, v, col], k) => `<button type="button" data-k="${k}" aria-pressed="false"><i style="background:${col}"></i><span>${n}</span><b>${money(v)}</b></button>`).join('');
function draw(ms) {
  const w = c.offsetWidth, h = c.offsetHeight, d = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  let cols = Math.max(1, Math.round(Math.sqrt(total * w / h))); while (Math.ceil(total / cols) * (w / cols) > h) cols++; const g = w / cols, all = out.every(Boolean), dt = Math.min(0.05, (ms - last) / 1000); last = ms; let busy = false;
  for (let i = 0; i < total; i++) {
    const k = owner[i], gone = k >= 0 && out[k], first = k < 0 ? 0 : TAKES.slice(0, k).reduce((n, t) => n + t[1] / TILE, 0), ready = calm || k < 0 || ms - when[k] > (i - first) * 5, to = gone ? 1 : k < 0 && all ? 2 : 0;
    if (ready && now[i] !== to) { now[i] = calm ? to : Math.abs(to - now[i]) < 0.02 ? to : now[i] + (to - now[i]) * (1 - Math.exp(-dt * 11)); } if (now[i] !== to) busy = true;
    const v = Math.min(1, now[i]), px = (i % cols + 0.5) * g, py = (Math.floor(i / cols) + 0.5) * g, turn = k < 0 ? 1 : Math.abs(1 - 2 * v), s = g * 0.86 * (k >= 0 && v > 0.5 ? 0.62 : 1);
    x.fillStyle = k >= 0 && v > 0.5 ? TAKES[k][2] : '#0C6038'; x.globalAlpha = k >= 0 && v > 0.5 ? 0.38 : 1; if (k < 0 && now[i] > 0) { x.fillStyle = `rgb(${12 + 142 * now[i] / 2},${96 + 108 * now[i] / 2},${56 - 4 * now[i] / 2})`; }
    x.beginPath(); x.roundRect(px - s * turn / 2, py - s / 2, s * turn, s, Math.min(s * 0.28, s * turn / 2)); x.fill();
  }
  x.globalAlpha = 1; const goal = left(); if (shown !== goal) { shown = calm || Math.abs(goal - shown) < 40 ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 7)); $('sum').textContent = money(shown); busy = busy || shown !== goal; } raf = busy ? requestAnimationFrame(draw) : 0;
}
const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
function set(k, on) {
  out[k] = on; when[k] = performance.now(); const n = out.filter(Boolean).length, all = n === TAKES.length; $('takes').children[k].setAttribute('aria-pressed', on);
  $('label').textContent = all ? 'Safe to spend today' : n ? 'Left so far' : 'Your bank says'; $('hint').textContent = all ? `Your bank says ${money(BANK)}. This is what’s really yours.` : 'Tap what’s already promised.'; $('again').hidden = !all; document.body.classList.toggle('done', all); kick();
}
$('takes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; touched = true; set(+b.dataset.k, !out[+b.dataset.k]); });
$('again').addEventListener('click', () => { touched = true; TAKES.forEach((_, k) => set(k, false)); $('takes').children[0].focus({ preventScroll: true }); });
addEventListener('resize', kick); kick();
if (!calm) [0, 1, 2].forEach((k) => setTimeout(() => { if (!touched) set(k, true); }, 1500 + k * 1500));
window.demo = { left, set };
