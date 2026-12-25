// A name becomes a cloth the way a loom makes one: threads pass through eight shafts, a tie-up says
// which shafts lift for each row, and the pattern is whatever that adds up to. Shared by the site and tools/.
export const TOOLS = {
  lightning: { name: 'Lightning', ground: '#0C6038', thread: '#7FDCAD' },
  align: { name: 'Align', ground: '#7A302B', thread: '#FFBFB2' },
  fabric: { name: 'This site', ground: '#2A2620', thread: '#F2E9D8' }
};
export const REPEAT = 12;
export function weave(name) {
  let h = 2166136261; for (const c of name.trim().toLowerCase()) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  const next = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  // Point threading: each pass climbs the shafts and sometimes turns back, then mirrors about its middle.
  const pass = () => { const s = [Math.floor(next() * 8)]; let d = next() < 0.5 ? 1 : 7; for (let i = 1; i < 7; i++) { if (i > 1 && next() < 0.24) d = 8 - d; s.push((s[i - 1] + d) % 8); } return s; };
  const steps = [1, 3, 5, 7], mixed = (rows) => rows.filter((r) => r.includes(0) && r.includes(1)).length > 5 && new Set(rows.map(String)).size > 3; let warp, weft, lift;
  do { // Rethread until both ways of the cloth have a pattern in them, not plain stripes.
    warp = pass(); weft = pass(); const step = steps[Math.floor(next() * 4)], up = Array.from({ length: 8 }, () => (next() < 0.5 ? 1 : 0)); lift = up.map((_, r) => up.map((_, s) => up[(s + r * step) % 8]));
  } while (!mixed(weft.map((r) => warp.map((c) => lift[r][c]))) || !mixed(warp.map((c) => weft.map((r) => lift[r][c]))));
  const at = (s, i) => { const k = ((i % REPEAT) + REPEAT) % REPEAT; return s[Math.min(k, REPEAT - k)]; };
  return (x, y) => lift[at(weft, y)][at(warp, x)];
}
