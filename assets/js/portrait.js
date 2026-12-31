// A person's scarab, painted in their two colours. It opens its wings when it comes on screen, and a ripple runs through them now and then.
import { sheet, scarab, blend, clamp, io, CREAM, GOLD, INK } from './paint.js';
import { ripple, wings } from './wall.js';
import { pair } from './colours.js';
import { stage } from './stage.js';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dyes = (p) => [p.thread, blend(p.ground, p.thread, 0.45), CREAM, p.thread];
export function bug(c, { x, y, size, colour, open = 1, lift = null }) { const p = pair(colour); scarab(c, { x, y: y + size * 0.02, size, open, lift, shell: blend(p.ground, '#000000', 0.25), feathers: dyes(p) }); }
// `late` staggers the scarabs on a page, so the ripple passes from one person to the next.
export function portrait(canvas, colour, late = 0) {
  const paper = sheet(canvas); let t = -late, next = '', turn = 1, shown = '';
  stage(canvas, (dt) => {
    t += dt; let open = calm ? 1 : io(clamp(t / 1.3));
    // The wings close, the colour changes behind them, and they open again.
    if (turn < 1) { const was = turn; turn = calm ? 1 : Math.min(1, turn + dt / 0.9); if (was < 0.5 && turn >= 0.5) colour = next; open *= turn < 0.5 ? 1 - io(turn * 2) : io(turn * 2 - 1); }
    const [W, H] = paper.size(), lift = calm || t < 1.3 ? null : ripple(t, 3, 8), now = [W, H, colour, open, lift ? t : 0].join(); if (now === shown) return; shown = now;
    paper.c.clearRect(0, 0, W, H); bug(paper.c, { x: W / 2, y: H / 2, size: Math.min(W * 0.96, H * 0.95, 720), colour, open, lift });
  });
  return (v) => { if (v === (turn < 0.5 ? next : colour)) return; next = v; if (turn >= 0.5) turn = turn < 1 ? 1 - turn : 0; };
}
// The top of a person's card: a painted cornice, as over the doors of the old temples, and in the corner a small winged sun in their colours. The stylesheet draws the rest.
const CORNICE = 30, ROD = 8, SIDE = 8;
function cornice(c, W, p) {
  const d = dyes(p), t = 9, b = CORNICE, n = 2 * Math.round(W / 26) + 1; c.save(); c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = INK;
  c.beginPath(); c.moveTo(2, t); c.quadraticCurveTo(4, b - 7, SIDE + 2, b); c.lineTo(W - SIDE - 2, b); c.quadraticCurveTo(W - 4, b - 7, W - 2, t); c.closePath(); c.save(); c.clip();
  for (let i = 0; i < n; i++) { const w = W / n, x = i * w, m = Math.abs(i - (n - 1) / 2); c.fillStyle = m % 2 ? GOLD : m % 4 ? d[1] : d[0]; c.fillRect(x, t, w + 1, b - t); c.fillStyle = INK; if (i) c.fillRect(x - 1, t, 2, b - t); } c.restore(); c.stroke();
  for (const [x, y, w, h] of [[2, 2, W - 4, t], [SIDE - 4, b, W - 2 * SIDE + 8, ROD]]) { c.beginPath(); c.rect(x, y, w, h); c.fillStyle = GOLD; c.fill(); c.stroke(); } c.restore();
}
export function gate(canvas, colour, late = 0) {
  const paper = sheet(canvas), p = pair(colour); let t = -late, shown = '';
  stage(canvas, (dt) => {
    t += dt; const open = calm ? 1 : io(clamp(t / 1.3)), [W, H] = paper.size(), lift = calm || t < 1.3 ? null : ripple(t, 3, 8), now = [W, H, open, lift ? t : 0].join(); if (now === shown) return; shown = now;
    // The sun keeps to the same margins as the words, which people.css sets.
    const c = paper.c, full = clamp(W * 0.31, 84, 132), size = full / 1.07, edge = W < 320 ? 22 : W < 400 ? 28 : 36, wide = size / 0.9; c.clearRect(0, 0, W, H); cornice(c, W, p);
    c.save(); c.translate(W - edge - full / 2 - wide / 1.8, CORNICE + ROD + (W < 400 ? 22 : 28)); wings(c, wide, size * 0.28, { open, lift, disc: true, feathers: dyes(p), size }); c.restore();
  });
}
