// The homepage's painting: five scenes on one wall, and how each one turns into the next.
// draw() is given where we are (1.4 is on the way from the second scene to the third) and paints exactly that, so it can go back as well.
import { RED, BLUE, TEAL, GOLD, CREAM, INK, GREEN, HEAD, ARAB, BODY, clamp, lerp, io, out, back, span, blend, words, box, sun, scarab, ring, bolt, CRACK, wipe, cloth, rows, swept } from './paint.js';
import { pair } from './colours.js';
const { min, max, exp, floor, round } = Math;
export const FOUR = [[BLUE, CREAM], [TEAL, INK], [GOLD, INK], [RED, CREAM]], STRIPS = [BLUE, TEAL, GOLD, RED];
export const GROUNDS = [RED, RED, [GREEN, GOLD, BLUE], CREAM, RED];
export const SPENT = [['Home', 9500], ['Groceries', 5600], ['Transport', 2900], ['Eating out', 2100], ['Other', 1700]], NEW = 640;
export const RISK = [['High risk', 'Stocks', 20, 26, RED, CREAM], ['Medium risk', 'Gold and funds', 30, 28, GOLD, INK], ['Low risk', 'Certificates and deposits', 50, 46, TEAL, INK]];
const money = (n) => round(n).toLocaleString('en-US'), bell = (x) => exp(-x * x);

// Everything on the four bands: sizes shared by the painting and by the brush that lays it down.
export function bands(W, H) { const wide = W >= 900, head = wide ? min(170, H * 0.2) : W >= 600 ? 124 : 112, h = clamp((H - head) * (wide ? 0.19 : 0.205), 92, 190); return { wide, head, h, foot: head + h * 4 }; }

// A person's scarab holding their name.
export function person(c, R, { name, colour, open = 1, k = 1, lift = null, long = 0 }) {
  const p = pair(colour), h = clamp(R.h * 0.24, 46, 120), size = min(R.w * 0.94, (R.h - h * 0.42) * 0.97), x = R.x + R.w / 2, y = R.y + size * 0.52, w = clamp(long || (name.length * 0.36 + 1.5) * h, h * 2.6, R.w - h * 0.5);
  if (k <= 0) return; scarab(c, { x, y: y + (1 - out(k)) * R.h * 0.3, size: size * back(span(k, 0, 0.45)), open: open * clamp(k * 1.6 - 0.6), feathers: [p.thread, p.ground, CREAM, GOLD], shell: p.ground, lift });
  ring(c, { x, y: R.y + R.h - h * 0.62, w, h, name, fill: p.ground, text: p.thread, edge: GOLD, k: io(span(k, 0.35, 1)), alpha: span(k, 0.7, 1) });
}
export const ripple = (t, start = 5, every = 7) => { if (t < start) return null; const u = ((t - start) % every) / 1.3; return u > 1.8 ? null : (v) => 0.12 * bell((u - 0.4 - v) * 3.4); };

