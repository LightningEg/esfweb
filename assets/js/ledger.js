// Lightning's scene: the same light, in Lightning's colours. It is the bank's message, then where the month went, then the investments by risk.
import { CREAM, NILE, AZURE, MEADOW, GOLD, HEAD, clamp, lerp, io, span, words, box } from './paint.js';
import { lay, light, kept, arc, ease } from './ribbon.js';
const { min, max, sin, floor, round, cos, PI } = Math, DYES = [AZURE, '#38B4D6', '#2FCB92'];
const SPENT = [['Home', 9500], ['Groceries', 6240], ['Transport', 2900], ['Eating out', 2100], ['Other', 1700]], NEW = 640;
const RISK = [['High risk', 'stocks', 26, '#08744A', CREAM], ['Medium risk', 'gold and funds', 28, '#D9A441', '#1A0F0C'], ['Low risk', 'certificates', 46, '#00907F', CREAM]];
const money = (n) => round(n).toLocaleString('en-US'), HOLD = 3.4, GO = 1.8, ONE = HOLD + GO, ALL = ONE * 3;
// The same picture, laid out for a tall room and for a wide one.
const TALL = { w: 296, h: 322, bub: [30, 122, 0], log: 212, sum: 38, bar: 98, unit: 122 / 9500, row: 78, gap: 48, th: 32, mid: [148, 110], out: 104, in: 58 };
const WIDE = { w: 400, h: 246, bub: [6, 122, 10], log: 180, sum: 32, bar: 112, unit: 212 / 9500, row: 69, gap: 36.5, th: 27, mid: [112, 123], out: 108, in: 60 };

/* ---------- the three shapes, each one line ---------- */
const bubble = (V) => { const x = 2, [y, h] = V.bub, w = V.w - 4, r = 24; return [[x + w / 2, y], [x + w - r, y], ...arc(x + w - r, y + r, r, -PI / 2, 0, 14), ...arc(x + w - r, y + h - r, r, 0, PI / 2, 14), [x + 74, y + h], [x + 32, y + h + 30], [x + 40, y + h], [x + r, y + h], ...arc(x + r, y + h - r, r, PI / 2, PI, 14), ...arc(x + r, y + r, r, PI, PI * 1.5, 14), [x + w / 2 - 1, y]]; };
const bars = (V) => [[V.bar, V.row - 8], ...SPENT.flatMap(([, v], i) => { const y = V.row + i * V.gap, x = V.bar + v * V.unit, r = 7, B = V.bar, e = y + V.th; return [[B, y], [x - r, y], ...arc(x - r, y + r, r, -PI / 2, 0, 8), ...arc(x - r, e - r, r, 0, PI / 2, 8), [B, e]]; }), [V.bar, V.row + V.gap * 4 + V.th + 10]];
const wheel = (V) => [...arc(...V.mid, V.out, -PI / 2, PI * 1.5, 120), ...arc(...V.mid, V.in, -PI / 2, PI * 1.5, 90)];

