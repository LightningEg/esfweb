// Puts the name of whoever solved each answer on a tool's page. The names come from their accounts, so only people who chose to be shown appear.
import { live, page } from './live.js';
try {
  const people = await live();
  for (const li of document.querySelectorAll('.solved li[data-what]')) { const p = people.find((x) => x.made.some((m) => m.tool === li.dataset.tool && m.what === li.dataset.what)); if (p) li.querySelector('.by').prepend('Solved by ', Object.assign(document.createElement('a'), { href: page(p), textContent: p.name })); }
} catch (e) { console.warn('The names could not be loaded.', e); }