export function wall(c) {
  const ground = (W, H, fill) => { c.fillStyle = fill; c.fillRect(0, 0, W, H); };
  const local = (R, w, h, fn, most = 1.9) => { const s = min(most, R.w / w, R.h / h); c.save(); c.translate(R.x + (R.w - w * s) / 2, R.y + (R.h - h * s) / 2); c.scale(s, s); fn(s); c.restore(); };

  /* the opening: the sun comes up, and the scarab opens under it, a feather at a time */
  const place = (R) => { const size = min(R.w * 0.95, R.h * 0.94, 760); return { size, x: R.x + R.w / 2, y: R.y + R.h / 2 + size * 0.01 }; };
  function opening(W, H, R, t, f = 0) {
    ground(W, H, RED); const p = place(R), up = out(span(t, 0.05, 0.9)), go = io(span(f, 0.04, 0.3)), open = span(t, 0.65, 2.3) * (1 - span(f, 0, 0.26));
    scarab(c, { ...p, y: p.y + (1 - up) * H * 0.7 + go * H * 0.42, open, lift: f ? null : ripple(t), disc: f === 0, spin: (1 - out(span(t, 0, 1.6))) * -3 });
  }

  /* the promises: the sun rolls across, and leaves a band behind it each time */
  function promises(W, H, k, q) {
    const { wide, head, h, foot } = bands(W, H), gut = wide ? max(48, W * 0.04) : 20; cloth(c, 0, foot - 1, W, H - foot + 2, wide ? W / 18 : W / 8, q, STRIPS);
    rows(4, k, W, h / 2, (i, p, x) => {
      const y = head + i * h, [fill, ink] = FOUR[i], [en, ar, say] = TEXT[i]; c.save(); c.beginPath(); c.rect(0, y, W, h + 1); c.clip(); swept(c, i, x, y, h + 1, W, h / 2); c.fillStyle = fill; c.fill(); c.clip();
      if (wide) { const size = min(h * 0.42, W * 0.05), b = y + h * 0.5 + size * 0.32; words(c, en, gut, b, { size, face: HEAD, weight: 400, fill: ink }); words(c, say, W * 0.32, y + h * 0.5 + 7, { size: clamp(W * 0.0148, 17, 24), fill: ink, fit: W * 0.37 }); words(c, ar, W - gut, b, { size, face: ARAB, weight: 600, fill: ink, align: 'right', rtl: true }); }
      else { let size = min(h * 0.33, W * 0.1); c.font = `400 ${size}px ${HEAD}`; const one = c.measureText(en).width; c.font = `600 ${size * 0.92}px ${ARAB}`; size *= min(1, (W - gut * 2 - 14) / (one + c.measureText(ar).width)); const b = y + h * 0.5; words(c, en, gut, b, { size, face: HEAD, weight: 400, fill: ink }); words(c, ar, W - gut, b, { size: size * 0.92, face: ARAB, weight: 600, fill: ink, align: 'right', rtl: true }); words(c, say, gut, y + h * 0.5 + max(24, h * 0.24), { size: 15.5, fill: ink, fit: W - gut * 2 }); }
      c.restore(); if (p < 1) sun(c, x, y + h / 2, h * 0.47, (i % 2 ? -1 : 1) * x / (h * 0.47));
    });
  }
  function toPromises(W, H, R, t, f) {
    opening(W, H, R, t, max(0.0001, f)); const p = place(R), { head, h } = bands(W, H), a = io(span(f, 0.02, 0.24)), k = span(f, 0.24, 0.84);
    promises(W, H, k, span(f, 0.66, 1)); if (k <= 0) sun(c, lerp(p.x, -h / 2, a), lerp(p.y - p.size * 0.347, head + h / 2, a) - Math.sin(a * Math.PI) * H * 0.03, lerp(p.size * 0.171, h * 0.47, a), -a * 5);
  }

  /* Lightning: one screen that changes in place. beat 0: the message is logged. 1: where it all goes. 2: the investments, by risk */
  const grounds = GROUNDS[2], cardX = 350, cardH = 312, DOWN = 38;
  const rowAt = (y, name, sub, sum, fill, ink) => { box(c, 0, y, cardX, 56, fill, 6); words(c, name, 16, y + 25, { size: 16.5, weight: 600, fill: ink }); words(c, sub, 16, y + 44, { size: 13.5, fill: ink, alpha: 0.85 }); words(c, sum, cardX - 16, y + 35, { size: 20, weight: 600, fill: ink, align: 'right' }); };
  function logged(t, leave) {
    const come = back(span(t, 0.1, 0.65)), hit = span(t, 2.25, 2.5), k = io(span(t, 2.45, 3.1)), lift = -40 * k, dark = '#0A5F51';
    rowAt(152 + lift, 'Taxi', 'Transport', '−90', dark, CREAM); rowAt(216 + lift, 'Salary', 'Income', '+40,000', dark, CREAM);
    if (t < 0.1) return { x: 300, y: -52, h: 96 }; if (leave > 0) return null; const y = lerp(-320 * (1 - come), 88 + lift, k), h = lerp(108, 56, k);
    if (k < 1) { c.fillStyle = CREAM; c.beginPath(); c.moveTo(30, y + h - 4); c.lineTo(66, y + h - 4); c.lineTo(34, y + h + 24 * (1 - k)); c.fill(); } box(c, 0, y, cardX, h, CREAM, lerp(20, 6, k));
    const a = 1 - span(k, 0, 0.35); words(c, 'Your bank, now', 20, y + 29, { size: 13.5, fill: INK, alpha: a * 0.8 }); words(c, 'You paid EGP 640.00', 20, y + 58, { size: 20, weight: 600, fill: INK, alpha: a }); words(c, 'at Zamalek Market.', 20, y + 84, { size: 18, fill: INK, alpha: a });
    const b = span(k, 0.6, 1); words(c, 'Zamalek Market', 16, y + 25, { size: 16.5, weight: 600, fill: INK, alpha: b }); words(c, 'Groceries', 16, y + 44, { size: 13.5, fill: INK, alpha: b * 0.85 }); words(c, '−640', cardX - 16, y + 35, { size: 20, weight: 600, fill: RED, align: 'right', alpha: b });
    const down = io(hit) * (1 - io(span(t, 2.55, 3.1))); return { x: lerp(300, 190, down), y: lerp(-52, -34, down) + lift * 0.4, h: lerp(96, 190, down) };
  }
  const barX = 98, unit = 176 / 9500, rowY = (i) => 72 + i * 49;
  function spent(g, t) {
    const land = span(g, 0.78, 1), all = SPENT.reduce((n, [, v]) => n + v, 0) + NEW * land, on = span(g, 0.4, 0.7); if (g <= 0.3) return;
    words(c, 'Spent this month', 0, 14, { size: 14.5, weight: 600, fill: INK, alpha: on }); words(c, 'EGP ' + money(all), 0, 53, { size: 40, face: HEAD, weight: 400, fill: INK, alpha: on });
    SPENT.forEach(([name, v], i) => { const k = back(span(g, 0.36 + i * 0.06, 0.7 + i * 0.06)), y = rowY(i), now = v + (i === 1 ? NEW * land : 0); words(c, name, 0, y + 21, { size: 15.5, weight: 600, fill: INK, alpha: on }); box(c, barX, y, (v + (i === 1 && land >= 1 ? NEW : 0)) * unit * k, 32, i === 1 ? RED : BLUE); words(c, money(now), cardX, y + 22, { size: 17, weight: 600, fill: INK, align: 'right', alpha: on }); });
    if (g < 1) return; const s = 1 - span(t, 0, 0.5); if (s > 0) box(c, barX + SPENT[1][1] * unit, rowY(1), NEW * unit, 32, blend(RED, CREAM, s));
  }
  // The new line leaves the list and lands on its bar.
  function drop(g) { const a = io(span(g, 0.02, 0.36)), b = io(span(g, 0.4, 0.8)), y = lerp(48 + DOWN, 20, a), w = lerp(cardX, NEW * unit, b), x = lerp(0, barX + SPENT[1][1] * unit, b); if (g >= 1) return; box(c, x - 3, lerp(y, rowY(1), b) - 3, w + 6, lerp(56, 32, b) + 6, INK, lerp(8, 1, b)); box(c, x, lerp(y, rowY(1), b), w, lerp(56, 32, b), CREAM, lerp(6, 0, b)); const s = 1 - span(b, 0, 0.3); words(c, 'Zamalek Market', 16, y + 34, { size: 16.5, weight: 600, fill: INK, alpha: s }); words(c, '−640', cardX - 16, y + 35, { size: 20, weight: 600, fill: RED, align: 'right', alpha: s }); }
  function risks(g, t) {
    const top = 46, all = cardH - top, m = io(span(t, 1.5, 2.5)); let y = top;
    RISK.forEach(([name, own, was, now, fill, ink], i) => { const share = lerp(was, now, m), h = all * share / 100, k = back(span(g, 0.36 + (2 - i) * 0.14, 0.72 + (2 - i) * 0.14)), Y = y + (1 - k) * 420; y += h; if (k <= 0) return; box(c, -4, Y, cardX + 8, h + 1, INK); box(c, 0, Y + 2, cardX, h - 2, fill);
      const mid = Y + h / 2; if (i) { words(c, name, 16, mid - 2, { size: 17, weight: 600, fill: ink }); words(c, own, 16, mid + 17, { size: 14, fill: ink }); } else { const long = words(c, name, 16, Y + 32, { size: 17, weight: 600, fill: ink }); words(c, own, 26 + long, Y + 32, { size: 14, fill: ink }); } words(c, round(share) + '%', cardX - 16, mid + 12, { size: 35, face: HEAD, weight: 400, fill: ink, align: 'right' }); });
    // the share they said they wanted, and how far it has moved from it
    if (m > 0 || t > 0.7) { const a = span(t, 0.7, 1.1), ty = top + all * RISK[0][2] / 100; c.save(); c.globalAlpha = a; c.strokeStyle = CREAM; c.lineWidth = 3; c.setLineDash([9, 7]); c.beginPath(); c.moveTo(-12, ty); c.lineTo(cardX + 12, ty); c.stroke(); c.restore(); words(c, 'Your target for high risk: 20%', 0, 14, { size: 14.5, weight: 600, fill: CREAM, alpha: a }); words(c, 'Stocks went up. You’re 6 points over.', 0, 34, { size: 14.5, fill: GOLD, weight: 600, alpha: span(m, 0.7, 1) }); }
  }
  function lightning(W, H, R, beat, t, struck = 1) {
    const i = min(2, floor(beat)), g = beat - i; ground(W, H, grounds[i]);
    const paint = (j, leave, g_, tt) => local(R, cardX, cardH, () => { if (j === 0) { c.translate(0, DOWN); const b = logged(tt, leave); if (b && struck >= 1 && leave <= 0) bolt(c, b.x, b.y, b.h, GOLD, 5); } else if (j === 1) spent(g_, tt); else risks(g_, tt); });
    paint(i, g, 1, g ? 99 : t); if (g > 0) { wipe(c, W, H, span(g, 0, 0.62), grounds[i + 1], i ? GOLD : CREAM); paint(i + 1, 0, g, 0); if (!i) local(R, cardX, cardH, () => drop(g)); }
  }
  // The bolt comes down through the cloth, and the two halves fall apart.
  function toLightning(W, H, R, beat, t, f) {
    lightning(W, H, R, beat, t, 0); const h = H * 1.12, cx = W / 2, cy = -H * 0.06, apart = io(span(f, 0.26, 0.92)), far = (W * 0.62 + h * 0.2) * apart;
    for (const side of [-1, 1]) { c.save(); c.translate(side * far, apart * H * 0.06 * side); c.rotate(side * apart * 0.05); c.beginPath(); CRACK.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](cx + a * h, cy + b * h)); c.lineTo(side * W * 2 + cx, H * 1.4); c.lineTo(side * W * 2 + cx, -H * 0.4); c.closePath(); c.clip(); ground(W, H, RED); promises(W, H, 1, 1); c.restore(); }
    const s = min(1.9, R.w / cardX, R.h / cardH), ox = R.x + (R.w - cardX * s) / 2, oy = R.y + (R.h - cardH * s) / 2, m = io(span(f, 0.42, 1)), show = beat ? 1 - span(f, 0.4, 0.8) : 1; if (show <= 0) return;
    c.save(); c.beginPath(); c.rect(0, 0, W, H * span(f, 0, 0.13) * 1.02); c.clip(); const bx = lerp(cx, ox + 300 * s, m), by = lerp(cy, oy + (DOWN - 52) * s, m), bh = lerp(h, 96 * s, m); bolt(c, bx, by, bh * (beat ? show : 1), GOLD, lerp(9, 5 * s, m)); c.restore();
  }

  /* Align: one picture at a time, on plain paper */
  const align = (W, H, R, glow, k = 1, clear = true) => { if (clear) ground(W, H, CREAM); glow.draw(c, R.x + R.w / 2, R.y + R.h / 2, min(R.w * 0.42, R.h * 0.44, 330), k); };
  function toAlign(W, H, R, under, glow, f) {
    under(); const n = 3, r = H / n / 2, k = io(span(f, 0, 0.84)) , tips = [RED, BLUE, TEAL], h = H / n + 1, go = (fn) => rows(n, k, W, r + 12, (i, p, x) => fn(i, p, x));
    go((i, p, x) => { swept(c, i, x, i * H / n, h, W, r); c.strokeStyle = INK; c.lineWidth = 12; c.stroke(); }); go((i, p, x) => { swept(c, i, x, i * H / n, h, W, r); c.fillStyle = CREAM; c.fill(); });
    go((i, p, x) => { if (p >= 1) return; c.beginPath(); c.arc(x, (i + 0.5) * H / n, r * 0.62, 0, 7); c.fillStyle = tips[i]; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); }); if (f > 0.7) align(W, H, R, glow, io(span(f, 0.7, 1)), false);
  }

  /* your seat: the cloth closes over, turns red, and there is a scarab with room for a name */
  const seat = (W, H, R, me, k, t) => { ground(W, H, RED); person(c, R, { ...me, k, lift: me.lift || ripple(t, 4, 8) }); };
  function toSeat(W, H, Ra, R, glow, me, f) { align(W, H, Ra, glow); if (f > 0.93) return seat(W, H, R, me, 0, 0); cloth(c, -2, -2, W + 4, H + 4, max(W / (W >= 900 ? 12 : 6), 60), span(f, 0, 0.62), STRIPS, { to: RED, z: io(span(f, 0.58, 0.93)), from: 0.0001 }); }

  let TEXT = [];
  return { text: (t) => { TEXT = t; },
    draw(W, H, pos, s) {
      const i = min(4, floor(pos)), f = pos - i, R = s.rooms; c.clearRect(0, 0, W, H);
      if (i === 0) f ? toPromises(W, H, R[0], max(3, s.t[0]), f) : opening(W, H, R[0], s.t[0]);
      else if (i === 1) { if (f) toLightning(W, H, R[2], s.beat, s.beat ? 99 : 0, f); else { ground(W, H, RED); promises(W, H, 1, 1); } }
      else if (i === 2) f ? toAlign(W, H, R[3], () => lightning(W, H, R[2], s.beat, 99), s.glow, f) : lightning(W, H, R[2], s.beat, s.bt);
      else if (i === 3) f ? toSeat(W, H, R[3], R[4], s.glow, s.me, f) : align(W, H, R[3], s.glow);
      else seat(W, H, R[4], s.me, span(s.t[4], 0, 1.3), s.t[4]);
    } };
}
