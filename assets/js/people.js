// The people on the cloth, and who you are among them. Being "me" lives only in this browser, once you list yourself.
export const ME = { get: () => { try { return localStorage.getItem('esf-me') || ''; } catch { return ''; } }, set: (slug) => { try { if (slug) localStorage.setItem('esf-me', slug); else localStorage.removeItem('esf-me'); } catch { /* private window */ } } };
// The homepage used to keep a name and colour people tried on. Nothing reads them now, so they are cleared from the browsers that still have them.
try { localStorage.removeItem('esf-try'); } catch { /* private window */ }
// Your own name and colour once you're signed in, for the bar and the door. `hue` is the pair of colours the bar reads before anything loads.
export const MINE = { get: () => { try { return JSON.parse(localStorage.getItem('esf-mine') || 'null') || {}; } catch { return {}; } }, set: (v, hue) => { try { if (v) { localStorage.setItem('esf-mine', JSON.stringify(v)); if (hue) localStorage.setItem('esf-hue', hue); } else for (const k of ['esf-mine', 'esf-hue']) localStorage.removeItem(k); } catch { /* private window */ } } };
export const fold = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’‘]/g, "'").replace(/[\s_-]+/g, ' ').trim();
