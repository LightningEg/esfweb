// A person's scarab, painted in their two colours. It opens its wings when it comes on screen, and a ripple runs through them now and then.
import { sheet, scarab, blend, clamp, io, CREAM } from './paint.js';
import { ripple } from './wall.js';
import { pair } from './colours.js';
import { stage } from './stage.js';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function bug(c, { x, y, size, colour, open = 1, lift = null }) { const p = pair(colour); scarab(c, { x, y: y + size * 0.02, size, open, lift, shell: blend(p.ground, '#000000', 0.25), feathers: [p.thread, blend(p.ground, p.thread, 0.45), CREAM, p.thread] }); }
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
