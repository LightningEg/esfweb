// The people on the cloth, and who you are among them. Being "me" lives only in this browser until the site has accounts.
export const ME = { get: () => { try { return localStorage.getItem('esf-me') || ''; } catch { return ''; } }, set: (slug) => { try { if (slug) localStorage.setItem('esf-me', slug); else localStorage.removeItem('esf-me'); } catch { /* private window */ } } };
// The name and colour someone tried on the cloth, so their account page can start from them.
export const TRY = { get: () => { try { return JSON.parse(localStorage.getItem('esf-try') || 'null') || {}; } catch { return {}; } }, set: (v) => { try { localStorage.setItem('esf-try', JSON.stringify(v)); } catch { /* private window */ } } };
// How the cloth needs each person: the ones who solved most first.
export const woven = (people) => [...people].sort((a, b) => b.made.length - a.made.length).map((p) => ({ name: p.name, cut: p.cut, slug: p.slug, colour: p.colour, crafts: p.crafts.map((c) => c.toLowerCase()) }));
export const fold = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’‘]/g, "'").replace(/[\s_-]+/g, ' ').trim();
