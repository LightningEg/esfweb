// One ribbon of light. A scene lays its shapes end to end on a single closed line, and the light is a stretch of that line:
// the front runs ahead and draws the next shape while the back lets go of the last one, so it never breaks, fades or jumps.
import { clamp, lerp } from './paint.js';
const { hypot, min, max, floor, ceil, PI, cos, sin } = Math, STEP = 3;
export const ease = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };

// Shapes are lists of points. These help to draw them.
export const curve = (p0, p1, p2, p3, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });
export const arc = (x, y, r, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const v = lerp(a, b, i / n); return [x + cos(v) * r, y + sin(v) * r]; });
export const round = (x, y, w, h, r) => [[x + w / 2, y], [x + w - r, y], ...arc(x + w - r, y + r, r, -PI / 2, 0, 12), ...arc(x + w - r, y + h - r, r, 0, PI / 2, 12), ...arc(x + r, y + h - r, r, PI / 2, PI, 12), ...arc(x + r, y + r, r, PI, PI * 1.5, 12), [x + w / 2, y]];

// Joins the shapes with curves that leave and arrive in the direction the light is already going, and spaces the points evenly.
export function lay(shapes) {
  const out = [], marks = [], way = (a, b) => { const d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }; let left = 0, last = null;
  const add = (pts) => { for (const p of pts) { if (!last) { out.push(p[0], p[1]); last = p; continue; } let d = hypot(p[0] - last[0], p[1] - last[1]); if (!d) continue; const [ux, uy] = way(last, p); let at = STEP - left; while (at <= d) { out.push(last[0] + ux * at, last[1] + uy * at); at += STEP; } left = d - (at - STEP); last = p; } };
  shapes.forEach((s, i) => {
    const a = out.length / 2; add(s); marks.push([a, out.length / 2 - 1]); const n = shapes[(i + 1) % shapes.length], p0 = s.at(-1), p1 = n[0], t0 = way(s.at(-2), p0), t1 = way(p1, n[1]), k = hypot(p1[0] - p0[0], p1[1] - p0[1]) * 0.42 + 26;
    add(curve(p0, [p0[0] + t0[0] * k, p0[1] + t0[1] * k], [p1[0] - t1[0] * k, p1[1] - t1[1] * k], p1, 90));
  });
  return { p: out, n: out.length / 2, marks };
}

const point = ({ p, n }, v) => { const i = floor(v), f = v - i, j = ((i % n) + n) % n, k = (j + 1) % n; return [lerp(p[j * 2], p[k * 2], f), lerp(p[j * 2 + 1], p[k * 2 + 1], f)]; };
function spot(c, [x, y], r, alpha) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.22, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.fillStyle = g; c.globalCompositeOperation = 'lighter'; c.globalAlpha = alpha; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); }
// The glow, from the outside in: how many times wider than the line, and how strong.
const GLOW = [[11, 0.07], [7.8, 0.1], [5.2, 0.14], [3.2, 0.2], [1.8, 0.3]];
// While a picture holds still it is kept, and only what moves over it is painted.
export function kept() { const own = document.createElement('canvas'), o = own.getContext('2d'); let was = null; return (c, W, H, key, paint) => { const { width, height } = c.canvas; if (key === null) { was = null; return paint(c); } if (was !== key + width + 'x' + height) { was = key + width + 'x' + height; own.width = width; own.height = height; o.setTransform(c.getTransform()); paint(o); } c.drawImage(own, 0, 0, W, H); }; }

export function light() {
  const soft = document.createElement('canvas'), q = soft.getContext('2d'), Z = 4;
  // Draws the line from point a to point b. dyes: the colours along the box, left to right. w: how thick. tip: how bright its front is. room: the part of the canvas it stays in.
  function draw(c, W, H, line, a, b, { dyes, w = 4, alpha = 1, x0 = 0, x1 = W, tip = 0, room = { x: 0, y: 0, w: W, h: H } }) {
    a = max(a, b - line.n + 1); if (b - a < 1 || alpha <= 0) return; const { p, n } = line, i0 = ceil(a), i1 = floor(b), path = new Path2D();
    const at = (v) => point(line, v);
    path.moveTo(...at(a)); for (let i = i0; i <= i1; i++) { const j = ((i % n) + n) % n; path.lineTo(p[j * 2], p[j * 2 + 1]); } path.lineTo(...at(b));
    const paint = (g) => { const v = g.createLinearGradient(x0, 0, x1, 0); dyes.forEach((d, i) => v.addColorStop(i / (dyes.length - 1), d)); return v; };
    // The glow: wide strokes laid over each other on a small sheet, which the browser smooths when it is drawn up to size.
    const sw = ceil(room.w / Z), sh = ceil(room.h / Z); if (soft.width !== sw || soft.height !== sh) { soft.width = sw; soft.height = sh; } q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, sw, sh); q.scale(1 / Z, 1 / Z); q.translate(-room.x, -room.y); q.lineCap = q.lineJoin = 'round'; q.strokeStyle = paint(q);
    for (const [wide, much] of GLOW) { q.lineWidth = w * wide; q.globalAlpha = much; q.stroke(path); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = alpha; c.drawImage(soft, room.x, room.y, sw * Z, sh * Z); c.restore();
    c.save(); c.globalAlpha = alpha; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = paint(c); c.lineWidth = w; c.stroke(path); c.strokeStyle = '#FFFFFF'; c.globalAlpha = alpha * 0.82; c.lineWidth = w * 0.42; c.stroke(path);
    c.restore(); if (tip > 0.01) spot(c, at(b), w * (1.5 + 3.5 * tip), alpha);
  }
  // A brighter spot that runs along the line, g from 0 to 1.
  const glint = (c, line, a, b, g, w) => { if (g > 0 && g < 1) spot(c, point(line, lerp(a, b, g)), w * 4.5 * sin(PI * g) ** 0.5 + 0.1, 1); };
  return { draw, glint };
}
// A single shape the light can run round and round.
export function loop(pts) { const p = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / STEP)); for (let j = 0; j < n; j++) p.push(lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)); }); return { p, n: p.length / 2, marks: [] }; }
// Where the front is, across the page, for words that are written as the light goes over them.
export const spotX = (line, v) => { const j = ((floor(v) % line.n) + line.n) % line.n; return line.p[j * 2]; };
