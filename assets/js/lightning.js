const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const CATS = ['Home', 'Food', 'Transport', 'Family', 'Other'], NOTES = ['Pick a category to find its pattern.', 'One heavy day at the start, then quiet.', 'It more than doubles at weekends.', 'Steady all week, light on days off.', 'Fridays.', 'Small, and everywhere.'];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const days = Array.from({ length: 30 }, (_, d) => { const we = d % 7 === 5 || d % 7 === 6; return [d === 0 ? 14 : d % 9 === 4 ? 3 : 1, 2 + Math.floor(rnd() * 3) + (we ? 5 : 0), we ? 1 : 2 + Math.floor(rnd() * 2), d % 7 === 5 ? 6 : Math.floor(rnd() * 2), Math.floor(rnd() * 3)]; });
const sum = (a) => a.reduce((x, y) => x + y, 0), top = Math.max(...days.map(sum)); let pick = -1;
$('bars').innerHTML = days.map(() => '<div><i></i><i></i></div>').join('');
$('chips').innerHTML = CATS.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="false">${c}</button>`).join('');
function show() {
  $('label').textContent = pick < 0 ? 'Spent this month' : CATS[pick]; $('note').textContent = NOTES[pick + 1];
  $('total').textContent = (sum(days.map((d) => pick < 0 ? sum(d) : d[pick])) * 50).toLocaleString('en-US');
  [...$('bars').children].forEach((el, i) => { const all = sum(days[i]), on = pick < 0 ? all : days[i][pick]; el.children[0].style.height = (all - on) / top * 100 + '%'; el.children[1].style.height = on / top * 100 + '%'; });
  [...$('chips').children].forEach((b, i) => b.setAttribute('aria-pressed', i === pick));
}
$('chips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pick = pick === +b.dataset.i ? -1 : +b.dataset.i; show(); }); show();

const c = $('flow'), S = [[18, '#0C6038'], [11, '#1F5FD6'], [8, '#49A878'], [14, '#7FB6F2'], [5, '#9CCB5B']]; let seen = true, raf = 0;
function draw(ms) {
  const t = calm.matches ? 2 : ms / 1000, w = c.offsetWidth, h = c.offsetHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * d)) c.width = Math.round(w * d); if (c.height !== Math.round(h * d)) c.height = Math.round(h * d);
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  const N = 56, gap = h * 0.07, p = (h * 0.86 - gap * 4) / N; let i = 0, yy = h * 0.07;
  S.forEach(([n, col], s) => { x.strokeStyle = col; x.lineWidth = p * 0.5; const a = 0.12 + s * 0.04, b = 0.6 + s * 0.05;
    for (let j = 0; j < n; j++, i++) { const y1 = yy + (j + 0.5) * p, y0 = h / 2 + (i - N / 2) * p * 0.42; x.beginPath();
      for (let q = -0.01; q <= 1.02; q += 0.0125) { const e = Math.min(1, Math.max(0, (q - a) / (b - a))), k = e * e * e * (e * (e * 6 - 15) + 10); x.lineTo(q * w, y0 + (y1 - y0) * k + Math.sin(q * 7 + s + t * 0.6) * 6 * k); } x.stroke(); }
    yy += n * p + gap; });
  raf = seen && !calm.matches ? requestAnimationFrame(draw) : 0;
}
new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(draw); }).observe(c); addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(draw); });
