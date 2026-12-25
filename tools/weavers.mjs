// Turns data/weavers.json into the directory, one page per weaver and the picture LinkedIn shows for it.
// Run `node tools/weavers.mjs` after editing the data, or with --check to see whether the pages are current.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { TOOLS } from '../assets/js/weave.js';
import { block, spells } from '../assets/js/letters.js';
import { COLOURS, pair, swatches } from '../assets/js/colours.js';
import { CRAFTS, FIRST, badge } from '../assets/js/crafts.js';
import { privacy, terms, UPDATED } from './legal.mjs';
const root = new URL('../', import.meta.url), SITE = 'https://egyptiansocialfabric.com/', ASK = 'https://discord.gg/fukkUs263W', NAMES = Object.values(CRAFTS).map((c) => c.name);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), check = process.argv.includes('--check'), stale = [];
const save = (path, body) => { const url = new URL(path, root), next = Buffer.from(body); if (existsSync(url) && readFileSync(url).equals(next)) return; if (check) return stale.push(path); mkdirSync(new URL('.', url), { recursive: true }); writeFileSync(url, next); console.log('wrote', path); };

const accounts = JSON.parse(readFileSync(new URL('data/accounts.json', root), 'utf8')), people = JSON.parse(readFileSync(new URL('data/weavers.json', root), 'utf8')), slugs = new Set();
for (const p of people) {
  const bad = (why) => { throw new Error(`${p.slug || p.name}: ${why}`); };
  if (!/^[a-z0-9-]{2,40}$/.test(p.slug) || slugs.has(p.slug)) bad('the slug must be unique, in small letters, digits and hyphens'); slugs.add(p.slug);
  if (!p.name) bad('needs a name'); if (!COLOURS[p.colour]) bad('colour must be one of ' + Object.keys(COLOURS).join(', ')); if (!p.crafts.length || p.crafts.some((c) => !NAMES.includes(c))) bad('crafts must come from ' + NAMES.join(', '));
  if (p.linkedin && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^/\s?#]+\/?$/.test(p.linkedin)) bad('linkedin must be a https://www.linkedin.com/in/ address'); if (p.post && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/\S+$/.test(p.post)) bad('post must be on linkedin.com');
  if (p.github && !/^[A-Za-z0-9-]+$/.test(p.github)) bad('github is the user name only'); for (const m of p.made) if (!TOOLS[m.tool] || !NAMES.includes(m.craft) || !/^(https:\/\/|lightning\/$|align\/$)/.test(m.url)) bad('every piece needs a known tool, a craft and a link'); for (const m of p.made) if (m.code && !/^[\w.-]+(\/[\w.-]+)*$/.test(m.code)) bad('code is a path inside the repository');
}

/* ---------- pictures ---------- */
const crcs = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(b.length + 8); let c = 0xffffffff; for (const v of b) c = crcs[(c ^ v) & 255] ^ (c >>> 8); out.writeUInt32BE(data.length); b.copy(out, 4); out.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length + 4); return out; };
const png = (w, h, palette, at) => { const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3; const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = at(x, y); return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('PLTE', Buffer.from(palette.map((c) => c.slice(1)).join(''), 'hex')), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const INK = '#0A0A0A', mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const key = (c) => c.toLowerCase(), dyes = (p) => { const c = pair(p.colour); return [INK, c.ground, mix(c.ground, c.thread, 0.17), c.thread, c.thread, c.ground]; }, named = (p) => ({ name: p.name, cut: p.cut, crafts: p.crafts.map(key) });
// The picture LinkedIn shows, and the one to save: the name lit in its colour, in cloth that is still black.
const picture = (p, W, H, cell) => {
  const cols = Math.ceil(W / cell), rows = Math.ceil(H / cell), rim = Math.round(rows * 0.15), code = new Uint8Array(cols * rows), put = (d, x0, y0, w, h, map) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x0 + x >= 0 && x0 + x < cols && y0 + y < rows) { const v = map(d[y * w + x]); if (v) code[(y0 + y) * cols + x0 + x] = v; } };
  const tall = rows - rim * 2, name = block({ name: spells(p.name) ? p.name : 'Weaver', cut: p.cut, crafts: p.crafts.map(key) }, cols - 3, tall); put(name, 2, rim, cols - 3, tall, (v) => [4, 4, 5, 6, 6, 7][v]);
  const lw = Math.min(cols - 8, 150), foot = block({ name: 'EgyptianSocialFabric', cut: 'Egyptian|Social|Fabric', crafts: [] }, lw, 14); put(foot, Math.floor((cols - lw) / 2), rows - Math.floor(rim / 2) - 8, lw, 14, (v) => (v === 3 ? 8 : 0));
  const c = pair(p.colour), base = ['#1A1918', '#1D1C1B', '#201F1D', '#2A2826', c.ground, mix(c.ground, c.thread, 0.16), c.thread, mix(c.ground, INK, 0.45), '#F2E9D8'], all = ['#060606', ...base.flatMap((h) => [h, mix(h, '#FFFFFF', 0.12), mix(h, '#000000', 0.18)])], edge = Math.max(1, Math.round(cell / 9)), dim = Math.sin;
  return png(W, H, all, (px, py) => { const x = Math.floor(px / cell), y = Math.floor(py / cell), u = px % cell, v = py % cell; if (u >= cell - edge || v >= cell - edge) return 0; const k = code[y * cols + x] || Math.floor((((dim(x * 12.9898 + y * 78.233) * 43758.5453) % 1) + 1) % 1 * 3.05), across = (x + y) % 2 ? u : v, m = (cell - edge) / 2; return 1 + k * 3 + (Math.abs(across + 0.5 - m) < m * 0.45 ? 1 : Math.abs(across + 0.5 - m) > m * 0.8 ? 2 : 0); });
};

