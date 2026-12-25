// Turns data/weavers.json into the directory, one page per weaver and the picture LinkedIn shows for it.
// Run `node tools/weavers.mjs` after editing the data, or with --check to see whether the pages are current.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { weave, TOOLS, REPEAT } from '../assets/js/weave.js';
const root = new URL('../', import.meta.url), SITE = 'https://egyptiansocialfabric.com/', FORM = 'https://github.com/LightningEg/esfweb/issues/new?template=weaver.yml', CRAFTS = ['Code', 'Design', 'Arabic', 'Testing', 'Money', 'Writing'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), check = process.argv.includes('--check'), stale = [];
const save = (path, body) => { const url = new URL(path, root), next = Buffer.from(body); if (existsSync(url) && readFileSync(url).equals(next)) return; if (check) return stale.push(path); mkdirSync(new URL('.', url), { recursive: true }); writeFileSync(url, next); console.log('wrote', path); };

const people = JSON.parse(readFileSync(new URL('data/weavers.json', root), 'utf8')), slugs = new Set();
for (const p of people) {
  const bad = (why) => { throw new Error(`${p.slug || p.name}: ${why}`); };
  if (!/^[a-z0-9-]{2,40}$/.test(p.slug) || slugs.has(p.slug)) bad('the slug must be unique, in small letters, digits and hyphens'); slugs.add(p.slug);
  if (!p.name) bad('needs a name'); if (!p.crafts.length || p.crafts.some((c) => !CRAFTS.includes(c))) bad('crafts must come from ' + CRAFTS.join(', '));
  if (p.linkedin && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^/\s?#]+\/?$/.test(p.linkedin)) bad('linkedin must be a https://www.linkedin.com/in/ address'); if (p.post && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/\S+$/.test(p.post)) bad('post must be on linkedin.com');
  if (p.github && !/^[A-Za-z0-9-]+$/.test(p.github)) bad('github is the user name only'); for (const m of p.made) if (!TOOLS[m.tool] || !/^https:\/\//.test(m.url)) bad('every piece needs a known tool and an https link');
}

/* ---------- pictures ---------- */
const crcs = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(b.length + 8); let c = 0xffffffff; for (const v of b) c = crcs[(c ^ v) & 255] ^ (c >>> 8); out.writeUInt32BE(data.length); b.copy(out, 4); out.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length + 4); return out; };
const png = (w, h, palette, at) => { const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3; const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = at(x, y); return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('PLTE', Buffer.from(palette.map((c) => c.slice(1)).join(''), 'hex')), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const swatch = (name, tool) => { const f = weave(name); return 'data:image/png;base64,' + png(REPEAT, REPEAT, [TOOLS[tool].ground, TOOLS[tool].thread], (x, y) => f(x, y)).toString('base64'); };
// Letters five threads wide and seven tall, so a name can be woven in.
const FONT = Object.fromEntries('  0000000000|\' 0005030000|, 0050300000|- 0808080808|. 0060600000|0 3E5149453E|1 00427F4000|2 4261514946|3 2141454B31|4 1814127F10|5 2745454539|6 3C4A494930|7 0171090503|8 3649494936|9 064949291E|A 7E1111117E|B 7F49494936|C 3E41414122|D 7F4141221C|E 7F49494941|F 7F09090901|G 3E4149497A|H 7F0808087F|I 00417F4100|J 2040413F01|K 7F08142241|L 7F40404040|M 7F020C027F|N 7F0408107F|O 3E4141413E|P 7F09090906|Q 3E4151215E|R 7F09192946|S 4649494931|T 01017F0101|U 3F4040403F|V 1F2040201F|W 3F4038403F|X 6314081463|Y 0708700807|Z 6151494543'.split('|').map((g) => [g[0], g.slice(2).match(/../g).map((h) => parseInt(h, 16))]));
const plain = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toUpperCase(), woven = (s) => [...plain(s)].every((c) => FONT[c]);
const picture = (p) => {
  const cell = 6, W = 200, H = 105, tool = TOOLS[p.made[0].tool], f = weave(p.name), grid = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => f(x - 4, y + 2)));
  const lines = [...(woven(p.name) ? [[plain(p.name), Math.max(1, Math.min(4, Math.floor(168 / (p.name.length * 6))))]] : []), ['EGYPTIAN SOCIAL FABRIC', 1]], tall = lines.reduce((n, [, k]) => n + 7 * k + 7, 7), wide = Math.max(...lines.map(([s, k]) => s.length * 6 * k)) + 18, x0 = Math.floor((W - wide) / 2), y0 = Math.floor((H - tall) / 2);
  for (let y = y0; y < y0 + tall; y++) for (let x = x0; x < x0 + wide; x++) grid[y][x] = 2; let y = y0 + 7;
  for (const [s, k] of lines) { const left = Math.floor((W - (s.length * 6 - 1) * k) / 2); [...s].forEach((c, n) => { for (let u = 0; u < 5 * k; u++) for (let v = 0; v < 7 * k; v++) if ((FONT[c][Math.floor(u / k)] >> Math.floor(v / k)) & 1) grid[y + v][left + n * 6 * k + u] = 3; }); y += 7 * k + 7; }
  const base = [tool.ground, tool.thread, '#14120F', '#F2E9D8'], tint = (h, t) => '#' + [1, 3, 5].map((i) => Math.round(Math.max(0, Math.min(255, parseInt(h.slice(i, i + 2), 16) * t + (t > 1 ? 14 : 0)))).toString(16).padStart(2, '0')).join('');
  return png(1200, 630, ['#050505', ...base.flatMap((c) => [c, tint(c, 1.14), tint(c, 0.72)])], (px, py) => { const u = px % cell, v = py % cell; if (u === cell - 1 || v === cell - 1) return 0; return 1 + grid[Math.floor(py / cell)][Math.floor(px / cell)] * 3 + (v === 0 || u === 0 ? 1 : v === cell - 2 || u === cell - 2 ? 2 : 0); });
};

