// What people do together: four hands bring a tool, and the help it gets, into one puzzle. k is how far they have come, 0 to 1.
import { RED, TEAL, GOLD, CREAM, INK, HEAD, ARAB, words, ease } from './paint.js';
const { PI } = Math;
const SAY = [['Your tool', 'شغلك', GOLD, INK], ['Polish it', 'نظبّطه', TEAL, INK], ['Market it', 'نوصّله للناس', RED, CREAM], ['Build it', 'نبنيه', CREAM, INK]];
function side(p, x, y, dx, dy, knob) {
  if (!knob) { p.lineTo(x + dx, y + dy); return; } const nx = dy * knob, ny = -dx * knob, at = (a, b) => [x + dx * a + nx * b, y + dy * a + ny * b];
  p.lineTo(...at(0.38, 0)); p.bezierCurveTo(...at(0.45, 0.02), ...at(0.34, 0.2), ...at(0.5, 0.2)); p.bezierCurveTo(...at(0.66, 0.2), ...at(0.55, 0.02), ...at(0.62, 0)); p.lineTo(x + dx, y + dy);
}
// Clockwise from the top left. Each piece's knob goes into the next one.
const KNOBS = [[0, -1, -1, 0], [0, 0, -1, 1], [1, 0, 0, 1], [1, -1, 0, 0]];
function piece(i, s) { const p = new Path2D(), h = s / 2, k = KNOBS[i]; p.moveTo(-h, -h); side(p, -h, -h, s, 0, k[0]); side(p, h, -h, 0, s, k[1]); side(p, h, h, -s, 0, k[2]); side(p, -h, h, 0, -s, k[3]); p.closePath(); return p; }
// An arm the way a tomb painter drew one: flat, seen from the side, long straight fingers and a broad bracelet. It points along +x, fingertips at 0.
function arm(c, u, long, skin, one, two) {
  c.lineWidth = Math.max(2.5, u * 0.075); c.strokeStyle = INK; c.lineJoin = 'round'; const go = (fill, f) => { c.beginPath(); f(); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); };
  go(skin, () => { c.moveTo(-long, -u * 0.86); c.lineTo(-u * 2.7, -u * 0.5); c.lineTo(-u * 2.7, u * 0.5); c.lineTo(-long, u * 0.86); });
  // thumb, then the palm, then the fingers side by side
  go(skin, () => { c.moveTo(-u * 2.3, -u * 0.42); c.bezierCurveTo(-u * 1.9, -u * 1.0, -u * 1.5, -u * 1.22, -u * 0.98, -u * 1.2); c.bezierCurveTo(-u * 0.72, -u * 1.18, -u * 0.74, -u * 0.92, -u * 0.98, -u * 0.9); c.bezierCurveTo(-u * 1.25, -u * 0.86, -u * 1.3, -u * 0.6, -u * 1.36, -u * 0.3); });
  const w = u * 0.31, tips = [-0.1, 0, -0.06, -0.3]; tips.forEach((t, i) => { const y = -u * 0.6 + i * w; c.beginPath(); c.roundRect(-u * 1.7, y, u * (1.7 + t), w, [0, w / 2, w / 2, 0]); c.fillStyle = skin; c.fill(); c.stroke(); });
  c.beginPath(); c.moveTo(-u * 2.75, -u * 0.5); c.bezierCurveTo(-u * 2.3, -u * 0.52, -u * 2, -u * 0.62, -u * 1.3, -u * 0.6); c.lineTo(-u * 1.3, u * 0.64); c.bezierCurveTo(-u * 2, u * 0.66, -u * 2.3, u * 0.52, -u * 2.75, u * 0.5); c.fillStyle = skin; c.fill();
  c.beginPath(); c.moveTo(-u * 2.75, -u * 0.5); c.bezierCurveTo(-u * 2.5, -u * 0.51, -u * 2.35, -u * 0.52, -u * 2.2, -u * 0.55); c.moveTo(-u * 1.3, u * 0.64); c.bezierCurveTo(-u * 2, u * 0.66, -u * 2.3, u * 0.52, -u * 2.75, u * 0.5); c.stroke();
  [[2.72, 0.2, one], [2.92, 0.42, two], [3.34, 0.2, one]].forEach(([x, n, dye]) => { c.beginPath(); c.rect(-u * (x + n), -u * 0.64, u * n, u * 1.28); c.fillStyle = dye; c.fill(); c.stroke(); });
}
export function hands(c, W, H, R, k, wide) {
  const S = wide ? Math.min(R.w * 0.62, R.h * 0.66) : Math.min(R.w * 0.66, R.h * 0.84), s = S / 2, X = R.x + R.w * (wide ? 0.44 : 0.5), Y = R.y + R.h * 0.5, u = s * (wide ? 0.25 : 0.27), far = 1 - ease(k);
  const SKIN = ['#8A4B2A', '#C98650', '#6B3A22', '#B06A3B'], CUFF = [[GOLD, TEAL], [RED, GOLD], [GOLD, CREAM], [TEAL, GOLD]];
  // Where each arm comes from: its angle, and where on its piece the fingers rest.
  const FROM = wide ? [[PI / 2, -0.1, -0.3], [PI, 0.33, -0.08], [PI, 0.33, 0.1], [-PI / 2, -0.1, 0.33]] : [[PI / 2, -0.1, -0.3], [PI, 0.33, -0.08], [PI, 0.33, 0.1], [0, -0.31, 0.2]];
  const at = SAY.map((_, i) => { const gx = i === 1 || i === 2 ? 1 : -1, gy = i > 1 ? 1 : -1, a = FROM[i][0], out = far * s * (1 + i * 0.12); return { x: X + gx * s / 2 - Math.cos(a) * out + gx * far * s * 0.16, y: Y + gy * s / 2 - Math.sin(a) * out + gy * far * s * 0.16, turn: far * [-0.2, 0.17, -0.14, 0.2][i] }; });
  c.lineJoin = 'round';
  [1, 2, 3, 0].forEach((i) => { const [en, ar, dye, ink] = SAY[i], p = at[i], q = piece(i, s); c.save(); c.translate(p.x, p.y); c.rotate(p.turn); c.fillStyle = dye; c.fill(q); c.lineWidth = Math.max(3, s * 0.03); c.strokeStyle = INK; c.stroke(q);
    const [dx, dy] = [[-0.08, 0.02], [-0.1, -0.12], [-0.1, 0.03], wide ? [-0.08, -0.08] : [-0.03, -0.14]][i].map((v) => v * s), z = s * 0.19; words(c, en, dx, dy + z * 0.02, { size: z, face: HEAD, weight: 400, fill: ink, align: 'center', fit: s * 0.6 }); words(c, ar, dx, dy + z * 1.15, { size: z * 1.02, face: ARAB, weight: 600, fill: ink, align: 'center', rtl: true, fit: s * 0.6 }); c.restore(); });
  at.forEach((p, i) => { const f = FROM[i]; c.save(); c.translate(p.x, p.y); c.rotate(p.turn); c.translate(f[1] * s, f[2] * s); c.rotate(f[0]); if (i === 2 || i === 0) c.scale(1, -1); arm(c, u, Math.max(W, H), SKIN[i], ...CUFF[i]); c.restore(); });
}
