// What gets woven into the cloth. Each of these takes a size in tiles and gives the colour of every tile, or nothing where it stays black.
import { block, layout, spells } from './letters.js';
import { pair } from './colours.js';
import { rgb, mix } from './cloth.js';
export const BONE = rgb('#F2E9D8'), INK = rgb('#0A0A0A');
const mod = (v, n) => ((v % n) + n) % n, tones = (key) => { const c = pair(key), g = rgb(c.ground), t = rgb(c.thread); return { ground: g, weave: mix(g, t, 0.16), mid: mix(g, t, 0.45), thread: t, dark: mix(g, INK, 0.45) }; };
// The whole cloth has one design, diamonds holding stars. A solved piece shows the part of it that was always there.
const design = (x, y) => { const u = mod(x + 12, 24) - 12, v = mod(y + 12, 24) - 12, a = Math.abs(u), b = Math.abs(v), d = a + b, e = Math.min(d, 24 - d), p = d <= 12 ? a : 12 - a, q = d <= 12 ? b : 12 - b; return e === 12 ? 3 : e === 10 ? 2 : e === 8 ? (p % 2 ? 1 : 2) : e < 7 && ((p === 0 || q === 0 || p === q) && e > 0) ? 3 : e === 0 ? 0 : e < 7 ? 0 : 1; };
const dyed = (k, c) => [mix(c.ground, INK, 0.12), c.ground, c.mid, c.thread][k];
// Pieces fit into each other like a puzzle: every side has a tab, going one way or the other.
const cell = (x, y, S) => {
  let i = Math.floor(x / S), j = Math.floor(y / S); const u = mod(x, S), v = mod(y, S), m = (S - 1) / 2, side = (a, b, c) => (mod(a * 7 + b * 13 + c * 5, 2) ? 1 : -1), deep = Math.max(2, Math.round(S * 0.18)), wide = (d) => (d === 0 ? 1.6 : 2.6);
  if (u < deep && Math.abs(v - m) < wide(u) && side(i, j, 0) > 0) return [i - 1, j]; if (u >= S - deep && Math.abs(v - m) < wide(S - 1 - u) && side(i + 1, j, 0) < 0) return [i + 1, j];
  if (v < deep && Math.abs(u - m) < wide(v) && side(i, j, 1) > 0) return [i, j - 1]; if (v >= S - deep && Math.abs(u - m) < wide(S - 1 - v) && side(i, j + 1, 1) < 0) return [i, j + 1]; return [i, j];
};
const paper = document.createElement('canvas'), pen = paper.getContext('2d', { willReadFrequently: true }), read = (w, h, f) => { paper.width = w; paper.height = h; f(pen); return pen.getImageData(0, 0, w, h).data; };
// A name our letters cannot spell, such as one in Arabic, is drawn in the site's own typeface and read back as tiles.
const raster = (name, w, h) => { const k = 4, d = read(w * k, h * k, (g) => { g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 100px Handjet, Alexandria, sans-serif'; const m = g.measureText(name), t = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, z = Math.min((w * k) / m.width, (h * k) / t) * 0.98; g.font = `700 ${100 * z}px Handjet, Alexandria, sans-serif`; g.fillText(name, (w * k) / 2, (h * k) / 2 + ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2) * z); }); return (x, y) => { let a = 0; for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) a += d[((y * k + v) * w * k + x * k + u) * 4 + 3]; return a > 255 * k * k * 0.42; }; };
// A name, filling its block to the edges, in the person's colour.
export function name(item, w, h) { const c = item.off ? { ground: rgb('#23201C'), weave: rgb('#2C2823'), thread: rgb('#6E6556'), dark: INK } : tones(item.colour), d = block({ name: item.name, cut: item.cut, crafts: item.crafts || [] }, w + 1, h + 1, spells(item.name) ? null : raster); return (x, y) => { const k = d[y * (w + 1) + x]; return k === 3 || k === 4 ? c.thread : k === 5 ? c.dark : k === 2 ? c.weave : c.ground; }; }

// The top of the page: the scarab, the people, and the pieces they solved. `low` is the row where the words begin.
export function opening({ w, h, low, phone, keep, emblem, people, problems }) {
  const first = phone ? 10 : 7, strip = phone ? Math.max(9, Math.min(21, Math.round((low - first) * 0.26))) : 0, ratio = emblem.naturalWidth / emblem.naturalHeight, eh = Math.max(16, Math.round(Math.min(phone ? low - first - strip - 3 : low - first + 3, (w * (phone ? 0.74 : 0.4)) / ratio))), ew = Math.round((eh * ratio) / 2) * 2 + 1, ex = (w - ew) / 2, ey = phone ? first + strip + 2 : first - 1;
  const k = 6, d = read(ew * k, eh * k, (g) => g.drawImage(emblem, 0, 0, ew * k, eh * k)), lit = new Uint8Array(w * h), body = new Uint8Array(w * h);
  for (let y = 0; y < eh; y++) for (let x = 0; x < ew; x++) { let a = 0; for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) a += d[((y * k + v) * ew * k + x * k + u) * 4 + 3]; if (a > 255 * k * k * (phone ? 0.34 : 0.4) && ey + y < h) lit[(ey + y) * w + ex + x] = 1; }
  for (let y = 0; y < h; y++) { let a = -1, b = -1; for (let x = 0; x < w; x++) if (lit[y * w + x]) { if (a < 0) a = x; b = x; } if (a >= 0) for (let v = -1; v < 2; v++) for (let x = a - 1; x <= b + 1; x++) if (y + v >= 0 && y + v < h && x >= 0 && x < w) body[(y + v) * w + x] = 1; }
  const n = people.length, half = (r, m) => layout(r, m), left = { x: 1, y: first + 1, w: ex - 3, h: low - first - 3 }, right = { ...left, x: ex + ew + 2 }, spots = phone ? half({ x: 1, y: first, w: w - 2, h: strip }, Math.max(1, Math.min(n, 3))) : [half(left, Math.max(2, Math.ceil(n / 2))), half(right, Math.max(2, Math.ceil(n / 2)))].flatMap((r) => r.sort((a, b) => b.w * b.h - a.w * a.h)).sort((a, b) => a.y - b.y || a.x - b.x);
  const own = new Int16Array(w * h).fill(-1), names = people.slice(0, spots.length).map((p, i) => { const r = spots[i], f = name(p, r.w, r.h); for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) own[y * w + x] = i; return { ...r, f }; });
  if (keep) for (let y = keep.y; y < keep.y + keep.h; y++) for (let x = keep.x; x < keep.x + keep.w; x++) if (own[y * w + x] === -1) own[y * w + x] = -2;
  const S = phone ? 13 : 15, cx = Math.floor(w / 2) - (S - 1) / 2, cy = ey + Math.round(eh * 0.52) - (S - 1) / 2, bits = new Map(); for (let y = 1; y < low; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (body[i] || own[i] !== -1 || y < first) continue; const [a, b] = cell(x - cx, y - cy, S), id = a + ',' + b; if (!bits.has(id)) bits.set(id, { a, b, tiles: [] }); bits.get(id).tiles.push(i); }
  const pieces = [...bits.values()].filter((p) => p.tiles.length > S * S * 0.42).map((p) => { const mx = p.tiles.reduce((s, i) => s + (i % w), 0) / p.tiles.length, my = p.tiles.reduce((s, i) => s + Math.floor(i / w), 0) / p.tiles.length; return { ...p, x: mx, y: my, far: Math.hypot(mx - w / 2, my - cy) + mod(p.a * 5 + p.b * 11, 7) * 1.9 }; }).sort((p, q) => p.far - q.far).slice(0, problems.length);
  const piece = new Int16Array(w * h).fill(-1); pieces.forEach((p, i) => p.tiles.forEach((t) => { piece[t] = i; }));
  return { pieces, names, scarab: { x: w / 2, y: ey + eh / 2 }, at: (solved, called) => (x, y) => { const i = y * w + x; if (lit[i]) return BONE; if (own[i] >= 0) return called ? names[own[i]].f(x - names[own[i]].x, y - names[own[i]].y) : null; const p = piece[i]; return p >= 0 && p < solved && !body[i] ? dyed(design(x - Math.floor(w / 2), y - cy), tones(problems[p].colour)) : null; } };
}

// Everyone's names side by side, with black left for whoever comes next. Someone trying a name on gets the largest free place.
export function crowd(w, h, people, guest) {
  const spots = layout({ x: 1, y: 1, w: w - 2, h: h - 2 }, Math.max(w < 90 ? 5 : 6, people.length + 3), 0).sort((a, b) => Math.round((a.y - b.y) / 6) || a.x - b.x), used = spots.slice(0, people.length), free = spots.slice(people.length).sort((a, b) => b.w * b.h - a.w * a.h)[0];
  const all = used.map((r, i) => ({ ...r, who: people[i] })); if (guest && free) all.push({ ...free, who: guest }); for (const r of all) r.f = name(r.who, r.w, r.h);
  return { all, at: (x, y) => { const r = all.find((v) => x >= v.x && y >= v.y && x < v.x + v.w && y < v.y + v.h); return r ? r.f(x - r.x, y - r.y) : null; } };
}

// Lightning: a month of money, a row a day. Every band has a job and leaves on its day. The green one stays.
export const MONEY = [['Yours', 6000, 1], ['Emergency fund', 3000, 0.87], ['Food', 6500, 0.74], ['Your sister’s', 6000, 0.59], ['Gam’eya', 4000, 0.44], ['Car', 5500, 0.29], ['Rent', 9000, 0.14]];
export function bands(w, h) { const all = MONEY.reduce((s, m) => s + m[1], 0), room = h - Math.ceil(h * 0.1); let sum = 0; return MONEY.map(([label, v, end]) => { const x = Math.round((sum / all) * (w + 1)); sum += v; return { label, v, x, w: Math.round((sum / all) * (w + 1)) - x - 1, end: Math.round(room * end) }; }); }
export function money(w, h) {
  const all = bands(w, h), green = tones('malachite'), stone = { ground: rgb('#3B352C'), weave: rgb('#4A4338'), mid: rgb('#635A4B'), thread: rgb('#8A7F6B') };
  return (x, y) => { const b = all.find((v) => x >= v.x && x < v.x + v.w); if (!b) return null; const u = x - b.x, m = Math.min(u, b.w - 1 - u); if (y >= b.end + 2 || (y >= b.end && u % 2)) return null; if (b === all[0]) { const s = (m + y) % 6; return m > 0 && s < 2 ? green.mid : green.thread; } const i = all.indexOf(b); return m === 0 ? stone.mid : (i % 3 === 0 ? (m + y) % 4 === 0 : i % 3 === 1 ? y % 4 === 0 : (u + y) % 5 === 0) ? stone.thread : stone.ground; };
}

// The same money before anyone took out what is promised: one green cloth, and each band rolls up to its own day. `gone` runs from 0 to 1 for each band.
export function salary(gone) {
  return (w, h) => {
    const all = bands(w, h), left = money(w, h), green = tones('malachite');
    return (x, y) => { const k = all.findIndex((v) => x >= v.x && x < v.x + v.w), g = k > 0 ? gone[k] : 0; if (k < 1 || g >= 1) return left(x, y); const b = all[k], u = x - b.x, m = Math.min(u, b.w - 1 - u), full = all[0].end, low = Math.round(full + (b.end - full) * g); if (y < b.end && g > 0.5) return left(x, y); return y >= low + 2 || (y >= low && u % 2) ? null : m > 0 && (m + y) % 6 < 2 ? green.mid : green.thread; };
  };
}

// Align: the djed, Egypt's sign for a backbone. The line in the middle is what you stand for and each step down is a day.
// A day you didn't live that way sits out of line, and a habit brings its part back. `off` runs from 1 to 0 for each part.
export const DAYS = [
  { value: 'Curiosity', habit: 'Read', doing: 'Reading', vital: 'learning', colour: 'gold', to: 0.4 },
  { value: 'Ambition', habit: 'Study', doing: 'Studying', vital: 'focus', colour: 'lapis', to: 0.7 },
  { value: 'Health', habit: 'Exercise', doing: 'Exercise', vital: 'energy', colour: 'carnelian', to: 1 }
];
export function djed(off) {
  return (w, h) => {
    const mid = Math.floor(w / 2), reach = Math.round(w * 0.31), cs = DAYS.map((d) => tones(d.colour)), days = 30, line = mix(BONE, INK, 0.1);
    const rows = Array.from({ length: h }, (_, y) => {
      const v = y / h, k = DAYS.findIndex((d) => v < d.to), from = k ? DAYS[k - 1].to : 0, part = (v - from) / (DAYS[k].to - from), day = Math.floor(v * days), a = Math.min(1, Math.max(0, off[k] * 1.7 - 0.7 * part)), ease = a * a * (3 - 2 * a), n = Math.sin(day * 12.99 + 4.1) * 43758.5453, side = (n - Math.floor(n)) * 2 - 1;
      let r, bar = false; if (v < 0.04) r = 0.4; else if (v < 0.4) { const t = ((v - 0.04) / 0.09) % 1; bar = t < 0.66; r = bar ? 1 : 0.4; } else if (v < 0.46) r = 0.5; else if (v < 0.86) r = 0.44 - (v - 0.46) * 0.16; else r = 0.38 + ((v - 0.86) / 0.14) ** 1.6 * 0.5;
      return { k, half: Math.max(1, Math.round(r * reach)), move: Math.round(ease * side * reach * 0.8), dim: ease * 0.42, bar };
    });
    return (x, y) => { if (x === mid) return line; const { k, half, move, dim, bar } = rows[y], u = Math.abs(x - mid - move); if (u > half) return null; const c = cs[k], t = u === half ? c.thread : bar ? ((u + y) % 4 === 0 ? c.mid : c.thread) : (u + y) % 6 < 2 ? c.thread : (u + y) % 6 === 3 ? c.mid : c.ground; return dim ? mix(t, INK, dim) : t; };
  };
}
// A problem nobody has solved: the outline of a piece, still black inside.
export const outline = (w, h) => (x, y) => { const m = Math.min(x, y, w - 1 - x, h - 1 - y); return m === 0 && (x + y) % 2 === 0 ? mix(BONE, INK, 0.2) : null; };
