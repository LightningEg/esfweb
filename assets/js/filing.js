// The next puzzle, opened: a tax tracker for a finance team with many companies. The scarab's pieces come apart and become the steps,
// one row for each company, and a small sun rolls along each row as its filing moves on. Steps can be put in and taken out.
import { RED, BLUE, TEAL, GOLD, CREAM, INK, clamp, lerp, io, back, ease, span, words, sun, blend } from './paint.js';
import { pieces } from './puzzle.js';
const { min, max, sin, PI } = Math, NAMES = ['Prepare', 'Approve', 'Review', 'Submit', 'Pay'];
const FIRMS = [{ name: 'A', dye: RED, ink: CREAM, has: [1, 0, 1, 1, 1], calm: 4 }, { name: 'B', dye: TEAL, ink: INK, has: [1, 1, 1, 1, 1], calm: 3 }, { name: 'C', dye: GOLD, ink: INK, has: [1, 0, 0, 1, 1], calm: 1 }];
// Seconds: the pieces leave the picture, land on their rows, and the first round begins. Then how long a step takes, and a round.
const LEAVE = 0.55, LAND = 1.75, GO = 2.3, STEP = 1.05, ROUND = 9.2;
// A sheet, a tick, a person who checks it, an arrow up to the tax office, and a note of money.
const ICONS = ['M-6-9H6V9H-6ZM-3-4H3M-3 0H3M-3 4H1', 'M-8 1L-2.5 6.5L8-6', 'M-4.5-4.5a4.5 4.5 0 1 1 9 0a4.5 4.5 0 1 1-9 0M-8.5 9C-8.500 0 8.5 0 8.5 9', 'M0 9V-8M-7-1L0-8L7-1', 'M-10-6H10V6H-10ZM-2.500 0a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0'];
let drawn = null;

