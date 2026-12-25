// Lightning's scene, made of Lightning's own drawings: the Nile of its first screens, the skies of its sections, its colours, type and mark.
// One hundred pieces make every picture. They are a bank message, then a city that charts the month, then a pyramid that shows the investments by risk.
// The city's towers are to scale, one piece for each hundredth of the spending. The pyramid's rows hold 1, 3, 5... 19 stones, so one stone is one percent.
import { lerp, ease, span, words, blend, clamp } from './paint.js';
import { kept } from './ribbon.js';
const { min, max, floor, round, sin, PI } = Math, TAU = PI * 2, BODY = 'Manrope, Alexandria, sans-serif', HEAD = 'Bricolage, Alexandria, sans-serif';
// Colours by meaning, from the app's guideline: soft rose is money out, strong rose is the payment you are looking at.
const INK = '#0D2233', INK2 = '#304A5C', OUT = '#E68CA8', PAID = '#C93D72', IN = '#097852';
const SPENT = [['Housing', 9500, 42], ['Groceries', 6240, 28], ['Transport', 2900, 13], ['Eating out', 2100, 9], ['Other', 1700, 8]], NEW = 640;
const RISK = [['High risk', '#08744A', '', 5], ['Medium risk', '#D9A441', INK, 2], ['Low risk', '#00907F', '#FFFFFF', 3]];
const HOLD = 3.7, GO = 1.9, ONE = HOLD + GO, ALL = ONE * 3, money = (n) => round(n).toLocaleString('en-US');
// The same picture for a tall room and for a wide one. shore: where the water starts. tower, stone, note: the size of a piece in each picture.
// In a room taller than it is wide the towers and the pyramid grow with it, so the picture fills it and never floats in the middle.
const tall = (h) => ({ w: 300, h, shore: h - 54, tower: [15, min(17.5, 13 + (h - 300) * 0.05)], stone: [15.6, min(20, 15 + (h - 300) * 0.055)], note: [14.2, 14.4], at: 24, msg: 24 + (h - 300) * 0.45, tall: true }), TALLS = new Map(), room = (R) => { const h = clamp(round(300 * R.h / R.w / 10) * 10, 300, 420); if (!TALLS.has(h)) TALLS.set(h, tall(h)); return TALLS.get(h); };
const WIDE = { w: 376, h: 262, shore: 212, tower: [17, 10.4], stone: [18.6, 12.4], note: [16, 14], at: 12, msg: 12 };

/* the drawings, from the app's river.css, nile.css and river_scenes.html */
const SKY = [['#B9E4D8', '#DCF3E8', '#FFFAE4', '#A9CFCB'], ['#F4CBD8', '#FBE3E7', '#FFF6E6', '#EAC4CF'], ['#BBDDF2', '#E0F0F3', '#FFF0CF', '#EFDDB2']];
const SUN = [[204, -76, 19], [232, -136, 17], [252, -136, 19]], BOAT = [[222, 40, 0.62], [150, 51, 0.36], [246, 51, 0.36]];
const D = {
  trunk: 'M0 0Q-5-46 13-92', palm: 'M13-92Q-15-110-37-84-14-95 13-92 34-116 65-90 38-97 13-92 2-122-32-116-6-109 13-92 21-126 52-124 26-113 13-92-13-86-20-62-3-80 13-92 40-84 43-60 32-79 13-92Z',
  mosque: 'M-34 0v-34h68v34zM-24-32a24 25 0 0 1 48 0zM-2-54h4v-9h-4zM-50 0v-72l5-4v-22l4-12 4 12v22l5 4v72zM36 0v-72l5-4v-22l4-12 4 12v22l5 4v72z', city: 'M-150 0v-34h34v34zM-112 0v-56h26v56zM-82 0v-28h40v28zM62 0v-44h30v44zM96 0v-66h22v66zM122 0v-36h44v36zM170 0v-50h26v50z',
  tower: 'M-8 0-5-122H5L8 0zM-13-122q2-13 26 0zM-15 0h30v-6h-30zM-1.5-130v-18h3v18z', giza: 'M-82 0 0-86 82 0zM48 0 106-60 164 0z', cart: 'M2 3h3l3 11h11l3-8H6M9 20h.01M18 20h.01',
  sail: 'M58-32-36-150Q-66-88-60-32 0-24 58-32Z', mast: 'M6-10V-92M66-22-40-155', boom: 'M-62-32Q0-24 60-31', hull: 'M-68-19Q0 0 70-24L52 8Q0 18-48 8Z', rim: 'M-68-19Q0 0 70-24L67-18Q0 6-64-13Z',
  leaf: 'M100 10 C100 3 94 -1 88 2.5 L50 22 C19 37.5 0 66 0 105 L0 196 C0 221 20 231 41 219 L100 190 Z', fold: 'M0 138.5 L100 90 L100 190 L41 219 C20 231 0 221 0 196 Z'
}; let P = null;

