// What search engines and shared links need. Writes sitemap.xml from the pages that exist, then checks every page.
// `node tools/weavers.mjs` runs this too. With --check nothing is written, and a page or sitemap that isn't right fails.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url), SITE = 'https://egyptiansocialfabric.com/', wrong = [];
const read = (path) => readFileSync(new URL(path, root), 'utf8'), text = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const SKIP = new Set(['assets', 'data', 'supabase', 'tools', 'node_modules']);
const find = (dir) => readdirSync(new URL(dir || './', root), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? (f.name[0] === '.' || SKIP.has(f.name) ? [] : find(`${dir}${f.name}/`)) : f.name === 'index.html' ? [dir] : []));
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], text(m[2])]));
const size = (path) => { const b = readFileSync(new URL(path, root)); if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)]; for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; return []; };

const pages = find('').sort().map((path) => {
  const html = read(path + 'index.html').replace(/<!--[^]*?-->/g, ''), tags = (name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map((m) => attrs(m[0]));
  const metas = tags('meta'), meta = (name) => metas.find((m) => m.name === name || m.property === name)?.content;
  return { path, url: SITE + path, html, tags, meta, title: text(/<title>([^<]*)/.exec(html)?.[1] || ''), hidden: /noindex/.test(meta('robots') || '') };
}), shown = pages.filter((p) => !p.hidden), seen = { title: new Map(), description: new Map() };

for (const p of shown) {
  const bad = (why) => wrong.push(`${p.path}index.html: ${why}`), links = p.tags('link'), description = p.meta('description');
  if (!p.title) bad('needs a <title>');
  if (!description || description.length < 40 || description.length > 200) bad('needs a description of 40 to 200 letters');
  for (const [what, value] of [['title', p.title], ['description', description]]) { if (value && seen[what].has(value)) bad(`has the same ${what} as ${seen[what].get(value)}index.html`); seen[what].set(value, p.path); }
  if (links.find((l) => l.rel === 'canonical')?.href !== p.url) bad(`canonical must be ${p.url}`);
  if (p.meta('og:url') !== p.url) bad(`og:url must be ${p.url}`);
  for (const name of ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:image:alt']) if (!p.meta(name)) bad('needs ' + name);
  if (p.meta('twitter:card') !== 'summary_large_image') bad('twitter:card must be summary_large_image');
  const image = p.meta('og:image') || '', file = image.slice(SITE.length);
  if (!image.startsWith(SITE) || !existsSync(new URL(file, root))) bad('og:image must be a full address on this site, to a picture that exists');
  else if (String(size(file)) !== '1200,630') bad('og:image must be 1200 by 630');
  if (!/<html[^>]*\slang="/.test(p.html)) bad('<html> needs a lang');
  if (p.tags('h1').length !== 1) bad(`needs one <h1>, has ${p.tags('h1').length}`);
  if (p.tags('img').some((i) => !('alt' in i))) bad('an <img> has no alt');
  const others = links.filter((l) => l.hreflang);
  if (others.length && !others.some((l) => l.href === p.url)) bad('its hreflang links must include itself');
  for (const l of others) { const q = shown.find((o) => o.url === l.href); if (!q) bad(`hreflang goes to a page that isn't here: ${l.href}`); else if (!q.tags('link').some((o) => o.hreflang && o.href === p.url)) bad(`${q.path}index.html doesn't link back with hreflang`); }
  const kinds = [...p.html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].flatMap((m) => { try { const d = JSON.parse(m[1]); return (d['@graph'] || [d]).map((x) => x['@type']); } catch { bad('its structured data is not valid JSON'); return []; } });
  if (/^library\/./.test(p.path) && !kinds.includes('Article')) bad('a guide needs Article structured data');
  for (const { href } of p.tags('a')) { if (!href || /^(#|[a-z]+:)/.test(href)) continue; const u = new URL(href, 'file:///' + p.path).pathname.slice(1); if (!existsSync(new URL(u === '' ? 'index.html' : u.endsWith('/') ? u + 'index.html' : u, root))) bad(`links to ${href}, which isn't here`); }
}
if (!read('robots.txt').includes(`Sitemap: ${SITE}sitemap.xml`)) wrong.push('robots.txt must name the sitemap');

const map = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${shown.map((p) => `<url><loc>${p.url}</loc></url>`).join('\n')}\n</urlset>\n`;
if (read('sitemap.xml') !== map) { if (process.argv.includes('--check')) wrong.push('sitemap.xml is out of date, run node tools/search.mjs'); else { writeFileSync(new URL('sitemap.xml', root), map); console.log('wrote sitemap.xml'); } }
if (wrong.length) { console.error('Not ready for search:\n  ' + wrong.join('\n  ')); process.exit(1); }
console.log(`${shown.length} pages for search, ${pages.length - shown.length} kept out`);