export function filing(calm) {
  const rows = FIRMS.map((f) => ({ ...f, has: [...f.has], in: [...f.has], since: 0 })); let t = 0, who = 1, cut = [], size = 0;
  const count = (r) => r.has.reduce((a, b) => a + b, 0), gone = (r, i) => (calm ? r.calm : clamp((max(0, t - GO - r.since) % ROUND - i * 0.55) / STEP, 0, count(r)));
  function piece(c, x, y, w, h, last, fill) { const k = min(w, h) * 0.17, l = x, r = x + w, m = y + h / 2; c.beginPath(); c.moveTo(l, y); c.lineTo(r, y); if (!last) { c.lineTo(r, m - k * 0.75); c.bezierCurveTo(r - k * 0.1, m - k * 0.4, r + k * 0.1, m - k * 1.25, r + k * 0.75, m - k * 1.05); c.bezierCurveTo(r + k * 1.7, m - k * 0.8, r + k * 1.7, m + k * 0.8, r + k * 0.75, m + k * 1.05); c.bezierCurveTo(r + k * 0.1, m + k * 1.25, r - k * 0.1, m + k * 0.4, r, m + k * 0.75); } c.lineTo(r, y + h); c.lineTo(l, y + h); c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  return {
    tell() {}, rest() { t = calm ? 9 : 0; }, begin() { this.rest(); rows.forEach((r) => { r.since = 0; }); }, jump(at) { t = at; }, touch: null, moving: false,
    has: (f, i) => !!rows[f].has[i], pick(f) { who = f; },
    // A row always keeps two steps, and starts its round again when they change.
    turn(f, i) { const r = rows[f]; if (r.has[i] && count(r) <= 2) return; r.has[i] = r.has[i] ? 0 : 1; if (t > GO) r.since = t - GO + 0.5; else t = GO; },
    move(dt) { t += calm ? 0 : dt; for (const r of rows) r.in.forEach((v, i) => { r.in[i] = calm || Math.abs(r.has[i] - v) < 0.003 ? r.has[i] : v + (r.has[i] - v) * (1 - Math.exp(-dt * 11)); }); },
    draw(c, W, H, R) {
      drawn ||= ICONS.map((d) => new Path2D(d)); c.fillStyle = INK; c.fillRect(0, 0, W, H); const S = min(R.w * 0.86, R.h * 0.86, 460), s = S / 3; if (S !== size) { size = S; cut = pieces(S); }
      const tall = min(R.h / 3, R.w * 0.3), top = R.y + (R.h - tall * 3) / 2, tag = min(tall * 0.5, R.w * 0.1), w = min((R.w - tag - 14) / 5, 128), h = min(w * 1.12, tall * 0.7), x0 = R.x + max(0, (R.w - tag - 12 - w * 5) / 2), left = x0 + tag + 12; let n = 0; const fly = [];
      rows.forEach((r, f) => {
        const y = top + tall * f + (tall - h) * 0.66, on = calm ? 1 : ease(span(t, LAND - 0.25 + f * 0.1, LAND + 0.3 + f * 0.1)), list = []; let x = left, at = 0;
        r.in.forEach((v, i) => { const mine = n; if (FIRMS[f].has[i]) n++; list.push({ i, v, x, nth: r.has[i] ? at++ : -1, mine: FIRMS[f].has[i] && mine < 9 ? mine : -1 }); x += w * v; }); const q = gone(r, f), end = list.findLast((p) => p.v > 0.5);
        for (const p of [...list].reverse()) {
          if (p.v < 0.02) continue; const k = calm ? 1 : p.mine >= 0 ? ease(span(t, LAND - 0.15 + p.mine * 0.03, LAND + 0.2 + p.mine * 0.03)) : back(span(t, LAND + f * 0.12, LAND + 0.5 + f * 0.12)); if (p.mine >= 0 && !calm && t < LAND + 0.4) fly.push({ n: p.mine, x: p.x + w / 2, y: y + h / 2 }); if (k <= 0) continue;
          const done = p.nth < 0 ? 0 : calm ? +(p.nth < q) : ease(clamp((q - p.nth) * 3 - 0.6)), away = t > GO ? 1 - ease(span((max(0, t - GO - r.since) % ROUND), ROUND - 0.5, ROUND)) : 1, lit = done * (calm ? 1 : away), fill = blend(CREAM, r.dye, lit), ink = lit > 0.5 ? r.ink : INK, z = (p.mine >= 0 ? 1 : k) * min(1, p.v * 1.05);
          c.save(); c.globalAlpha = clamp(p.v * 1.6) * (p.mine >= 0 ? k : 1); c.translate(p.x + w * p.v / 2, y + h / 2 - (1 - p.v) * h * 0.7); c.scale(z, z); piece(c, -w / 2, -h / 2, w, h, p === end, fill);
          if (h > 42) { c.save(); c.translate(0, -h * 0.12); const g = min(w, h) / 46; c.scale(g, g); c.lineWidth = 2.300; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = ink; c.stroke(drawn[p.i]); c.restore(); } words(c, NAMES[p.i], 0, h > 42 ? h * 0.36 : 4, { size: clamp(w * 0.19, 11.5, 17), weight: 600, fill: ink, align: 'center', fit: w * 0.86 }); c.restore();
        }
        if (on > 0) { const cy = y + h / 2; c.save(); c.globalAlpha = on; c.beginPath(); c.arc(x0 + tag / 2, cy, tag / 2, 0, PI * 2); c.fillStyle = r.dye; c.fill(); c.lineWidth = f === who ? 3.500 : 0; if (f === who) { c.strokeStyle = CREAM; c.stroke(); } words(c, r.name, x0 + tag / 2, cy + tag * 0.19, { size: tag * 0.52, weight: 700, fill: r.ink, align: 'center' }); c.restore(); }
        // The sun stands on the row and rolls to the next step each time one is finished.
        if (on > 0 && !calm) { const m = count(r), a = min(m - 1, Math.floor(q)), b = q - a, sx = left + (min(m, a + io(clamp((b - 0.45) / 0.55))) + (q >= m ? 0 : 0.5) - (q >= m ? 0.5 : 0)) * w, rr = h * 0.17, X = min(sx, left + (m - 0.5) * w); c.save(); c.globalAlpha = on * (t > GO ? 1 - ease(span(max(0, t - GO - r.since) % ROUND, ROUND - 0.5, ROUND)) : 1); sun(c, X, y - rr * 0.86, rr, (X - left) / rr); c.restore(); }
      });
      // The scarab's nine pieces, on their way from the picture to the rows.
      if (!calm && t < LAND + 0.5) { const gx = R.x + (R.w - S) / 2, gy = R.y + (R.h - S) / 2, zoom = lerp(1, min(w, h) / s, 1); for (let i = 0; i < 9; i++) { const to = fly.find((p) => p.n === i), k = io(span(t, LEAVE + i * 0.045, LEAVE + 0.8 + i * 0.045)), ax = gx + (i % 3 + 0.5) * s, ay = gy + (((i / 3) | 0) + 0.5) * s, bx = to ? to.x : ax, by = to ? to.y : ay, z = s * 0.85 * lerp(1, zoom, k); c.save(); c.globalAlpha = 1 - ease(span(t, LAND - 0.05 + i * 0.03, LAND + 0.25 + i * 0.03)); c.translate(lerp(ax, bx, k), lerp(ay, by, k) - sin(k * PI) * s * 0.35); c.rotate(sin(k * PI) * (i % 2 ? 0.5 : -0.5)); c.drawImage(cut[i], -z, -z, z * 2, z * 2); c.restore(); } }
    }
  };
}
