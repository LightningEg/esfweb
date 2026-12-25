// The next puzzle: ESF's own scarab as a jigsaw. Every piece finds its place but one, the sun, which nearly fits and backs off.
// A light runs round the gap it leaves, then the pieces drift apart and it begins again.
import { RED, BLUE, GOLD, CREAM, INK, TEAL, clamp, lerp, io, back, span, ease, scarab, sun, box } from './paint.js';
import { light, kept, loop, curve } from './ribbon.js';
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

// The outline of the gap, as points for the light to follow.
function outline(i, s) {
  const x = i % N, y = (i / N) | 0, h = s / 2, pts = [], edge = (ax, ay, dx, dy, knob) => { const nx = dy * knob, ny = -dx * knob, at = (a, b) => [ax + dx * a + nx * b, ay + dy * a + ny * b]; pts.push([ax, ay]); if (knob) pts.push(at(0.36, 0), ...curve(at(0.36, 0), at(0.45, 0.02), at(0.31, 0.24), at(0.5, 0.24), 14), ...curve(at(0.5, 0.24), at(0.69, 0.24), at(0.55, 0.02), at(0.64, 0), 14)); };
  edge(-h, -h, s, 0, y ? -DOWN[y - 1][x] : 0); edge(h, -h, 0, s, x < N - 1 ? ACROSS[y][x] : 0); edge(h, h, -s, 0, y < N - 1 ? DOWN[y][x] : 0); edge(-h, h, 0, -s, x ? -ACROSS[y][x - 1] : 0); return pts;
}
// Seconds: when the pieces start to drift apart, and when it all begins again.
const APART = 9.4, ALL = 11.4;

export function puzzle(calm) {
  const lamp = light(), keep = kept(); let gap = null, where = ''; let t = 0, size = 0, shapes = [], cut = [], fit = 0, want = 0; const art = document.createElement('canvas');
  // The picture on the pieces, painted once for each size.
  function print(S) {
    size = S; const d = min(2, devicePixelRatio || 1), c = art.getContext('2d'); art.width = art.height = Math.ceil(S * d); c.scale(d, d); box(c, 0, 0, S, S, RED);
    const p = { x: S / 2, y: S * 0.53, size: S * 1.02 }; c.fillStyle = BLUE; c.beginPath(); c.arc(S / 2, S / 6, S * 0.31, 0, PI * 2); c.fill(); scarab(c, { ...p, open: 1, disc: false, feathers: [GOLD, TEAL, CREAM, BLUE] }); sun(c, S / 2, S / 6 + S * 0.005, S * 0.125, 0.2);
    shapes = Array.from({ length: N * N }, (_, i) => shape(i, S / N)); const s = S / N, wide = s * 1.7;
    // Each piece is cut out once, ink line and all.
    cut = shapes.map((q, i) => { const e = document.createElement('canvas'), g = e.getContext('2d'); e.width = e.height = Math.ceil(wide * d); g.scale(d, d); g.translate(wide / 2, wide / 2); g.save(); g.clip(q); g.drawImage(art, -(i % N + 0.5) * s, -(((i / N) | 0) + 0.5) * s, S, S); g.restore(); g.lineWidth = 2.5; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(q); return e; });
  }
  return {
    tell() {}, rest() { t = calm ? 7 : 0; }, begin() { this.rest(); }, jump(at) { t = at; },
    // Every piece is in its place, ready for the last one.
    finish() { if (t < 4.8 || t > APART) t = 4.8; },
    // A finger or a mouse on the card puts the last piece in.
    touch(on) { want = on ? 1 : 0; }, get moving() { return abs(want - fit) > 0.004; },
    move(dt) { if (!calm && !want) t = (t + dt) % ALL; fit = calm ? want : fit + (want - fit) * (1 - Math.exp(-dt * 10)); },
    draw(c, W, H, R) {
      const S = min(R.w * 0.84, R.h * 0.84), s = S / N, x0 = R.x + (R.w - S) / 2, y0 = R.y + (R.h - S) / 2; if (S !== size) print(S);
      const put = (c, i, x, y, turn) => { const z = s * 0.85; c.save(); c.translate(x, y); c.rotate(turn); c.drawImage(cut[i], -z, -z, z * 2, z * 2); c.restore(); };
      keep(c, W, H, t > 2.6 && t < APART ? [W, H, x0, y0, S].join() : null, (c) => {
        c.fillStyle = INK; c.fillRect(0, 0, W, H);
        [7, 3, 5, 6, 8, 4, 0, 2].forEach((i, n) => { const go = ease(span(t, APART + n * 0.09, APART + n * 0.09 + 1.2)), k = go ? 1 - go : back(span(t, 0.3 + n * 0.2, 1.05 + n * 0.2)), gx = i % N - 1, gy = ((i / N) | 0) - 1, far = (1 - k) * s; put(c, i, x0 + (i % N + 0.5) * s + gx * far * 0.15 + sin(i * 2.4) * far * 0.07, y0 + (((i / N) | 0) + 0.5) * s + gy * far * 0.13 + cos(i * 1.7) * far * 0.07, TILT[i] * (1 - k)); });
      });
      // The light goes round the gap, longer and longer, until it holds the whole shape.
      const gx = x0 + (GAP + 0.5) * s, gy = y0 + s / 2, gone = ease(span(t, APART - 0.2, APART + 0.7)), seen = ease(span(t, 2.2, 4)) * (1 - gone);
      if (seen > 0.01) { const key = [gx, gy, s].join(); if (where !== key) { where = key; gap = loop(outline(GAP, s).map(([x, y]) => [gx + x, gy + y])); } const b = gap.n * (1 + t * 0.16); lamp.draw(c, W, H, gap, b - gap.n * seen, b, { dyes: ['#F3B43F', '#FFE3A0', '#FF9A4A'], w: 3.4, x0: gx - s, x1: gx + s, tip: 0.55 * min(1, seen * 3), alpha: 1 - 0.6 * clamp(fit), room: { x: gx - s, y: gy - s, w: s * 2, h: s * 2 } }); }
      const near = io(span(t, 2.7, 3.5)) * (1 - 0.94 * io(span(t, 3.9, 4.7))) * (1 - ease(span(t, APART, APART + 1))), k = lerp(near * 0.86, 1, fit), out = { x: s * 0.74, y: -s * 0.1, r: 0.36 };
      put(c, GAP, gx + out.x * (1 - k), gy + out.y * (1 - k), out.r * (1 - k));
    }
  };
}
