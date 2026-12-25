// The homepage's painting: four scenes on one wall, and how each one turns into the next.
// draw() is given where we are (1.4 is on the way from the second scene to the third) and paints exactly that, so it can go back as well.
import { RED, BLUE, TEAL, GOLD, CREAM, INK, HEAD, ARAB, clamp, lerp, io, out, back, span, words, sun, scarab, ring, cloth, rows, swept } from './paint.js';
import { pair } from './colours.js';
const { min, max, exp, floor, round } = Math;
export const FOUR = [[BLUE, CREAM], [TEAL, INK], [GOLD, INK], [RED, CREAM]], STRIPS = [BLUE, TEAL, GOLD, RED];
const bell = (x) => exp(-x * x);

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

  /* the tools: the sun rolls a table out in ESF's teal, with a runner of cloth across it. The cards are laid on it by the page */
  const runner = (W, H) => { const cell = W >= 900 ? W / 18 : W / 8, h = cell * (W >= 900 ? 3 : 4); return { cell, h, y: round(H * 0.55 - h / 2) }; };
  function table(W, H, q = 1) { ground(W, H, TEAL); const r = runner(W, H); cloth(c, 0, r.y, W, r.h, r.cell, q, [RED, CREAM, BLUE, GOLD]); }
  function toTable(W, H, f) {
    ground(W, H, RED); promises(W, H, 1, 1); const n = 3, r = H / n / 2, k = io(span(f, 0, 0.72)), h = H / n + 1, go = (fn) => rows(n, k, W, r + 12, fn);
    go((i, p, x) => { swept(c, i, x, i * H / n, h, W, r); c.strokeStyle = INK; c.lineWidth = 12; c.stroke(); }); go((i, p, x) => { swept(c, i, x, i * H / n, h, W, r); c.fillStyle = TEAL; c.fill(); });
    go((i, p, x) => { if (p < 1) sun(c, x, (i + 0.5) * H / n, r * 0.7, (i % 2 ? -1 : 1) * x / (r * 0.7)); }); if (f > 0.6) table(W, H, span(f, 0.6, 1));
  }

  /* your seat: the cloth closes over, turns red, and there is a scarab with room for a name */
  const seat = (W, H, R, me, k, t) => { ground(W, H, RED); person(c, R, { ...me, k, lift: me.lift || ripple(t, 4, 8) }); };
  function toSeat(W, H, R, me, f) { table(W, H); if (f > 0.93) return seat(W, H, R, me, 0, 0); cloth(c, -2, -2, W + 4, H + 4, max(W / (W >= 900 ? 12 : 6), 60), span(f, 0, 0.62), STRIPS, { to: RED, z: io(span(f, 0.58, 0.93)), from: 0.0001 }); }

  let TEXT = [];
  return { text: (t) => { TEXT = t; },
    draw(W, H, pos, s) {
      const i = min(3, floor(pos)), f = pos - i, R = s.rooms; c.clearRect(0, 0, W, H);
      if (i === 0) f ? toPromises(W, H, R[0], max(3, s.t[0]), f) : opening(W, H, R[0], s.t[0]);
      else if (i === 1) { if (f) toTable(W, H, f); else { ground(W, H, RED); promises(W, H, 1, 1); } }
      else if (i === 2) f ? toSeat(W, H, R[3], s.me, f) : table(W, H);
      else seat(W, H, R[3], s.me, span(s.t[3], 0, 1.3), s.t[3]);
    } };
}