// Where each piece stands in each picture, left to right, and its colour there. `up`: how high it is, so the pictures are built from the ground.
function stands(V) {
  const note = [], city = [], tomb = [], [nw, nh] = V.note, nl = (V.w - nw * 20) / 2, [tw, th] = V.tower, tl = (V.w - tw * 19) / 2, [sw, sh] = V.stone;
  for (let i = 0; i < 20; i++) for (let j = 0; j < 5; j++) { const paid = j === 2 && i > 15 && i < 19; const sx = i === 0 ? 0.8 : i === 19 ? -0.8 : 0, sy = j === 0 ? 0.8 : j === 4 ? -0.8 : 0; note.push({ x: nl + (i + 0.5) * nw + sx, y: V.msg + (j + 0.5) * nh + sy, w: nw + 0.7, h: nh + 0.7, r: 0, fill: '#FFFFFF', paid, up: Math.abs(i - 9.5) / 10 }); }
  // The four in the corners tuck in under the round corners of the sheet.
  for (const n of [0, 4, 95, 99]) { const p = note[n]; p.x += n < 50 ? 3 : -3; p.y += n % 5 ? -3 : 3; p.w = p.h = 8; }
  SPENT.forEach(([, , n], b) => { for (let k = 0; k < n; k++) { const row = floor(k / 3); city.push({ x: tl + (b * 4 + (k % 3) + 0.5) * tw, y: V.shore - (row + 0.5) * th, w: tw - 1.6, h: th - 1.6, r: 2.5, fill: OUT, paid: b === 1 && k >= n - 3, up: row / 14, lamp: (k * 7 + b * 3) % 5 < 2 }); } });
  let row = 0; RISK.forEach(([, fill, , rows]) => { for (let q = 0; q < rows; q++, row++) for (let k = 0; k <= row * 2; k++) tomb.push({ x: V.w / 2 + (k - row) * sw, y: V.shore - (9.5 - row) * sh, w: sw - 0.9, h: sh - 0.9, r: 1.5, fill: k < row ? blend(fill, INK, 0.1) : fill, up: (9 - row) / 9 }); });
  for (const p of city) if (p.paid) p.fill = PAID;
  const by = (a, b) => (b.paid ? 1 : 0) - (a.paid ? 1 : 0) || a.x - b.x || b.y - a.y, across = (a, b) => a.x - b.x || b.y - a.y, sets = [note, city, tomb];
  // Which piece goes where: the payment goes to Groceries, and the rest keep to their side, so the pieces cross as little as they can.
  return { sets, roads: [[note, city, by], [city, tomb, across], [tomb, note, across]].map(([a, b, f]) => { const to = [...b].sort(f); return [...a].sort(f).map((p, i) => [p, to[i], (i * 37) % 100 / 100]); }) };
}

