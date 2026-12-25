// Who you are on this device, once you find yourself on the wall or sign in. It never leaves the browser.
export const ME = { get() { try { return localStorage.getItem('esf-me') || ''; } catch { return ''; } }, set(slug) { try { if (slug) localStorage.setItem('esf-me', slug); else localStorage.removeItem('esf-me'); } catch { /* private browsing: fine, it just won't be remembered */ } } };
// One block for each problem solved. The first person's first three fill in quietly, then everyone gets a turn.
export function piecesOf(people) {
  const made = people.map((p) => p.made.filter((m) => m.problem).map((m) => ({ text: m.problem, what: m.what, tool: m.tool, craft: (m.craft || p.crafts[0]).toLowerCase(), by: p.name, cut: p.cut, slug: p.slug })));
  const out = made[0] ? made[0].splice(0, 3) : []; while (made.some((l) => l.length)) for (const l of made) if (l.length) out.push(l.shift()); return out;
}
// The label that says which problem a block solved, and who solved it. `floor` is where the words below begin.
export const labeller = (tag, base, floor) => (item, at) => {
  const a = (text, href) => Object.assign(document.createElement('a'), { textContent: text, href }), b = (text) => Object.assign(document.createElement('b'), { textContent: text });
  tag.replaceChildren(item.empty ? 'This one is still empty.' : item.yours ? 'This block is empty.' : item.text, item.empty || item.yours ? a('Take it', 'https://lightningeg.com/forgeeks') : item.mine ? b('Yours. Who’s got this one?') : item.open ? a('Open. Take this one', item.url) : a(item.slug === ME.get() ? 'Solved by you' : 'Solved by ' + item.by, `${base}${item.slug}/`));
  const w = tag.offsetWidth, h = tag.offsetHeight, low = floor(), fit = (v, a, b) => Math.max(a, Math.min(b, v)), x = fit(at.x - w / 2, 12, innerWidth - w - 12), y = innerWidth < 800 && base === 'weavers/' ? low - h - 6 : fit(at.y + at.tall + 8, 64, low - h - 8); tag.style.transform = `translate(${x}px,${y}px)`; tag.classList.add('v');
};
export const fold = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’‘]/g, "'").replace(/[\s_-]+/g, ' ').trim();
