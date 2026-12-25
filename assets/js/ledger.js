// Lightning's scene, playable in any box: a bank message logs itself, lands in the month, and opens to the investments by risk.
import { CREAM, INK, NILE, GOLD, ROSE, HEAD, lerp, io, back, span, blend, words, box, mark, wipe } from './paint.js';
const { min, max, floor, round } = Math;
const SPENT = [['Home', 9500], ['Groceries', 5600], ['Transport', 2900], ['Eating out', 2100], ['Other', 1700]], NEW = 640;
const RISK = [['High risk', 'Stocks', 20, 26, '#08744A', CREAM], ['Medium risk', 'Gold and funds', 30, 28, '#D9A441', INK], ['Low risk', 'Certificates and deposits', 50, 46, '#00907F', CREAM]];
const money = (n) => round(n).toLocaleString('en-US'), grounds = [NILE, CREAM, NILE], cardH = 312, DOWN = 14;
const BEAT = 1.35, HOLD = { card: [3.4, 1.9], full: [5.4, 4.2] };

export function ledger(calm, { full = false } = {}) {
  const cardX = full ? 350 : 296, hold = HOLD[full ? 'full' : 'card']; let c, beat = 0, aim = 0, t = 0, intro = 1, auto = true, told = () => {};
  const local = (R, w, h, fn, most = 1.9) => { const s = min(most, R.w / w, R.h / h); c.save(); c.translate(R.x + (R.w - w * s) / 2, R.y + (R.h - h * s) / 2); c.scale(s, s); fn(s); c.restore(); };
  const ground = (W, H, fill) => { c.fillStyle = fill; c.fillRect(0, 0, W, H); };
  const rowAt = (y, name, sub, sum, fill, ink) => { box(c, 0, y, cardX, 56, fill, 6); words(c, name, 16, y + 25, { size: 16.5, weight: 600, fill: ink }); words(c, sub, 16, y + 44, { size: 13.5, fill: ink, alpha: 0.85 }); words(c, sum, cardX - 16, y + 35, { size: 20, weight: 600, fill: ink, align: 'right' }); };
  function logged(t, leave) {
    const come = back(span(t, 0.1, 0.65)), k = io(span(t, 2.45, 3.1)), lift = -40 * k, dark = '#1B3C63';
    rowAt(152 + lift, 'Taxi', 'Transport', '−90', dark, CREAM); rowAt(216 + lift, 'Salary', 'Income', '+40,000', dark, CREAM);
     const y = lerp(-560 * (1 - come), 88 + lift, k), h = lerp(108, 56, k);
    if (k < 1) { c.fillStyle = CREAM; c.beginPath(); c.moveTo(30, y + h - 4); c.lineTo(66, y + h - 4); c.lineTo(34, y + h + 24 * (1 - k)); c.fill(); } box(c, 0, y, cardX, h, CREAM, lerp(20, 6, k));
    const a = 1 - span(k, 0, 0.35); words(c, 'Your bank, now', 20, y + 29, { size: 13.5, fill: INK, alpha: a * 0.8 }); words(c, 'You paid EGP 640.00', 20, y + 58, { size: 20, weight: 600, fill: INK, alpha: a }); words(c, 'at Zamalek Market.', 20, y + 84, { size: 18, fill: INK, alpha: a });
    const b = span(k, 0.6, 1); words(c, 'Zamalek Market', 16, y + 25, { size: 16.5, weight: 600, fill: INK, alpha: b }); words(c, 'Groceries', 16, y + 44, { size: 13.5, fill: INK, alpha: b * 0.85 }); words(c, '−640', cardX - 16, y + 35, { size: 20, weight: 600, fill: '#C93D72', align: 'right', alpha: b });
  }
  const barX = 98, unit = (cardX - 174) / 9500, rowY = (i) => 72 + i * 49;
  function spent(g, t) {
    const land = span(g, 0.78, 1), all = SPENT.reduce((n, [, v]) => n + v, 0) + NEW * land, on = span(g, 0.4, 0.7); if (g <= 0.3) return;
    words(c, 'Spent this month', 0, 14, { size: 14.5, weight: 600, fill: INK, alpha: on }); words(c, 'EGP ' + money(all), 0, 53, { size: 40, face: HEAD, weight: 400, fill: INK, alpha: on });
    SPENT.forEach(([name, v], i) => { const k = back(span(g, 0.36 + i * 0.06, 0.7 + i * 0.06)), y = rowY(i), now = v + (i === 1 ? NEW * land : 0); words(c, name, 0, y + 21, { size: 15.5, weight: 600, fill: INK, alpha: on }); box(c, barX, y, (v + (i === 1 && land >= 1 ? NEW : 0)) * unit * k, 32, i === 1 ? ROSE : ROSE); words(c, money(now), cardX, y + 22, { size: 17, weight: 600, fill: INK, align: 'right', alpha: on }); });
    if (g < 1) return; const s = 1 - span(t, 0, 0.5); if (s > 0) box(c, barX + SPENT[1][1] * unit, rowY(1), NEW * unit, 32, blend(ROSE, INK, s));
  }
  // The new line leaves the list and lands on its bar.
  function drop(g) { const a = io(span(g, 0.02, 0.36)), b = io(span(g, 0.4, 0.8)), y = lerp(48 + DOWN, 20, a), w = lerp(cardX, NEW * unit, b), x = lerp(0, barX + SPENT[1][1] * unit, b); if (g >= 1) return; box(c, x - 3, lerp(y, rowY(1), b) - 3, w + 6, lerp(56, 32, b) + 6, INK, lerp(8, 1, b)); box(c, x, lerp(y, rowY(1), b), w, lerp(56, 32, b), CREAM, lerp(6, 0, b)); const s = 1 - span(b, 0, 0.3); words(c, 'Zamalek Market', 16, y + 34, { size: 16.5, weight: 600, fill: INK, alpha: s }); words(c, '−640', cardX - 16, y + 35, { size: 20, weight: 600, fill: '#C93D72', align: 'right', alpha: s }); }
  function risks(g, t) {
    const top = 46, all = cardH - top, m = io(span(t, 1.5, 2.5)); let y = top;
    RISK.forEach(([name, own, was, now, fill, ink], i) => { const share = lerp(was, now, m), h = all * share / 100, k = back(span(g, 0.36 + (2 - i) * 0.14, 0.72 + (2 - i) * 0.14)), Y = y + (1 - k) * 420; y += h; if (k <= 0) return; box(c, -4, Y, cardX + 8, h + 1, INK); box(c, 0, Y + 2, cardX, h - 2, fill);
      const mid = Y + h / 2; if (i) { words(c, name, 16, mid - 2, { size: 17, weight: 600, fill: ink }); words(c, own, 16, mid + 17, { size: 14, fill: ink }); } else { const long = words(c, name, 16, Y + 32, { size: 17, weight: 600, fill: ink }); words(c, own, 26 + long, Y + 32, { size: 14, fill: ink }); } words(c, round(share) + '%', cardX - 16, mid + 12, { size: 35, face: HEAD, weight: 400, fill: ink, align: 'right' }); });
    // the share they said they wanted, and how far it has moved from it
    if (m > 0 || t > 0.7) { const a = span(t, 0.7, 1.1), ty = top + all * RISK[0][2] / 100; c.save(); c.globalAlpha = a; c.strokeStyle = CREAM; c.lineWidth = 3; c.setLineDash([9, 7]); c.beginPath(); c.moveTo(-12, ty); c.lineTo(cardX + 12, ty); c.stroke(); c.restore(); words(c, 'Your target for high risk: 20%', 0, 14, { size: 14.5, weight: 600, fill: CREAM, alpha: a }); words(c, 'Stocks went up. You’re 6 points over.', 0, 34, { size: 14.5, fill: GOLD, weight: 600, alpha: span(m, 0.7, 1) }); }
  }
  function lightning(W, H, R, beat, t) {
    const i = min(2, floor(beat)), g = beat - i; ground(W, H, grounds[i]);
    const paint = (j, leave, g_, tt) => local(R, cardX, cardH, () => { if (j === 0) { c.translate(0, DOWN); logged(tt, leave); } else if (j === 1) spent(g_, tt); else risks(g_, tt); });
    paint(i, g, 1, g ? 99 : t); if (g > 0) { wipe(c, W, H, span(g, 0, 0.62), grounds[i + 1]); paint(i + 1, 0, g, 0); if (!i) local(R, cardX, cardH, () => drop(g)); }
  }
  // The logo's two leaves come in from either side, meet, and shrink into the name at the top.
  function open(W, H, logo) {
    ground(W, H, NILE); const meet = back(span(intro, 0.08, 0.5)), m = io(span(intro, 0.62, 0.98)), big = min(H * 0.42, W * 0.7, 420), h = lerp(big, logo.h * 0.972, m), way = (1 - meet) * (W * 0.5 + big);
    mark(c, lerp(W / 2, logo.x + logo.h * 0.361, m), lerp(H * 0.46, logo.y + logo.h / 2, m), h, [way, -way * 0.485]);
  }
  const go = (n) => { aim = n; told(aim, beat); };
  return {
    logo: null, tell: (fn) => { told = fn; }, go: (n) => { auto = n === 0; if (n === aim) { t = 0; if (n) beat = n - 0.999; } go(n); },
    get ground() { return grounds[round(beat)]; }, get dark() { return round(beat) === 1; }, get opening() { return intro < 1; }, get done() { return beat === 2 && t > 2.6; },
    // Waiting for its turn: the message has just arrived.
    rest() { beat = aim = calm ? 2 : 0; t = calm ? 99 : 1; intro = 1; auto = true; told(aim, beat); },
    begin() { if (calm) return this.rest(); beat = aim = 0; t = 0; intro = full ? 0 : 1; auto = true; told(aim, beat); },
    jump(b, at = 5) { beat = b; aim = round(b); t = at; intro = 1; told(aim, beat); },
    move(dt) {
      if (intro < 1) { intro = min(1, intro + dt / 1.7); return; }
      if (beat !== aim) { const v = dt / BEAT; beat = calm ? aim : aim > beat ? min(aim, beat + v) : max(aim, beat - v * 1.4); t = calm && beat === aim ? 99 : 0; told(aim, beat); }
      else { t += dt; if (!calm && auto && aim < 2 && t > hold[aim]) go(aim + 1); }
    },
    draw(ctx, W, H, R) { c = ctx; if (intro < 1 && this.logo) open(W, H, this.logo); else lightning(W, H, R, beat, t); }
  };
}