export function ledger(calm) {
  P ||= Object.fromEntries(Object.entries(D).map(([k, d]) => [k, new Path2D(d)])); const all = new Map(), pieceSet = () => { if (!all.has(V)) all.set(V, stands(V)); return all.get(V); };
  const keep = kept(); let c, V = WIDE, t = 0, life = 0, stay = null, told = () => {}, said = -1;
  const text = (s, x, y, size, o = {}) => words(c, s, x, y, { size, face: BODY, weight: 700, fill: INK, ...o });
  const at = (x, y, s, fn, sy = s) => { c.save(); c.translate(x, y); c.scale(s, sy); fn(); c.restore(); }, fill = (p, dye) => { c.fillStyle = dye; c.fill(p); }, line = (p, dye, w) => { c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = dye; c.stroke(p); }, wave = (n, d = 0) => sin((life / ALL * n + d) * TAU);
  const fall = (y0, y1, dyes) => { const g = c.createLinearGradient(0, y0, 0, y1); dyes.forEach((d, i) => g.addColorStop(i / (dyes.length - 1), d)); return g; };

  /* what stands on the river */
  const palm = (x, s, f = 1, dye = '#3F7480') => { at(x, V.shore + 2, s * f, () => { c.rotate((0.5 + 2 * wave(3, x / 90)) * PI / 180); line(P.trunk, dye, 7); fill(P.palm, dye); }, s); };
  const far = [
    (dye) => { at(214, V.shore, 0.62, () => fill(P.giza, dye)); at(-20, V.shore, 0.42, () => fill(P.mosque, dye)); at(400, V.shore, 0.5, () => fill(P.city, dye)); },
    (dye) => { at(200, V.shore, 0.8, () => { fill(P.city, dye); at(0, 0, 0.9, () => fill(P.mosque, dye)); }); at(-90, V.shore, 0.8, () => { fill(P.city, dye); fill(P.mosque, dye); }); at(V.w + 34, V.shore, 0.9, () => fill(P.tower, dye)); },
    (dye) => { for (const [x, s] of [[-34, 0.8], [V.w + 40, 1]]) at(x, V.shore, s, () => { fill(P.giza, dye); c.globalAlpha *= 0.5; c.beginPath(); c.moveTo(0, -86); c.lineTo(-82, 0); c.lineTo(8, 0); c.moveTo(106, -60); c.lineTo(48, 0); c.lineTo(112, 0); c.fillStyle = '#D9BF87'; c.fill(); }); }
  ];
  const near = [
    () => { palm(-34, 0.8); palm(V.w - 14, 0.95, -1); palm(V.w + 34, 0.7); at(96, V.shore, V.tall ? 1 : 0.9, () => {
      c.fillStyle = '#EBD5A3'; c.fillRect(-90, -10, 190, 14); c.beginPath(); for (const x of [-78, 88]) { c.moveTo(x, 4); c.lineTo(x, 13); } c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#8A6D43'; c.stroke();
      c.fillStyle = '#1C5C84'; c.beginPath(); c.roundRect(-61, -94, 122, 84, 6); c.fill(); c.fillStyle = '#FFE9AD'; c.beginPath(); c.roundRect(-49, -60, 52, 34, 4); c.fill(); c.fillStyle = '#0A2442'; c.beginPath(); c.roundRect(13, -62, 34, 52, 4); c.fill();
      const u = 134 / 5; for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#14A874'; c.beginPath(); c.moveTo(-67 + u * i, -96); c.lineTo(-67 + u * (i + 1), -96); c.lineTo(-67 + u * (i + 1), -78); c.ellipse(-67 + u * (i + 0.5), -78, u / 2, 7, 0, 0, PI); c.fill(); }
      at(-33, -53, 0.85, () => line(P.cart, '#0B6DD6', 2.8)); }); },
    () => { palm(-40, 0.7, 1, '#9A5C7C'); palm(V.w + 60, 0.75, -1, '#9A5C7C'); },
    () => { palm(-34, 0.75, -1, '#4C7A72'); palm(V.w + 32, 0.8, 1, '#4C7A72'); }
  ];
  function river(i, j, g, x0, x1, y0, y1) {
    const S = V.shore, wide = x1 - x0; const sky = (n, a) => { if (a <= 0) return; c.globalAlpha = a; c.fillStyle = fall(y0, S, SKY[n].slice(0, 3)); c.fillRect(x0, y0, wide, S - y0); c.globalAlpha = 1; }; sky(i, 1); sky(j, g); c.globalAlpha = 0.7 * sin(PI * g); c.fillStyle = '#FFF6E6'; c.fillRect(x0, y0, wide, S - y0); c.globalAlpha = 1;
    const [x, y, r] = SUN[i].map((v, n) => lerp(v, SUN[j][n], g)), sx = x * V.w / 300, sy = S + y * (V.tall ? 1 : 0.82) - 34 * sin(PI * g); for (const [m, a] of [[1.9, 0.45], [1.5, 0.6], [1, 1]]) { c.globalAlpha = a; c.fillStyle = m > 1 ? '#FFF3CC' : '#FFE9A8'; c.beginPath(); c.arc(sx, sy, r * m, 0, TAU); c.fill(); } c.globalAlpha = 1;
    for (const [n, a, d] of [[i, 1 - g, -g], [j, g, 1 - g]]) { if (a <= 0) continue; c.save(); c.globalAlpha = a; c.translate(d * wide * 0.45, 0); far[n](SKY[n][3]); c.restore(); }
    c.fillStyle = fall(S, max(S + 40, y1), ['#A9D6EE', '#E4F4FA']); c.fillRect(x0, S, wide, y1 - S);
    // The sun's path on the water, and the glints.
    c.fillStyle = '#FFF6DC'; for (let n = 0; n < 6; n++) { const w = (44 - n * 4 + (n % 3) * 10) * (1 - 0.25 * (1 + wave(6, n * 0.31)) / 2); c.globalAlpha = 0.8 - n * 0.1; c.beginPath(); c.roundRect(sx - w / 2 + (n % 2 ? -5 : 5), S + 7 + n * 9, w, 2.4, 1.2); c.fill(); }
    c.fillStyle = '#FFFFFF'; c.globalAlpha = 0.85; for (let n = 0; n < 12; n++) { const y = S + 12 + (n * 37) % max(30, y1 - S - 20); c.beginPath(); c.roundRect(x0 + ((n * 171) % 97) / 97 * wide + 14 * wave(2, n / 9), y, 18 + (n % 4) * 9, 2, 1); c.fill(); } c.globalAlpha = 1;
    const G = wide + 220; for (const [n, d] of [[i, -g * G], [j, (1 - g) * G]]) if (n === i || g > 0) { c.save(); c.translate(d, 0); c.fillStyle = ['#8DB9AE', '#B77F98', '#D9BF87'][n]; c.beginPath(); c.moveTo(-70, S + 4); c.quadraticCurveTo(V.w / 2, S - 9, V.w + 70, S + 4); c.fill(); near[n](); c.restore(); }
  }
  // The felucca from the app, with Lightning's mark on its sail, as supplied. It leans into the wind when the picture changes.
  function boat(i, j, g) {
    const [x, y, k] = BOAT[i].map((v, n) => lerp(v, BOAT[j][n], g)); at(x * V.w / 300, V.shore + y * (V.tall ? 1 : 0.86), k, () => {
      if (g > 0) { c.globalAlpha = 0.85 * sin(PI * g); c.beginPath(); c.moveTo(-66, 10); c.quadraticCurveTo(-96, 13, -124, 10); c.moveTo(-60, 17); c.quadraticCurveTo(-84, 21, -106, 19); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = '#FFFFFF'; c.stroke(); c.globalAlpha = 1; }
      c.translate(0, 1.5 * wave(4)); c.rotate((2.2 * wave(4, 0.2) + 7 * sin(PI * g)) * PI / 180); line(P.mast, '#7A5A33', 4); fill(P.sail, '#FFFFFF');
      at(-24.3, -71.5, 0.175, () => [['#0B6DD6', '#3A93EB'], ['#14A874', '#4CC593']].forEach((dyes, n) => { c.save(); if (n) c.rotate(PI); c.translate(-100, -140); fill(P.leaf, dyes[0]); fill(P.fold, dyes[1]); c.restore(); }));
      line(P.boom, '#7A5A33', 2.5); fill(P.hull, '#8A5A33'); fill(P.rim, '#FFF3D6'); });
  }

  /* the pieces, and the words that come once they rest */
  const block = (x, y, w, h, r, dye) => { c.fillStyle = dye; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); c.fill(); };
  function pieces(i, f) {
    const { sets, roads } = pieceSet(); if (!f) { if (i) for (const p of sets[i]) block(p.x, p.y, p.w, p.h, p.r, p.fill); return; }
    // First the seams open, then each piece lifts, turns over to its next colour and settles, the lowest ones first.
    const loose = ease(span(f, 0, 0.16)); for (const [a, b, r] of roads[i]) {
      const late = b.paid ? 0.46 : 0.04 + b.up * 0.34 + r * 0.06, q = span(f, late, late + 0.52), k = ease(q), h = sin(PI * k), s = 1 - 0.16 * loose * (1 - k) - 0.1 * h, x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k) - h * (26 + r * 34);
      const turn = max(0.1, Math.abs(Math.cos(PI * k))); c.save(); c.translate(x, y); c.rotate(h * (0.5 + r * 0.7) * (r > 0.5 ? 1 : -1));
      block(0, 0, lerp(a.w, b.w, k) * s * turn, lerp(a.h, b.h, k) * s, lerp(a.r, b.r, max(k, loose * 0.6)), k > 0.5 ? b.fill : a.paid && !i ? blend(a.fill, PAID, loose) : a.fill); c.restore();
    }
  }
  function title(small, sum, a, right) { if (a <= 0) return; const x = right ? V.w - 6 : 6, o = { alpha: a, align: right ? 'right' : 'left' }; text(small, x, V.at - 6, 14, { ...o, weight: 600, fill: INK2 }); text(`${money(sum)} EGP`, x, V.at + 22, 28, { ...o, face: HEAD, weight: 800 }); }
  // The sheet the message is written on, with its soft shadow. Painted once.
  let sheetOf = null; function paper(w, h) { if (sheetOf && sheetOf.of === w) return sheetOf; const e = document.createElement('canvas'), g = e.getContext('2d'), z = 3; e.width = (w + 60) * z; e.height = (h + 80) * z; g.scale(z, z); g.translate(30, 30); g.shadowColor = 'rgba(13,34,51,.16)'; g.shadowBlur = 22 * z; g.shadowOffsetY = 8 * z; g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(0, 0, w, h, 18); g.moveTo(108, h - 2); g.lineTo(92, h + 13); g.lineTo(84, h - 2); g.fill(); e.of = w; return (sheetOf = e); }
  // u: seconds since the picture came to rest. a: how much of its words still shows.
  function note(u, a) {
    const [w, h] = [V.note[0] * 20, V.note[1] * 5], x = (V.w - w) / 2, y = V.msg, m = y + h / 2; if (a <= 0) return; c.save(); c.globalAlpha = a; c.drawImage(paper(w, h), x - 30, y - 30, w + 60, h + 80);
    const come = ease(span(u, -0.2, 0.3)), done = ease(span(u, 1.25, 1.65)); c.globalAlpha = a * come; c.fillStyle = blend('#E3F0FC', '#DDF3E6', done); c.beginPath(); c.arc(x + 32, m, 18, 0, TAU); c.fill(); c.lineWidth = 2.2; c.lineCap = c.lineJoin = 'round';
    if (done < 1) { c.globalAlpha = a * come * (1 - done); c.strokeStyle = '#0B6DD6'; c.beginPath(); c.roundRect(x + 23, m - 7, 18, 12, 4); c.moveTo(x + 27, m + 5); c.lineTo(x + 27, m + 9); c.lineTo(x + 32, m + 5); c.stroke(); } c.globalAlpha = a * come;
    if (done > 0) { c.strokeStyle = IN; c.beginPath(); c.moveTo(x + 24.5, m + 0.5); c.lineTo(x + 24.5 + 5.5 * min(1, done * 2), m + 0.5 + 5.5 * min(1, done * 2)); if (done > 0.5) c.lineTo(x + 30 + 10 * (done * 2 - 1), m + 6 - 11 * (done * 2 - 1)); c.stroke(); }
    text('SMS from your bank', x + 60, m - 6, 13, { weight: 600, fill: INK2, alpha: 1 - done }); text('Logged by itself', x + 60, m - 6, 13, { fill: IN, alpha: done }); text('Zamalek Market', x + 60, m + 15, 16); text('−' + NEW, x + w - 14, m + 15, 18, { fill: PAID, align: 'right' }); c.restore();
  }
  function city(u, a) {
    const [tw, th] = V.tower, tl = (V.w - tw * 19) / 2, land = ease(span(u, -0.25, 0.7)), sum = SPENT.reduce((n, [, v]) => n + v, 0); title('Spent this month', sum - NEW * (1 - land), a * ease(span(u, -0.2, 0.3)), true);
    for (const p of pieceSet().sets[1]) if (p.lamp && !p.paid) { const k = a * ease(span(u, 0.2 + p.up * 0.9, 0.6 + p.up * 0.9)); if (k > 0) { c.globalAlpha = k * 0.95; block(p.x, p.y, V.tower[1] * 0.36, V.tower[1] * 0.46, 1, '#FFE9AD'); } } c.globalAlpha = 1;
    SPENT.forEach(([name, v, n], i) => { const k = a * ease(span(u, -0.3 + i * 0.1, 0.2 + i * 0.1)), x = tl + (i * 4 + 1.5) * tw, y = V.shore - Math.ceil(n / 3) * th - 7; text(name, x, y - 15, 12, { weight: 600, fill: INK2, align: 'center', alpha: k }); text(money(v - (i === 1 ? NEW * (1 - land) : 0)), x, y, 14, { align: 'center', alpha: k }); });
  }
  function tomb(u, a) {
    const n = ease(span(u, -0.2, 0.8)), [sw, sh] = V.stone, y = V.shore - sh * 10; title('Worth today', 240000 * lerp(0.9, 1, n), a * ease(span(u, -0.2, 0.3)), false); const k = (i) => a * ease(span(u, 0.1 + (2 - i) * 0.22, 0.55 + (2 - i) * 0.22)), mid = V.w / 2, o = (i) => ({ align: 'center', fill: RISK[i][2], alpha: k(i) });
    // The stones close up behind their words, so no seam runs through a letter.
    const slab = (i, from, rows, half) => { c.globalAlpha = k(i); for (const side of [-1, 0]) { c.fillStyle = side ? blend(RISK[i][1], INK, 0.1) : RISK[i][1]; c.fillRect(mid + (side ? -half : -0.5) * sw, y + sh * from + 1.5, (half + (side ? -0.5 : 0.5)) * sw, sh * rows - 3); } c.globalAlpha = 1; }; slab(1, 5, 2, 4.5); slab(2, 7, 3, 4.5);
    text('Low risk 51%', mid, y + sh * 8.5 + 6, 18, o(2)); text('Medium risk 24%', mid, y + sh * 6 + 5, 14.5, o(1)); text('High risk 25%', mid - sw * 3.7, y + sh * 2.9, 14.5, { align: 'right', fill: RISK[0][1], alpha: k(0) });
  }
  const says = [note, city, tomb];
  return {
    tell: (fn) => { told = fn; }, jump(v) { t = life = v; said = -1; stay = null; }, rest() { t = calm ? ONE * 2 + HOLD - 0.01 : 0; stay = null; said = -1; }, begin() { this.rest(); },
    // Someone picked a step: turn to it by the same road and stay.
    go(n) { stay = n; if (calm) { t = n * ONE + HOLD - 0.01; told(n); } },
    move(dt) { if (calm) return; life += dt; const held = t % ONE < HOLD; if (stay === null) t += dt; else if (held && floor(t / ONE) % 3 === stay) t = min(t + dt, stay * ONE + HOLD - 0.01); else t = held ? floor(t / ONE) * ONE + HOLD : t + dt * 1.25; if (t >= ALL) t -= ALL; },
    draw(ctx, W, H, R) {
      c = ctx; V = R.w / R.h > 1.08 ? WIDE : room(R); const k = min(1.75, R.w / V.w, R.h / V.h), i = floor(t / ONE) % 3, j = (i + 1) % 3, u = t % ONE, f = clamp((u - HOLD) / GO), g = ease(f), n = g > 0.5 ? j : i, l = R.x + (R.w - V.w * k) / 2, top = R.y + (R.h - V.h * k) / 2; if (said !== n) { said = n; told(n); }
      // While the picture rests, the river behind it is kept and painted afresh twenty times a second. The boat and the pieces move on every frame.
      keep(ctx, W, H, f ? null : [i, floor(life * 20), k, l, top, V.h].join(), (on) => { c = on; c.save(); c.translate(l, top); c.scale(k, k); river(i, j, g, -l / k, (W - l) / k, -top / k, (H - top) / k); c.restore(); }); c = ctx;
      c.save(); c.translate(l, top); c.scale(k, k); boat(i, j, g); pieces(i, f);
      says[i](min(u, HOLD) + 0.001, 1 - ease(span(f, 0, i ? 0.13 : 0.08))); if (f > 0) says[j](u - ONE, ease(span(f, j ? 0.86 : 0.93, 1))); c.restore();
    }
  };
}
