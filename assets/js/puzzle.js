// The next puzzle: ESF's own scarab as a jigsaw. Every piece finds its place but one, the sun, which nearly fits and waits for someone.
import { RED, BLUE, GOLD, CREAM, INK, TEAL, clamp, lerp, io, back, span, scarab, sun, box } from './paint.js';
const { sin, cos, min, PI, sign, abs } = Math, N = 3, GAP = 1;
// Which way each knob points, along the inside edges.
const ACROSS = [[1, -1], [-1, 1], [1, -1]], DOWN = [[-1, 1, -1], [1, -1, 1]];
// Where each piece waits before it is put in place: how far out, and how tilted.
const TILT = [-0.24, 0.2, 0.17, 0.14, -0.1, -0.2, -0.16, 0.13, 0.25];

function side(p, x, y, dx, dy, knob) {
  if (!knob) { p.lineTo(x + dx, y + dy); return; } const nx = dy * knob, ny = -dx * knob, at = (a, b) => [x + dx * a + nx * b, y + dy * a + ny * b];
  p.lineTo(...at(0.36, 0)); p.bezierCurveTo(...at(0.45, 0.02), ...at(0.31, 0.24), ...at(0.5, 0.24)); p.bezierCurveTo(...at(0.69, 0.24), ...at(0.55, 0.02), ...at(0.64, 0)); p.lineTo(x + dx, y + dy);
}
function shape(i, s) {
  const x = i % N, y = (i / N) | 0, p = new Path2D(), h = s / 2; p.moveTo(-h, -h);
  side(p, -h, -h, s, 0, y ? -DOWN[y - 1][x] : 0); side(p, h, -h, 0, s, x < N - 1 ? ACROSS[y][x] : 0); side(p, h, h, -s, 0, y < N - 1 ? DOWN[y][x] : 0); side(p, -h, h, 0, -s, x ? -ACROSS[y][x - 1] : 0); p.closePath(); return p;
}

export function puzzle(calm) {
  let t = 0, size = 0, shapes = [], fit = 0, want = 0; const art = document.createElement('canvas');
  // The picture on the pieces, painted once for each size.
  function print(S) {
    size = S; const d = min(2, devicePixelRatio || 1), c = art.getContext('2d'); art.width = art.height = Math.ceil(S * d); c.scale(d, d); box(c, 0, 0, S, S, RED);
    const p = { x: S / 2, y: S * 0.53, size: S * 1.02 }; c.fillStyle = BLUE; c.beginPath(); c.arc(S / 2, S / 6, S * 0.31, 0, PI * 2); c.fill(); scarab(c, { ...p, open: 1, disc: false, feathers: [GOLD, TEAL, CREAM, BLUE] }); sun(c, S / 2, S / 6 + S * 0.005, S * 0.125, 0.2);
    shapes = Array.from({ length: N * N }, (_, i) => shape(i, S / N));
  }
  return {
    ground: INK, dark: false, tell() {}, get done() { return t > 5 && abs(want - fit) < 0.01; },
    rest() { t = calm ? 99 : 0; }, begin() { t = calm ? 99 : 0; }, jump(at) { t = at; },
    finish() { t = Math.max(t, 5.1); },
    // A finger or a mouse on the card puts the last piece in.
    touch(on) { want = on ? 1 : 0; }, get moving() { return abs(want - fit) > 0.004; },
    move(dt, only) { if (!only) t += dt; fit = calm ? want : fit + (want - fit) * (1 - Math.exp(-dt * 10)); },
    draw(c, W, H, R) {
      const S = min(R.w * 0.84, R.h * 0.84), s = S / N, x0 = R.x + (R.w - S) / 2, y0 = R.y + (R.h - S) / 2; if (S !== size) print(S);
      c.fillStyle = INK; c.fillRect(0, 0, W, H);
      const put = (i, x, y, turn, line) => { const cx = (i % N + 0.5) * s, cy = (((i / N) | 0) + 0.5) * s; c.save(); c.translate(x, y); c.rotate(turn); c.save(); c.clip(shapes[i]); c.drawImage(art, -cx, -cy, S, S); c.restore(); c.lineWidth = line; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(shapes[i]); c.restore(); };
      const order = [7, 3, 5, 6, 8, 4, 0, 2];
      order.forEach((i, n) => { const k = back(span(t, 0.5 + n * 0.2, 1.25 + n * 0.2)), gx = i % N - 1, gy = ((i / N) | 0) - 1, far = (1 - k) * s; put(i, x0 + (i % N + 0.5) * s + gx * far * 0.15 + sin(i * 2.4) * far * 0.07, y0 + (((i / N) | 0) + 0.5) * s + gy * far * 0.13 + cos(i * 1.7) * far * 0.07, TILT[i] * (1 - k), 2.5); });
      // The gap, drawn round in dashes, and the piece that belongs there: it comes in, almost goes, and backs off.
      const gx = x0 + (GAP + 0.5) * s, gy = y0 + s / 2, seen = io(span(t, 2.4, 2.9)); if (seen > 0) { c.save(); c.translate(gx, gy); c.globalAlpha = seen * (1 - clamp(fit * 1.4 - 0.4)); c.strokeStyle = CREAM; c.lineWidth = 2.5; c.setLineDash([7, 6]); c.stroke(shapes[GAP]); c.restore(); }
      const near = io(span(t, 2.7, 3.4)) * (1 - 0.94 * io(span(t, 3.9, 4.6))), k = lerp(near * 0.86, 1, fit), out = { x: s * 0.74, y: -s * 0.1, r: 0.36 };
      put(GAP, gx + out.x * (1 - k), gy + out.y * (1 - k), out.r * (1 - k), lerp(4, 2.5, fit));
    }
  };
}