/* ---------- what each tool answers, on its own page ---------- */
const REPOS = { lightning: 'Lightning', align: 'align' };
for (const tool of Object.keys(REPOS)) {
  const rows = people.flatMap((p) => p.made.filter((m) => m.tool === tool && m.problem).map((m) => ({ ...m, p }))), list = `<ul class="solved">\n${rows.map((m) => `<li><details><summary>${esc(m.problem)}</summary><p>${esc(m.how || m.what)}</p><p class="by">Solved by <a href="../weavers/${m.p.slug}/">${esc(m.p.name)}</a>${m.p.linkedin ? `<a class="in" href="${esc(m.p.linkedin)}">LinkedIn</a>` : ''}${m.code ? `<a class="file" href="https://github.com/LightningEg/${REPOS[tool]}/blob/main/${esc(m.code)}">${esc(m.code.split('/').pop())}</a>` : ''}</p></details></li>`).join('\n')}\n</ul>`;
  const file = `${tool}/index.html`; save(file, readFileSync(new URL(file, root), 'utf8').replace(new RegExp(`(<!-- ${tool} -->)[^]*?(<!-- /${tool} -->)`), (_, x, y) => x + '\n' + list + '\n' + y));
}
/* ---------- the bottom of every page: a picture and a link for each place to go ---------- */
const DISCORD = '<path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>';
const FOOT = (up) => [
  ['Made here', [['Lightning', `${up}lightning/`, 'cream', `<img src="${up}assets/img/lightning-mark.svg" alt="" width="24" height="24">`], ['Align', `${up}align/`, 'full', `<img src="${up}assets/img/align-logo.svg" alt="" width="44" height="44">`], ['Library', `${up}library/`, 'blue', '<path d="M3 4h5v16H3zM8 4h5v16H8z"/><path d="m14 5 4.6-1.2 4 15-4.6 1.2z"/>']]],
  ['Talk to us', [['Discord', ASK, 'teal', DISCORD], ['Email', 'mailto:hello@egyptiansocialfabric.com', 'red', '<path d="M2 4h20v16H2z"/><path d="m2 6 10 8L22 6" class="l"/>'], ['Feedback', 'mailto:feedback@egyptiansocialfabric.com', 'gold', '<path d="M2 3h20v14H11l-6 5v-5H2z"/><path d="M12 6v5M12 13v2" class="l"/>']]],
  ['Good to know', [['Weavers', `${up}weavers/`, 'gold', '<circle cx="12" cy="7.5" r="4.5"/><path d="M3.5 22c0-5 3.5-8 8.5-8s8.5 3 8.5 8z"/>'], ['Privacy', `${up}privacy/`, 'teal', '<path d="M4 10h16v12H4z"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3" class="o"/><path d="M12 14v4" class="l"/>'], ['Terms', `${up}terms/`, 'cream', '<path d="M4 2h16v20H4z"/><path d="M8 7h8M8 11h8M8 17c2-3 3 2 5-1l3 1" class="l"/>']]]
];
const foot = (up) => `<footer>
<a class="esf" href="${up || './'}"><img src="${up}assets/img/esf-lockup-horizontal-white.svg" alt="Egyptian Social Fabric, النسيج الاجتماعي المصري" width="291" height="84"></a>
<nav aria-label="Footer">${FOOT(up).map(([name, links]) => `
<div><h2>${name}</h2><ul>${links.map(([t, href, dye, art]) => `<li><a href="${href}"${href.startsWith('mailto:') ? ` title="${href.slice(7)}"` : ''}><i class="${dye}">${art[1] === 'i' ? art : `<svg viewBox="0 0 24 24" aria-hidden="true">${art}</svg>`}</i>${t}</a></li>`).join('')}</ul></div>`).join('')}
</nav>
</footer>`;

