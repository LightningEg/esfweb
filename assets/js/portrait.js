// A person's painted scarab, holding their name, on the weavers', person and account pages.
import { sheet, type, clamp, io } from './paint.js';
import { person, ripple } from './wall.js';
import { COLOURS } from './colours.js';
import { stage, pauses } from './stage.js';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export async function portrait({ item = {}, colour = 'gold', tap }) {
  await type(); const canvas = document.querySelector('.names canvas'), paper = sheet(canvas), clock = pauses(), at = { name: item.name || '', colour: COLOURS[colour] ? colour : 'gold', open: 1, long: 0 }; let t = 0, turn = 0, next = null, k = 1, shown = '';
  const paint = () => { const [W, H] = paper.size(), side = Math.max(20, W * 0.06), top = H * 0.04; paper.c.clearRect(0, 0, W, H); person(paper.c, { x: side, y: top, w: W - side * 2, h: H - top * 2 }, { ...at, k: calm ? 1 : clamp(t / 1.3), lift: k < 1 ? null : ripple(t, 4, 7) }); };
  stage(canvas, (dt) => {
    clock.pass(dt); t += dt; const h = clamp(canvas.clientHeight * 0.92 * 0.24, 46, 120), want = (Math.max(5, at.name.length) * 0.44 + 1.5) * h; at.long = at.long && !calm ? at.long + (want - at.long) * (1 - Math.exp(-dt * 9)) : want;
    // The wings close, the colour and the name change behind them, and they open again.
    if (k < 1) { const was = k; k = calm ? 1 : Math.min(1, k + dt / 1.2); if (next && was < 0.5 && k >= 0.5) { Object.assign(at, next); next = null; } at.open = k < 0.5 ? 1 - io(k * 2) : io(k * 2 - 1); }
    const now = [at.name, at.colour, canvas.clientWidth, canvas.clientHeight].join(); if (!calm || now !== shown) { paint(); shown = now; }
  });
  if (tap) { canvas.style.cursor = 'pointer'; canvas.addEventListener('click', tap); }
  const change = (v) => { if (COLOURS[v.colour] && v.colour !== at.colour) { next = { ...next, ...v }; if (k >= 1 || k > 0.5) k = 0; } else { if (next) next.name = v.name; at.name = v.name; } };
  return { rest: (s) => clock.wait(s), sign: (p, dye) => change({ name: p.name, colour: dye }),
    // Only the newest plan carries on; anything still waiting from an older one stops.
    plan: () => { const mine = ++turn; return () => mine === turn; } };
}
