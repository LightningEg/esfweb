// The directory: search by name, background or piece, and filter by what people do and what they worked on.
const $$ = (s) => [...document.querySelectorAll(s)], find = document.getElementById('find'), none = document.getElementById('none'), rows = $$('.who'), crafts = $$('[data-craft]'), tools = $$('[data-tool]');
const fold = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’‘]/g, "'"); let craft = '', tool = '';
function show() {
  const words = fold(find.value).split(/\s+/).filter(Boolean); let n = 0;
  for (const r of rows) { const on = (!craft || r.dataset.crafts.split(' ').includes(craft)) && (!tool || r.dataset.tools.split(' ').includes(tool)) && words.every((w) => fold(r.dataset.find).includes(w)); r.hidden = !on; n += on; }
  crafts.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.craft === craft))); tools.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === tool)));
  none.hidden = n > 0; none.textContent = n ? '' : words.length ? 'No weaver matches that yet.' : 'No one here yet. The first could be you.';
}
crafts.forEach((b) => b.addEventListener('click', () => { craft = craft === b.dataset.craft ? '' : b.dataset.craft; history.replaceState(null, '', craft ? '#' + craft : location.pathname); show(); }));
tools.forEach((b) => b.addEventListener('click', () => { tool = tool === b.dataset.tool ? '' : b.dataset.tool; show(); }));
find.addEventListener('input', show);
const fromHash = () => { const h = location.hash.slice(1); craft = crafts.some((b) => b.dataset.craft === h) ? h : ''; show(); }; addEventListener('hashchange', fromHash); fromHash();