let home = readFileSync(new URL('index.html', root), 'utf8');
// While accounts are closed the homepage asks people to come and talk. Once they open, it asks them to make an account.
// Someone already signed in on this phone sees the person in their own colour, without the plus: Supabase keeps their session under this name.
const either = '<span class="new">Create account</span><span class="mine">Your page</span>', person = '<span class="new">Sign in or create an account</span><span class="mine">Your account</span>';
const enter = (up) => (accounts.open ? `<a class="enter" href="${up}me/" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="7.5" r="4.5"/><path d="M1.5 22c0-5 3.5-8 8.5-8s8.5 3 8.5 8z"/><path class="new" d="M17.5 8h6M20.5 5v6"/></svg><span class="unseen">${person}</span></a><script>try{if(localStorage.getItem('sb-${new URL(accounts.url).hostname.split('.')[0]}-auth-token')){const d=document.documentElement,c=(localStorage.getItem('esf-hue')||'').split(' ');d.classList.add('known');if(c[1]){d.style.setProperty('--mg',c[0]);d.style.setProperty('--mt',c[1])}}}catch{}</script><script type="module" src="${up}assets/js/door.js"></script>` : '');
const fillIn = (name, html) => { home = home.replace(new RegExp(`(<!-- ${name} -->)[^]*?(<!-- /${name} -->)`), (_, x, y) => x + html + y); };
fillIn('enter', enter(''));
fillIn('invite', accounts.open
  ? '\n<h2 id="j">Your name goes here.</h2>\n<p>Try on a name and a colour. Create an account and we’ll keep them for you.</p>\n'
  : '\n<h2 id="j">Your name goes here.</h2>\n<p>Finish one thing people can use, and it’s signed in your name and your colour.</p>\n');
fillIn('seat', accounts.open
  ? `<div class="acts"><a class="btn" href="me/" data-door>${either}</a><button type="button" class="btn quiet" popovertarget="how">How it works</button></div><p class="have new">Already have one? <a href="me/" data-door>Sign in</a></p>`
  : `<div class="acts"><a class="btn" href="${ASK}">Take a seat</a><button type="button" class="btn quiet" popovertarget="how">How it works</button></div>`);
const under = (html, up) => html.replace(/<footer>[^]*?<\/footer>/, () => foot(up));
save('index.html', under(home, ''));
// These are written by hand; only the account button in their top bar is filled in here.
const GUIDES = ['pick-something-small'];
for (const file of ['library/index.html', 'lightning/index.html', ...GUIDES.map((g) => `library/${g}/index.html`)]) { const up = '../'.repeat(file.split('/').length - 1); save(file, under(readFileSync(new URL(file, root), 'utf8').replace(/(<!-- enter -->)[^]*?(<!-- \/enter -->)/, (_, x, y) => x + enter(up) + y), up)); }