/* ---------- pages ---------- */
const tools = (p) => [...new Set(p.made.map((m) => m.tool))], ribbon = (p) => `<span class="rib" aria-hidden="true">${tools(p).map((t) => `<i style="background-image:url(${swatch(p.name, t)})"></i>`).join('')}</span>`, claimed = (p) => p.linkedin || p.words, claim = (p) => FORM + '&amp;name=' + encodeURIComponent(p.name);
const page = (up, { title, desc, url, image, robots = '', body, script = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">${robots}
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Egyptian Social Fabric"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0A0A0A">
<link rel="icon" href="${up}assets/img/favicon-512.png">
<link rel="stylesheet" href="${up}assets/css/home.css">
</head>
<body>
<header class="bar"><a href="${up}"><img src="${up}assets/img/esf-lockup-compact-white.svg" alt="Egyptian Social Fabric" width="249" height="26"></a><nav aria-label="Main"><a href="${up}#library">Library</a><a href="${up}weavers/">Weavers</a></nav></header>
${body}
<footer><img src="${up}assets/img/esf-lockup-horizontal-white.svg" alt="Egyptian Social Fabric, النسيج الاجتماعي المصري" width="291" height="84"><nav aria-label="Footer"><a href="${up}lightning/">Lightning</a><a href="https://lightningeg.com/align">Align</a><a href="${up}weavers/">Weavers</a><a href="https://discord.gg/fukkUs263W">Discord</a></nav></footer>
${script}</body>
</html>
`;
const row = (p) => `<li class="who" data-crafts="${p.crafts.join(' ').toLowerCase()}" data-tools="${tools(p).join(' ')}" data-find="${esc([p.name, p.github, p.background, p.words, ...p.crafts, ...p.made.flatMap((m) => [m.what, m.problem, TOOLS[m.tool].name])].join(' ').toLowerCase())}">
${ribbon(p)}
<div><h2><a href="${p.slug}/">${esc(p.name)}</a></h2><p class="does">${p.crafts.join(', ')}${p.openToWork ? '<b>Open to work</b>' : ''}</p>${p.background ? `<p>${esc(p.background)}</p>` : ''}</div>
<ul>${p.made.slice(0, 3).map((m) => `<li><a href="${esc(m.url)}">${esc(m.what)}</a> in ${TOOLS[m.tool].name}</li>`).join('')}${p.made.length > 3 ? `<li><a href="${p.slug}/">${p.made.length - 3} more</a></li>` : ''}</ul>
${p.linkedin ? `<a class="btn" href="${esc(p.linkedin)}">LinkedIn</a>` : `<a class="btn quiet" href="https://github.com/${p.github}">GitHub</a>`}
</li>`;
const count = (c) => people.filter((p) => p.crafts.includes(c)).length;
save('weavers/index.html', page('../', { title: 'The weavers, Egyptian Social Fabric', desc: 'The people who make the tools. Find them by what they do, what they worked on and where they come from.', url: SITE + 'weavers/', image: SITE + 'assets/img/share.jpg', script: '<script type="module" src="../assets/js/weavers.js"></script>\n', body: `<main class="people">
<div class="lead"><h1>The weavers</h1><p lang="ar" dir="rtl">النسّاجين</p></div>
<div class="find"><input id="find" type="search" autocomplete="off" aria-label="Search the weavers" placeholder="Name, background or what they made">
<div><p>What they do</p><div class="chips" role="group" aria-label="What they do"><button type="button" data-craft="" aria-pressed="true">Everyone</button>${CRAFTS.map((c) => `<button type="button" data-craft="${c.toLowerCase()}" aria-pressed="false">${c} <span>${count(c)}</span></button>`).join('')}</div></div>
<div><p>What they worked on</p><div class="chips" role="group" aria-label="What they worked on">${Object.entries(TOOLS).filter(([k]) => people.some((p) => tools(p).includes(k))).map(([k, t]) => `<button type="button" data-tool="${k}" aria-pressed="false">${t.name}</button>`).join('')}</div></div></div>
<ul class="list" id="list">
${people.map(row).join('\n')}
</ul>
<p class="none" id="none" role="status" hidden></p>
<div class="join"><h2>Your row is next.</h2><p>Solve one piece, in code or not, and we add you here with your background, your words and your LinkedIn.</p><div class="acts"><a class="btn" href="https://lightningeg.com/forgeeks">Pick your first piece</a><a class="btn quiet" href="${FORM}">I’ve made one, add me</a></div></div>
</main>` }));
for (const p of people) {
  const url = `${SITE}weavers/${p.slug}/`, main = TOOLS[p.made[0].tool].name;
  save(`weavers/${p.slug}/cloth.png`, picture(p));
  save(`weavers/${p.slug}/index.html`, page('../../', { title: `${p.name}, weaver at Egyptian Social Fabric`, desc: p.background || `${p.crafts.join(' and ')} for ${tools(p).map((t) => TOOLS[t].name).join(' and ')}: ${p.made[0].what}.`, url, image: url + 'cloth.png', robots: claimed(p) ? '' : '\n<meta name="robots" content="noindex">', body: `<main class="one">
${ribbon(p)}
<div class="card"><div><h1>${esc(p.name)}</h1><p class="does">Weaver. ${p.crafts.join(', ')}.${p.openToWork ? '<b>Open to work</b>' : ''}</p>${p.background ? `<p>${esc(p.background)}</p>` : ''}
<div class="acts">${p.linkedin ? `<a class="btn" href="${esc(p.linkedin)}">LinkedIn</a>` : ''}${p.github ? `<a class="btn quiet" href="https://github.com/${p.github}">GitHub</a>` : ''}<a class="btn quiet" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}">Post this on LinkedIn</a></div>
${claimed(p) ? '' : `<p class="claim">Is this you? <a href="${claim(p)}">Add your LinkedIn, your background and your words.</a></p>`}</div>
<div>${p.words ? `<blockquote><p>${esc(p.words)}</p>${p.post ? `<a href="${esc(p.post)}">Read the post on LinkedIn</a>` : ''}</blockquote>` : ''}<h2>${p.made.length === 1 ? 'The piece' : 'The pieces'}</h2><ul class="made">${p.made.map((m) => `<li class="${m.tool}"><a href="${esc(m.url)}">${esc(m.problem || m.what)}</a><span>${esc(m.what)}, in ${TOOLS[m.tool].name}</span></li>`).join('')}</ul></div></div>
</main>` }));
}
const home = readFileSync(new URL('index.html', root), 'utf8'), chips = CRAFTS.map((c) => `<a href="weavers/#${c.toLowerCase()}">${c} <span>${count(c)}</span></a>`).join('');
save('index.html', home.replace(/<!--crafts-->[\s\S]*?<!--\/crafts-->/, `<!--crafts-->${chips}<!--/crafts-->`));
const today = /<lastmod>(.*?)</.exec(readFileSync(new URL('sitemap.xml', root), 'utf8'))[1], pages = ['', 'lightning/', 'weavers/', ...people.filter(claimed).map((p) => `weavers/${p.slug}/`)];
save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join('')}</urlset>\n`);
if (stale.length) { console.error('Out of date, run node tools/weavers.mjs:\n  ' + stale.join('\n  ')); process.exit(1); }
console.log(`${people.length} weavers, ${people.reduce((n, p) => n + p.made.length, 0)} pieces, ${people.filter(claimed).length} with their own words or LinkedIn`);
