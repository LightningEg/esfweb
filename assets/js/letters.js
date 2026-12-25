// Names as walls. Letters are built the way square Kufic is: straight strokes of one thickness on a grid,
// stretched until the name fills its block to the edges. Blocks then tile the wall with nothing left over.
import { weave } from './weave.js';
import { icon } from './crafts.js';
// Odd columns and rows are the spaces that stretch; even ones are strokes and keep their thickness.
const FONT = Object.fromEntries(`A ###/#.#/###/#.#/#.#|B ##./#.#/##./#.#/##.|C ###/#../#../#../###|D ##./#.#/#.#/#.#/##.|E ###/#../##./#../###|F ###/#../##./#../#..|G ###/#../#.#/#.#/###|H #.#/#.#/###/#.#/#.#|I #/#/#/#/#|J ..#/..#/..#/#.#/###|K #.#/#.#/##./#.#/#.#|L #../#../#../#../###|M #####/#.#.#/#.#.#/#.#.#/#.#.#|N ###/#.#/#.#/#.#/#.#|O ###/#.#/#.#/#.#/###|P ###/#.#/###/#../#..|Q ###/#.#/#.#/###/..#|R ###/#.#/##./#.#/#.#|S ###/#../###/..#/###|T #####/..#../..#../..#../..#..|U #.#/#.#/#.#/#.#/###|V #.#/#.#/#.#/#.#/.#.|W #.#.#/#.#.#/#.#.#/#.#.#/#####|X #.#/#.#/.#./#.#/#.#|Y #.#/#.#/###/..#/###|Z ###/..#/.#./#../###|0 #####/#...#/#.#.#/#...#/#####|1 .##/..#/..#/..#/..#|2 ###/..#/###/#../###|3 ###/..#/.##/..#/###|4 #.#/#.#/###/..#/..#|5 ###/#../##./..#/##.|6 ###/#../###/#.#/###|7 ###/..#/..#/..#/..#|8 ###/#.#/###/#.#/###|9 ###/#.#/###/..#/###|- .../.../###/.../...|' #/#/././.|. ./././#/#|? ###/..#/.##/.../.#.`.split('|').map((g) => [g[0], g.slice(2).split('/')]));
const plain = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`]/g, "'").replace(/_/g, '-').toUpperCase();
export const spells = (s) => [...plain(s)].every((c) => c === ' ' || FONT[c]);
const hash = (s, k = 0) => { let h = 2166136261 ^ k; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

// The ways to break a name over lines, best first for each count. A space, a hyphen or a "|" in `cut` is a good place to break.
const kept = new Map();
function breaks(p) {
  const key = p.name + '/' + (p.cut || ''); if (kept.has(key)) return kept.get(key);
  const src = plain(p.cut || p.name), chars = [], good = new Set(), gaps = new Set(); for (const c of src) { if (c === '|' || c === ' ') { good.add(chars.length); if (c === ' ') gaps.add(chars.length); } else { if (c === '-') good.add(chars.length).add(chars.length + 1); chars.push(c); } }
  const n = chars.length, size = (a, b) => { let st = 0, sp = 0, k = 0; for (let i = a; i < b; i++) { const w = FONT[chars[i]][0].length; st += (w + 1) / 2; sp += (w - 1) / 2; k++; } return { st, sp, k }; }, ways = [];
  const cutAt = (at) => { const rows = []; let cost = 0; at.forEach((a, i) => { if (i && !good.has(a)) cost++; let b = i + 1 < at.length ? at[i + 1] : n, from = a; if (at.length > 1) { while (from < b - 1 && chars[from] === '-') from++; while (b - 1 > from && chars[b - 1] === '-') b--; } rows.push({ text: chars.slice(from, b).join(''), ...size(from, b) }); }); return { rows, cost, joined: [...gaps].filter((g) => g && g < n && !at.includes(g)).length, wide: Math.max(...rows.map((r) => r.st + r.sp)) }; };
  for (let L = 1; L <= Math.min(5, n); L++) { let best = null; const walk = (at) => { if (at.length === L) { const w = cutAt(at), v = w.wide + w.cost * 7; if (!best || v < best.v) best = { ...w, v }; return; } for (let i = at[at.length - 1] + 1; i < n; i++) walk([...at, i]); }; if (L < 4 || n < 26) walk([0]); if (best) ways.push(best); }
  kept.set(key, ways); return ways;
}
const badges = (p, h, w) => { const all = p.crafts || []; if (!all.length) return { n: 0, k: 0, w: 0 }; const n = Math.min(all.length, Math.max(1, Math.floor(h / 9))), k = Math.floor(Math.min(h / n, w * 0.24) / 9); return k ? { n, k, w: 9 * k } : { n: 0, k: 0, w: 0 }; };
function fit(p, w, h) {
  const aw = w - 3, ah = h - 3; if (aw < 6 || ah < 5) return null; if (!spells(p.name)) return { s: Math.min(ah / 6, aw / p.name.length / 3), q: Math.min(ah / 6, aw / p.name.length / 3) }; let best = null;
  for (const way of breaks(p)) { const L = way.rows.length;
    for (let s = Math.floor(ah / L / 4); s >= 1; s--) { const g = Math.max(1, Math.round(s * 0.45)), lh = Math.floor((ah - (L - 1) * g) / L), c = Math.max(1, Math.ceil(s * 0.5)); if (lh < 3 * s + 2 * c) continue; const b = badges(p, lh, aw), extra = b.w ? b.w + g : 0;
      if (way.rows.every((r, i) => r.st * s + r.sp * c + (r.k - 1) * g + (i === L - 1 ? extra : 0) <= aw)) { const loose = Math.max(...way.rows.map((r, i) => (aw - (i === L - 1 ? extra : 0) - r.st * s - (r.k - 1) * g) / Math.max(1, r.sp))) / s, q = s * 0.74 ** way.cost * 0.5 ** Math.min(2, way.joined) * (loose > 2.6 ? 2.6 / loose : 1) * (lh / s > 11 ? 11 / (lh / s) : 1); if (!best || q > best.q) best = { q, s, g, lh, b, way }; break; } }
  }
  return best;
}
// One block. 0 seam, 1 ground, 2 the weaver's own pattern, 3 letter, 4 badge, 5 its drawing.
export function block(p, w, h, raster) {
  const out = new Uint8Array(w * h), own = weave(p.name), f = fit(p, w, h), ox = Math.floor(w / 2), oy = Math.floor(h / 2);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) out[y * w + x] = own(x - ox, y - oy) ? 2 : 1; if (!f) return out;
  const fill = (x, y, a, b, v) => { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (i > 0 && j > 0 && i < w - 2 && j < h - 2) out[j * w + i] = v; };
  if (!f.way) { const on = raster && raster(p.name, w - 5, h - 5); if (on) for (let y = 0; y < h - 5; y++) for (let x = 0; x < w - 5; x++) if (on(x, y)) out[(y + 2) * w + x + 2] = 3; return out; }
  const L = f.way.rows.length, { s, g, b } = f, ah = h - 3, aw = w - 3, waist = [0.34, 0.5, 0.66][Math.floor(hash(p.name, 7) * 3)];
  f.way.rows.forEach((r, n) => {
    const y0 = 1 + Math.round(n * (ah + g) / L), lh = 1 + Math.round((n + 1) * (ah + g) / L) - g - y0, last = n === L - 1, room = aw - (last && b.w ? b.w + g : 0), slack = lh - 3 * s, least = Math.max(1, Math.ceil(s * 0.5)), up = Math.max(least, Math.min(slack - least, Math.round(slack * waist))), rows = [s, up, s, slack - up, s];
    const free = room - r.st * s - (r.k - 1) * g; let used = 0, k = 0, x = 1; const space = () => { k++; const upto = Math.round(free * k / r.sp), v = upto - used; used = upto; return v; };
    [...r.text].forEach((ch, i) => { const G = FONT[ch], cols = [...G[0]].map((_, c) => (c % 2 ? space() : s)); let yy = y0; G.forEach((line, ry) => { let xx = x; [...line].forEach((c, cx) => { if (c === '#') fill(xx, yy, cols[cx], rows[ry], 3); xx += cols[cx]; }); yy += rows[ry]; }); x += cols.reduce((a, v) => a + v, 0) + g; });
    if (last && b.w) { const bx = 1 + aw - b.w, tall = Math.floor(lh / b.n); p.crafts.slice(0, b.n).forEach((key, i) => { const by = y0 + i * tall, bh = i === b.n - 1 ? lh - i * tall : tall - (b.n > 1 ? 1 : 0), dy = Math.floor((bh - 7 * b.k) / 2); fill(bx, by, b.w, bh, 4); icon(key).forEach((row, v) => [...row].forEach((c, u) => { if (c === '#') fill(bx + b.k + u * b.k, by + dy + v * b.k, b.k, b.k, 5); })); }); }
  });
  return out;
}
// A place nobody has reached yet: star, diamond and square patterns, cut into the stone. Same codes, without letters.
export function carving(w, h, seed) {
  const out = new Uint8Array(w * h), pick = (k) => hash('stone', seed * 31 + k), kind = Math.floor(pick(1) * 4), N = [22, 26, 30][Math.floor(pick(2) * 3)], half = N / 2, ox = Math.floor(w / 2), oy = Math.floor(h / 2), own = weave('stone ' + Math.floor(pick(3) * 9e3));
  const fold = (v) => { const m = ((v % N) + N) % N; return Math.min(m, N - m); }, star = (a, b) => Math.min(Math.max(a, b), (a + b) / 1.4142);
  const at = (x, y) => { const a = fold(x), b = fold(y); if (kind === 3) return own(x >> 1, y >> 1); if (kind === 2) return Math.floor((a + b + 1) / 2) % 3 === 0 || (a < 2 && b < 2); const near = star(a, b), far = star(half - a, half - b), r = near <= far ? near : far; return kind === 1 ? Math.floor((Math.max(a, b) + 0.5) / 2) % 2 === 0 && a + b !== N / 2 : Math.floor((r + 0.8) / 2) % 2 === (near <= far ? 0 : 1); };
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) out[y * w + x] = x > 0 && y > 0 && x < w - 2 && y < h - 2 && at(x - ox, y - oy) ? 2 : 1; return out;
}
// Cut a wall into n blocks that fit edge to edge. Several cuts are tried and the one where names come out largest wins.
// The same wall always comes back for the same numbers.
const LONG = { name: 'elfekimuhammed', cut: 'elfeki|muhammed', crafts: ['code'] }, worth = new Map(), score = (r) => { const k = r.w + 'x' + r.h; if (!worth.has(k)) { const f = fit(LONG, r.w, r.h); worth.set(k, f ? Math.log(f.q) : -3); } return worth.get(k); };
function cutUp(rect, n) {
  let best = null;
  for (let t = 0; t < 40; t++) {
    let c = 0; const next = () => hash('wall', t * 97 + c++), out = [];
    const split = (r, k) => {
      if (k < 2) return out.push(r); const one = Math.min(k - 1, Math.max(1, Math.round(k * (0.36 + next() * 0.28)))), part = one / k * (0.86 + next() * 0.28), wide = r.w > r.h * (1.3 + next() * 1.1);
      for (const side of [wide, !wide]) { const len = side ? r.w : r.h, min = side ? 14 : 9, at = Math.round(len * part); if (at < min || len - at < min) continue; split(side ? { ...r, w: at } : { ...r, h: at }, one); return split(side ? { ...r, x: r.x + at, w: r.w - at } : { ...r, y: r.y + at, h: r.h - at }, k - one); } out.push(r);
    };
    split(rect, n); const v = out.reduce((a, r) => a + score(r), 0) / out.length - Math.abs(out.length - n) * 0.08; if (!best || v > best.v) best = { v, out };
  }
  return best.out;
}
// A block too small for its name helps nobody, so this uses as many blocks as still read well: `least` is how small a name may get.
export function layout(rect, n, least = 0) { if (rect.w < 6 || rect.h < 6) return []; for (let k = Math.max(1, n); ; k--) { const out = cutUp(rect, k); if (k === 1 || out.every((r) => score(r) >= least)) return out; } }