const tools = (p) => [...new Set(p.made.map((m) => m.tool))], link = (up, u) => (/^https:/.test(u) ? esc(u) : up + u), does = (p) => `<ul class="does">${p.crafts.map((c) => `<li>${badge(key(c))}${c}</li>`).join('')}</ul>`;
const SHARE = 'A painted scarab under a sun, beside the words: Solve it once, for everyone.';
const page = (up, { title, desc, url, image, alt = SHARE, robots = '', data = null, style = '', body, script = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="only light dark">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">${robots}
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Egyptian Social Fabric"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta property="og:image:alt" content="${esc(alt)}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#B8331F">
<link rel="icon" href="${up}assets/img/favicon-512.png">
<link rel="stylesheet" href="${up}assets/css/painted.css">${style}${data ? `\n<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : ''}
<noscript><style>.one h1{position:static!important;width:auto!important;height:auto!important;clip-path:none!important}.first .still{display:block!important;width:200px;height:auto;margin:20px}.first{min-height:0!important}.names,.find,.crafts,.you .state{display:none!important}</style></noscript>
</head>
<body>
<header class="bar"><a href="${up}"><img src="${up}assets/img/esf-lockup-compact-white.svg" alt="Egyptian Social Fabric" width="249" height="26"></a><nav aria-label="Main"><a href="${up}library/">Library</a><a href="${up}weavers/">Weavers</a>${enter(up)}</nav></header>
${body}
${foot(up)}
${script}</body>
</html>
`;
const row = (p) => `<li class="who" data-slug="${p.slug}" data-crafts="${p.crafts.map(key).join(' ')}" style="--p:${pair(p.colour).ground};--q:${pair(p.colour).thread}">
<div><h3><a href="${p.slug}/">${esc(p.name)}</a></h3>${does(p)}${p.background ? `<p>${esc(p.background)}</p>` : ''}</div>
${p.made.length ? `<p class="for">${p.made.length} ${p.made.length === 1 ? 'piece' : 'pieces'}, in ${tools(p).map((t) => TOOLS[t].name).join(' and ')}</p>` : ''}
${p.linkedin ? `<a class="btn" href="${esc(p.linkedin)}">LinkedIn</a>` : `<a class="btn quiet" href="${p.slug}/">See the work</a>`}
</li>`;
save('weavers/index.html', page('../', { title: 'The weavers, Egyptian Social Fabric', desc: 'Everyone who finished something people can use, each with a painted scarab holding their name. Find yourself, or find someone by what they do.', url: SITE + 'weavers/', image: SITE + 'assets/img/share.jpg', script: '<script type="module" src="../assets/js/weavers.js"></script>\n', body: `<main class="people">
<section class="first" id="first"><div class="names"><canvas aria-hidden="true"></canvas></div><div class="panel">
<h1>The weavers <span lang="ar" dir="rtl">النسّاجين</span></h1>
<div class="find"><label for="me">Find a weaver</label><input id="me" type="search" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Who designed Lightning?"></div>
<div class="crafts" role="group" aria-label="Show people by what they do">${NAMES.map((c, i) => `<button type="button" data-craft="${key(c)}" aria-pressed="false"${i < FIRST ? '' : ' hidden'}>${badge(key(c))}${c}</button>`).join('')}<button type="button" class="more" id="more" aria-expanded="false">More</button></div>
<div class="found" id="found" role="status" hidden><p></p><div class="acts"></div></div>
</div></section>
<div class="loom" aria-hidden="true"><i></i></div>
<section class="all" aria-labelledby="ph"><h2 id="ph">Who made what</h2>
<ul class="list" id="list">
${people.map(row).join('\n')}
</ul>
<p class="none" id="none" role="status" hidden>No one here yet. The first could be you.</p>
<div class="join"><h2>Your name goes here.</h2><p>Show us one thing you’ve made, in code or not. Finish a piece people can use, and it’s signed in your name and your colour, with your LinkedIn next to it.</p><a class="btn" href="${accounts.open ? '../me/' : ASK}"${accounts.open ? ' data-door' : ''}>${accounts.open ? either : 'Take a seat'}</a><p class="by">Questions about joining? <a href="mailto:weavers@egyptiansocialfabric.com">weavers@egyptiansocialfabric.com</a></p></div>
</section>
</main>` }));
for (const p of people) {
  const url = `${SITE}weavers/${p.slug}/`;
  const shot = (n) => (existsSync(new URL(`weavers/${p.slug}/${n}.jpg`, root)) ? n + '.jpg' : n + '.png'); // tools/pictures.cjs photographs the seal. Until it has, the name in cloth stands in
  if (shot('piece').endsWith('png')) save(`weavers/${p.slug}/piece.png`, picture(p, 1200, 630, 6)); if (shot('story').endsWith('png')) save(`weavers/${p.slug}/story.png`, picture(p, 1080, 1350, 9));
  save(`weavers/${p.slug}/index.html`, page('../../', { title: `${p.name}, weaver at Egyptian Social Fabric`, desc: p.background || `${p.crafts.join(' and ')}${p.made.length ? ` for ${tools(p).map((t) => TOOLS[t].name).join(' and ')}: ${p.made[0].what}` : ''}.`, url, image: url + shot('piece'), alt: `${p.name} on a painted scarab`, data: { '@context': 'https://schema.org', '@type': 'ProfilePage', url, mainEntity: { '@type': 'Person', name: p.name, url, image: url + shot('piece'), ...(p.background && { description: p.background }), sameAs: [p.linkedin, p.github && 'https://github.com/' + p.github].filter(Boolean) } }, script: '<script type="module" src="../../assets/js/one.js"></script>\n', body: `<main class="one" data-slug="${p.slug}" data-name="${esc(p.name)}" data-cut="${esc(p.cut || '')}" data-colour="${p.colour}" data-crafts="${p.crafts.map(key).join(' ')}">
<section class="first" id="first"><img class="still" src="../../assets/img/esf-emblem-white.svg" alt="" width="966" height="1000"><div class="names"><canvas aria-hidden="true"></canvas></div><div class="panel"><h1>${esc(p.name)}</h1>${does(p)}${p.background ? `<p class="big">${esc(p.background)}</p>` : ''}
<div class="acts"><button type="button" class="btn" id="share" hidden>Share my piece</button><a class="btn" id="post" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}">Post on LinkedIn</a><a class="btn quiet" id="keep" href="${shot('story')}" download="${p.slug}-egyptian-social-fabric.${shot('story').slice(-3)}">Save the picture</a>${p.linkedin ? `<a class="btn quiet" href="${esc(p.linkedin)}">LinkedIn</a>` : ''}${p.github ? `<a class="btn quiet" href="https://github.com/${p.github}">GitHub</a>` : ''}</div></div></section>
<section class="sheet">${p.words ? '<div>' : ''}${p.words ? `<blockquote><p>${esc(p.words)}</p>${p.post ? `<a href="${esc(p.post)}">Read the post on LinkedIn</a>` : ''}</blockquote>` : ''}${p.words ? '</div>' : ''}
<div>${p.made.length ? `<h2>Signed by ${esc(p.name)}</h2><ul class="pieces">${p.made.map((m) => `<li><a href="${link('../../', m.url)}">${badge(key(m.craft))}<span><b>${esc(m.problem || m.what)}</b>${esc(m.what)}, in ${TOOLS[m.tool].name}</span></a></li>`).join('')}</ul>` : ''}<div class="acts" style="margin-top:26px"><a class="btn quiet" href="../">Meet the weavers</a></div></div></section>
</main>` }));
}
for (const [slug, p] of Object.entries({ privacy, terms })) save(`${slug}/index.html`, page('../', { title: `${p.title}, Egyptian Social Fabric`, desc: p.desc, url: `${SITE}${slug}/`, image: SITE + 'assets/img/share.jpg', body: `<main class="legal">
<header><h1>${p.title} <span lang="ar" dir="rtl">${p.arabic}</span></h1><p>Last updated <time datetime="${UPDATED}">${UPDATED}</time>. The short version:</p></header>
<ul class="four">
${p.short.map(([a, b, c]) => `<li><b>${a}</b> <b lang="ar" dir="rtl">${b}</b><p>${c}</p></li>`).join('\n')}
</ul>
<div class="sheet">
${p.text.map(([h, all]) => `<section><h2>${h}</h2>${all.map((t) => `<p>${t}</p>`).join('')}</section>`).join('\n')}
</div>
</main>` }));
save('me/index.html', page('../', { title: 'Your page, Egyptian Social Fabric', desc: 'Sign in, and keep your name and your colour.', url: SITE + 'me/', image: SITE + 'assets/img/share.jpg', robots: '\n<meta name="robots" content="noindex">', style: '\n<link rel="stylesheet" href="../assets/css/me.css">', script: '<script type="module" src="../assets/js/me.js"></script>\n', body: `<main class="you">
<section class="first" id="first"><div class="names"><canvas aria-hidden="true"></canvas></div><div class="panel">
<div class="state" id="soon" hidden><h1>Accounts open soon</h1><p>You’ll keep your name and your colour here. Until then, come and say hello.</p><div class="acts"><a class="btn" href="${ASK}">Talk to us on Discord</a><a class="btn quiet" href="../weavers/">See the weavers</a></div></div>
<div class="state" id="out" hidden><h1>Take your seat.</h1><p>New here or coming back, you start the same way. Nothing about you is public.</p><div class="acts wide"><button type="button" class="btn" data-provider="google">Continue with Google</button><button type="button" class="btn quiet" data-provider="github">Continue with GitHub</button></div><p class="agree">By continuing, you agree to the <a href="../terms/">terms</a> and the <a href="../privacy/">privacy notice</a>.</p></div>
<div class="state" id="in" hidden><h1 class="unseen">Your page</h1><p class="role" id="role"></p><p id="public"></p>
<button type="button" class="switch weaver" id="listed" role="switch" aria-checked="false"><span><b>Show me on the site</b>Anyone can see your name, work and links.</span><i></i></button>
<form id="mine"><label>Name<input name="name" minlength="2" maxlength="40" autocomplete="name" required></label>
<div><p><b>Your colour</b></p>${swatches('Your colour', 'gold')}</div>
<div><p><b>What you do</b>, up to three</p><p class="hint weaver">People search by these.</p><div class="crafts" id="crafts" role="group" aria-label="What you do, up to three"></div></div>
<label class="weaver">LinkedIn<input name="linkedin" maxlength="300" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Paste your profile link"></label>
<details class="fold weaver"><summary><span><b>More about you</b>Your background, your words and GitHub</span><i aria-hidden="true"></i></summary><div><label>Your background, in one line<input name="background" maxlength="160" placeholder="Accountant, now learning Python"></label><label>Your words about what you made<textarea name="words" rows="3" maxlength="400"></textarea></label><label>Your GitHub user name<input name="github" maxlength="80" autocapitalize="off" autocomplete="off" spellcheck="false"></label></div></details>
<button class="btn">Save</button></form>
<p class="msg" id="said" role="status" hidden></p>
<p class="by">Questions? <a href="mailto:weavers@egyptiansocialfabric.com">weavers@egyptiansocialfabric.com</a></p>
<div class="acts ends"><button type="button" class="link leave">Sign out</button><button type="button" class="link" id="gone">Delete my account</button><button type="button" class="link" id="people" hidden>Who’s a weaver?</button></div>
<div id="sure" hidden><p>Delete your account? Your name, colour and links go for good.</p><div class="acts"><button type="button" class="btn" id="yes">Delete it</button><button type="button" class="btn quiet" id="no">Keep it</button></div></div></div>
<p class="msg" id="msg" role="status" hidden></p><noscript><h1>Take your seat.</h1><p>This page needs JavaScript to sign you in.</p></noscript>
</div></section>
<section class="panel" id="owner" hidden><h1>Who’s a weaver?</h1>
<form class="code" id="code" hidden><div id="first-time" hidden><p>Set this up once. Scan it with an authenticator app, or open it in the one on this phone.</p><img id="qr" alt="A code to scan with your authenticator app" width="200" height="200"><a class="btn quiet" id="app">Open my authenticator</a><p class="hint">Or type this key into it: <b id="secret"></b></p></div><label>Your authenticator code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="6 digits" required></label><button class="btn">Unlock</button></form>
<div id="list" hidden><input id="search" type="search" aria-label="Search a name or an email" placeholder="Search a name or an email" autocomplete="off" autocapitalize="off" spellcheck="false"><ul class="ppl" id="ppl"></ul><p id="few" role="status"></p></div>
<p class="msg" id="told" role="status" hidden></p>
<div class="acts ends"><button type="button" class="link leave">Sign out</button><button type="button" class="link" id="self">My own page</button></div></section>
</main>` }));
if (stale.length) { console.error('Out of date, run node tools/weavers.mjs:\n  ' + stale.join('\n  ')); process.exit(1); }
console.log(`${people.length} ${people.length === 1 ? 'weaver' : 'weavers'}, ${people.reduce((n, p) => n + p.made.length, 0)} pieces`);
await import('./search.mjs');
