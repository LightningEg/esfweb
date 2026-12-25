// The people on the wall, and who you are among them. Being "me" lives only in this browser until the site has accounts.
export const ME = { get: () => { try { return localStorage.getItem('esf-me') || ''; } catch { return ''; } }, set: (slug) => { try { if (slug) localStorage.setItem('esf-me', slug); else localStorage.removeItem('esf-me'); } catch { /* private window */ } } };
// The name and colour someone tried on the wall, so their account page can start from them.
export const TRY = { get: () => { try { return JSON.parse(localStorage.getItem('esf-try') || 'null') || {}; } catch { return {}; } }, set: (v) => { try { localStorage.setItem('esf-try', JSON.stringify(v)); } catch { /* private window */ } } };
// One block for each person, the ones who solved most first. The label under it goes through what they solved.
export const blocksOf = (people) => people.map((p) => ({ name: p.name, by: p.name, cut: p.cut, slug: p.slug, colour: p.colour, crafts: p.crafts.map((c) => c.toLowerCase()), says: p.made.map((m) => m.problem || m.what) })).sort((a, b) => b.says.length - a.says.length);
// The label that says which problem a person solved. `floor` is where the words below begin.
export const labeller = (tag, base, floor) => (item, at) => {
  const a = (text, href) => Object.assign(document.createElement('a'), { textContent: text, href }), b = (text) => Object.assign(document.createElement('b'), { textContent: text });
  tag.replaceChildren(item.empty ? 'Nobody has been here yet.' : item.text, item.empty ? a('Be the first', 'https://lightningeg.com/forgeeks') : item.mine ? b('Yours. Who’s got this one?') : item.open ? a('Open. Take this one', item.url) : a(item.slug === ME.get() ? 'Solved by you' : 'Solved by ' + item.by, `${base}${item.slug}/`));
  const w = tag.offsetWidth, h = tag.offsetHeight, low = floor(), fit = (v, a, b) => Math.max(a, Math.min(b, v)), x = fit(at.x - w / 2, 12, innerWidth - w - 12), y = fit(at.y + at.tall + 8, 64, low - h - 8); tag.style.transform = `translate(${x}px,${y}px)`; tag.classList.add('v');
};
export const fold = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’‘]/g, "'").replace(/[\s_-]+/g, ' ').trim();