export function ledger(calm, { full = false } = {}) {
  let c, V = TALL, t = 0, stay = null, line = null, room = null, k = 1, told = () => {}, said = -1; const lamp = light(), keep = kept();
  function build(R) { room = { ...R }; V = R.w / R.h > 1.08 ? WIDE : TALL; k = min(1.9, R.w / V.w, R.h / V.h); room.l = R.x + (R.w - V.w * k) / 2; room.t = R.y + (R.h - V.h * k) / 2; line = lay([bubble(V), bars(V), wheel(V)].map((s) => s.map(([x, y]) => [room.l + x * k, room.t + y * k]))); }
  // What is written in each shape. a: how much of it is there. u: how long it has been there.
  function message(a, u) {
    const y0 = V.bub[0], x = 22 + V.bub[2]; words(c, 'Your bank, now', x, y0 + 32, { size: 14, fill: CREAM, alpha: a * 0.85 }); words(c, 'You paid EGP 640.00', x, y0 + 64, { size: 21, weight: 600, fill: CREAM, alpha: a }); words(c, 'at Zamalek Market.', x, y0 + 92, { size: 18, fill: CREAM, alpha: a });
    const b = ease(span(u, 0.5, 1.15)), y = V.log + (1 - b) * 26; c.save(); c.globalAlpha = a * b; box(c, 0, y, V.w, 64, '#1B3C63', 10); words(c, 'Groceries', 18, y + 28, { size: 17, weight: 600, fill: CREAM }); words(c, 'Logged for you', 18, y + 49, { size: 14, fill: CREAM, alpha: 0.85 }); words(c, '−640', V.w - 18, y + 40, { size: 22, weight: 600, fill: CREAM, align: 'right' }); c.restore();
  }
  function month(a, u) {
    const land = ease(span(u, 0.3, 1.1)), all = SPENT.reduce((n, [, v]) => n + v, 0) - NEW * (1 - land); words(c, 'Spent this month', 0, 12, { size: 14.5, weight: 600, fill: CREAM, alpha: a }); words(c, 'EGP ' + money(all), 0, V.sum + 12, { size: V.sum, face: HEAD, weight: 400, fill: CREAM, alpha: a });
    SPENT.forEach(([name, v], i) => { const y = V.row + i * V.gap, m = V.th / 2, one = i === 1; words(c, name, 0, y + m + 5.5, { size: 15.5, weight: 600, fill: CREAM, alpha: a }); words(c, money(v - (one ? NEW * (1 - land) : 0)), V.w, y + m + 6, { size: 17, weight: 600, fill: one ? GOLD : CREAM, align: 'right', alpha: a }); c.save(); c.globalAlpha = a; box(c, V.bar, y, (v - (one ? NEW : 0)) * V.unit * a, V.th, '#1F4F86', 7); if (one && land > 0) box(c, V.bar + (v - NEW) * V.unit, y, NEW * V.unit * land, V.th, GOLD, 3); c.restore(); });
  }
  function risks(a) {
    let from = -PI / 2; const [x, y] = V.mid, wide = V === WIDE, grow = lerp(0.25, 1, a); RISK.forEach(([name, own, share, fill, ink], i) => {
      const to = from + PI * 2 * share / 100 * grow, r = (V.out + V.in) / 2, half = (from + to) / 2, ry = wide ? 62 + i * 62 : 246 + i * 28, lx = wide ? 246 : 0; c.save(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, from + 0.02, to - 0.02); c.lineWidth = V.out - V.in; c.strokeStyle = fill; c.stroke(); words(c, share + '%', x + cos(half) * r, y + sin(half) * r + 6, { size: 17.5, weight: 600, fill: ink, align: 'center' });
      box(c, lx, ry - 12, 14, 14, fill, 3); const l = words(c, name, lx + 24, ry, { size: 16, weight: 600, fill: CREAM }); words(c, own, wide ? lx + 24 : 32 + l, ry + (wide ? 20 : 0), { size: 14.5, fill: CREAM }); if (!wide) words(c, share + '%', V.w, ry, { size: 16, weight: 600, fill: CREAM, align: 'right' }); c.restore(); from = to;
    });
    words(c, 'Your', x, y - 3, { size: 16, weight: 600, fill: CREAM, align: 'center', alpha: a }); words(c, 'money', x, y + 18, { size: 16, weight: 600, fill: CREAM, align: 'center', alpha: a });
  }
  const write = [message, month, risks];
  return {
    tell: (fn) => { told = fn; }, jump(v) { t = v; said = -1; stay = null; }, rest() { t = calm ? ONE * 2 + 2 : 0; stay = null; said = -1; }, begin() { this.rest(); },
    // Someone picked a step: go there by the same road, only faster, and stay.
    go(n) { stay = n; if (calm) { t = n * ONE + 2; told(n); } },
    move(dt) { if (calm) return; const there = stay !== null && floor(t / ONE) % 3 === stay && t % ONE < HOLD; if (there) t = min(t + dt, stay * ONE + HOLD - 0.05); else t += stay === null ? dt : dt * 2.4; if (t >= ALL) t -= ALL; },
    draw(ctx, W, H, R) {
      if (!line || R.x !== room.x || R.y !== room.y || R.w !== room.w || R.h !== room.h) build(R);
      const i = floor(t / ONE) % 3, j = (i + 1) % 3, u = t % ONE, f = clamp((u - HOLD) / GO), P = line.marks[i], Q = line.marks[j], turn = j ? 0 : line.n, n = f > 0.55 ? j : i; if (said !== n) { said = n; told(n); }
      const tip = sin(PI * clamp(f / 0.9)), a = lerp(P[0], Q[0] + turn, ease((f - 0.14) / 0.86)), b = lerp(P[1], Q[1] + turn, ease(f / 0.88)), w = clamp(3.2 * k, 3, 5), old = 1 - ease(f / 0.4), now = ease((f - 0.5) / 0.5);
      keep(ctx, W, H, f || u < 1.2 ? null : [i, W, H, R.x, R.y, R.w, R.h].join(), (to) => {
        c = to; c.fillStyle = NILE; c.fillRect(0, 0, W, H); c.save(); c.translate(room.l, room.t); c.scale(k, k); if (old > 0) write[i](old, f ? 9 : u); if (now > 0) write[j](now, 0); c.restore();
        lamp.draw(c, W, H, line, a, b, { dyes: DYES, w, x0: R.x, x1: R.x + R.w, tip });
      });
      if (!f && !calm) lamp.glint(ctx, line, a, b, (u - 0.3) / (HOLD - 0.8), w);
    }
  };
}
