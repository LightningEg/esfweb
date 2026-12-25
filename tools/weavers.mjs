// Turns data/weavers.json into the directory, one page per weaver and the picture LinkedIn shows for it.
// Run `node tools/weavers.mjs` after editing the data, or with --check to see whether the pages are current.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { TOOLS } from '../assets/js/weave.js';
import { block, spells } from '../assets/js/letters.js';
import { COLOURS, pair, swatches } from '../assets/js/colours.js';
import { CRAFTS, FIRST, badge } from '../assets/js/crafts.js';
const root = new URL('../', import.meta.url), SITE = 'https://egyptiansocialfabric.com/', ASK = 'https://discord.gg/fukkUs263W', NAMES = Object.values(CRAFTS).map((c) => c.name);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), check = process.argv.includes('--check'), stale = [];
const save = (path, body) => { const url = new URL(path, root), next = Buffer.from(body); if (existsSync(url) && readFileSync(url).equals(next)) return; if (check) return stale.push(path); mkdirSync(new URL('.', url), { recursive: true }); writeFileSync(url, next); console.log('wrote', path); };

const accounts = JSON.parse(readFileSync(new URL('data/accounts.json', root), 'utf8')), people = JSON.parse(readFileSync(new URL('data/weavers.json', root), 'utf8')), slugs = new Set();
// With --pull, bring in everyone the owner has opened. People added by hand stay as they are; anyone who left or was closed goes.
if (process.argv.includes('--pull')) {
  if (!accounts.open) { console.log('Accounts are not open yet (data/accounts.json).'); process.exit(0); }
  const r = await fetch(accounts.url + '/rest/v1/rpc/esf_wall', { method: 'POST', headers: { apikey: accounts.key, 'content-type': 'application/json' }, body: '{}' }); if (!r.ok) throw new Error('The accounts did not answer: ' + r.status); const got = await r.json(), hand = people.filter((p) => !p.account), own = new Set(hand.map((p) => p.slug)), next = [...hand, ...got.filter((p) => !own.has(p.slug)).map((p) => ({ ...p, account: true }))];
  if (JSON.stringify(next) !== JSON.stringify(people)) { for (const p of people) if (!next.some((n) => n.slug === p.slug)) rmSync(new URL(`weavers/${p.slug}/`, root), { recursive: true, force: true }); people.splice(0, people.length, ...next); writeFileSync(new URL('data/weavers.json', root), JSON.stringify(people, null, 2) + '\n'); }
}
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

/* ---------- the library on the homepage ---------- */
const REPOS = { lightning: 'Lightning', align: 'align' }; let home = readFileSync(new URL('index.html', root), 'utf8');
for (const tool of Object.keys(REPOS)) {
  const rows = people.flatMap((p) => p.made.filter((m) => m.tool === tool && m.problem).map((m) => ({ ...m, p }))), list = `<ul class="solved">\n${rows.map((m) => `<li><details><summary>${esc(m.problem)}</summary><p>${esc(m.how || m.what)}</p><p class="by">Solved by <a href="weavers/${m.p.slug}/">${esc(m.p.name)}</a>${m.p.linkedin ? `<a class="in" href="${esc(m.p.linkedin)}">LinkedIn</a>` : ''}${m.code ? `<a class="file" href="https://github.com/LightningEg/${REPOS[tool]}/blob/main/${esc(m.code)}">${esc(m.code.split('/').pop())}</a>` : ''}</p></details></li>`).join('\n')}\n</ul>`;
  home = home.replace(new RegExp(`(<!-- ${tool} -->)[^]*?(<!-- /${tool} -->)`), (_, x, y) => x + '\n' + list + '\n' + y);
}
save('index.html', home);

/* ---------- pages ---------- */
const tools = (p) => [...new Set(p.made.map((m) => m.tool))], link = (up, u) => (/^https:/.test(u) ? esc(u) : up + u), does = (p) => `<ul class="does">${p.crafts.map((c) => `<li>${badge(key(c))}${c}</li>`).join('')}</ul>`;
const page = (up, { title, desc, url, image, robots = '', body, script = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">${robots}
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Egyptian Social Fabric"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#B8331F">
<link rel="icon" href="${up}assets/img/favicon-512.png">
<link rel="stylesheet" href="${up}assets/css/painted.css">
<noscript><style>.one h1{position:static!important;width:auto!important;height:auto!important;clip-path:none!important}.first .still{display:block!important;width:200px;height:auto;margin:20px}.first{min-height:0!important}.names,.find,.crafts,.you .state{display:none!important}</style></noscript>
</head>
<body>
<header class="bar"><a href="${up}"><img src="${up}assets/img/esf-lockup-compact-white.svg" alt="Egyptian Social Fabric" width="249" height="26"></a><nav aria-label="Main"><a href="${up}#library">Library</a><a href="${up}weavers/">Weavers</a>${accounts.open ? `<a href="${up}me/">You</a>` : ''}</nav></header>
${body}
<footer>
<a class="esf" href="${up || './'}"><img src="${up}assets/img/esf-lockup-horizontal-white.svg" alt="Egyptian Social Fabric, النسيج الاجتماعي المصري" width="291" height="84"></a>
<nav aria-label="Footer"><ul class="icons">
<li><a href="${up}lightning/"><i><img src="${up}assets/img/lightning-mark.svg" alt="" width="26" height="26"></i>Lightning</a></li>
<li><a href="${up}align/"><i class="full"><img src="${up}assets/img/align-logo.svg" alt="" width="52" height="52"></i>Align</a></li>
<li><a href="mailto:hello@egyptiansocialfabric.com" title="hello@egyptiansocialfabric.com"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4h20v16H2z"/><path d="m2 6 10 8L22 6" class="l"/></svg></i>Email</a></li>
<li><a href="mailto:feedback@egyptiansocialfabric.com" title="feedback@egyptiansocialfabric.com"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h20v14H11l-6 5v-5H2z"/><path d="M12 6v5M12 13v2" class="l"/></svg></i>Feedback</a></li>
<li><a href="https://discord.gg/fukkUs263W"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg></i>Discord</a></li>
</ul></nav>
</footer>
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
<section class="all" aria-labelledby="ph"><h2 id="ph">Who made what</h2>
<ul class="list" id="list">
${people.map(row).join('\n')}
</ul>
<p class="none" id="none" role="status" hidden>No one here yet. The first could be you.</p>
<div class="join"><h2>Your name goes here.</h2><p>Show us one thing you’ve made, in code or not. Finish a piece people can use, and it’s signed in your name and your colour, with your LinkedIn next to it.</p><a class="btn" href="${accounts.open ? '../me/' : ASK}">Take a seat</a><p class="by">Questions about joining? <a href="mailto:weavers@egyptiansocialfabric.com">weavers@egyptiansocialfabric.com</a></p></div>
</section>
</main>` }));
for (const p of people) {
  const url = `${SITE}weavers/${p.slug}/`;
  const shot = (n) => (existsSync(new URL(`weavers/${p.slug}/${n}.jpg`, root)) ? n + '.jpg' : n + '.png'); // tools/pictures.cjs photographs the seal. Until it has, the name in cloth stands in
  if (shot('piece').endsWith('png')) save(`weavers/${p.slug}/piece.png`, picture(p, 1200, 630, 6)); if (shot('story').endsWith('png')) save(`weavers/${p.slug}/story.png`, picture(p, 1080, 1350, 9));
  save(`weavers/${p.slug}/index.html`, page('../../', { title: `${p.name}, weaver at Egyptian Social Fabric`, desc: p.background || `${p.crafts.join(' and ')}${p.made.length ? ` for ${tools(p).map((t) => TOOLS[t].name).join(' and ')}: ${p.made[0].what}` : ''}.`, url, image: url + shot('piece'), script: '<script type="module" src="../../assets/js/one.js"></script>\n', body: `<main class="one" data-slug="${p.slug}" data-name="${esc(p.name)}" data-cut="${esc(p.cut || '')}" data-colour="${p.colour}" data-crafts="${p.crafts.map(key).join(' ')}">
<section class="first" id="first"><img class="still" src="../../assets/img/esf-emblem-white.svg" alt="" width="966" height="1000"><div class="names"><canvas aria-hidden="true"></canvas></div><div class="panel"><h1>${esc(p.name)}</h1>${does(p)}${p.background ? `<p class="big">${esc(p.background)}</p>` : ''}
<div class="acts"><button type="button" class="btn" id="share" hidden>Share my piece</button><a class="btn" id="post" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}">Post on LinkedIn</a><a class="btn quiet" id="keep" href="${shot('story')}" download="${p.slug}-egyptian-social-fabric.${shot('story').slice(-3)}">Save the picture</a>${p.linkedin ? `<a class="btn quiet" href="${esc(p.linkedin)}">LinkedIn</a>` : ''}${p.github ? `<a class="btn quiet" href="https://github.com/${p.github}">GitHub</a>` : ''}</div></div></section>
<section class="sheet">${p.words ? '<div>' : ''}${p.words ? `<blockquote><p>${esc(p.words)}</p>${p.post ? `<a href="${esc(p.post)}">Read the post on LinkedIn</a>` : ''}</blockquote>` : ''}${p.words ? '</div>' : ''}
<div>${p.made.length ? `<h2>Signed by ${esc(p.name)}</h2><ul class="pieces">${p.made.map((m) => `<li><a href="${link('../../', m.url)}">${badge(key(m.craft))}<span><b>${esc(m.problem || m.what)}</b>${esc(m.what)}, in ${TOOLS[m.tool].name}</span></a></li>`).join('')}</ul>` : ''}<div class="acts" style="margin-top:26px"><a class="btn quiet" href="../">Meet the weavers</a></div></div></section>
</main>` }));
}
save('me/index.html', page('../', { title: 'Your page, Egyptian Social Fabric', desc: 'Sign in, and fill in your own place on the cloth.', url: SITE + 'me/', image: SITE + 'assets/img/share.jpg', robots: '\n<meta name="robots" content="noindex">', script: '<script type="module" src="../assets/js/me.js"></script>\n', body: `<main class="you">
<section class="first" id="first"><div class="names"><canvas aria-hidden="true"></canvas></div><div class="panel">
<div class="state" id="soon" hidden><h1>Accounts open soon</h1><p>You’ll sign in here and fill in your own place. Until then, tell us what you made and we’ll put your name up.</p><div class="acts"><a class="btn" href="https://discord.gg/fukkUs263W">Tell us on Discord</a><a class="btn quiet" href="../weavers/">See the weavers</a></div></div>
<div class="state" id="out" hidden><h1>Your place on the cloth</h1><p>Sign in with your Lightning account, or make one.</p><div class="acts"><button type="button" class="btn" data-provider="google">Continue with Google</button><button type="button" class="btn quiet" data-provider="github">Continue with GitHub</button></div>
<form id="email"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Password<input name="password" type="password" autocomplete="current-password" minlength="8" required></label><div class="acts"><button class="btn quiet" id="go">Sign in</button><button type="button" class="link" id="swap">I need an account</button></div></form></div>
<div class="state" id="new" hidden><h1>Build with us</h1><form id="ask"><label>The name you want on the cloth<input name="name" minlength="2" maxlength="40" autocomplete="name" required></label><label>What have you built? A link helps.<textarea name="note" rows="3" maxlength="400"></textarea></label><button class="btn">Send it</button></form><button type="button" class="link leave">Sign out</button></div>
<div class="state" id="wait" hidden><h1></h1><p></p><div class="acts"><a class="btn" href="https://discord.gg/fukkUs263W">Say hello on Discord</a><button type="button" class="link leave">Sign out</button></div></div>
<div class="state" id="boss" hidden><h1>Everyone’s waiting on you</h1><p>Open people below. Your own place is in data/weavers.json.</p><button type="button" class="link leave">Sign out</button></div>
<div class="state" id="edit" hidden><h1>This part is yours</h1><p id="pieces"></p><form id="mine"><label>Display name<input name="name" minlength="2" maxlength="40" required></label>
<div><p><b>Your colour</b></p>${swatches('Your colour', 'gold')}</div>
<div><p><b>What you do</b>, up to three.</p><div class="crafts" role="group" aria-label="What you do">${NAMES.map((c) => `<button type="button" data-craft="${c}" aria-pressed="false">${badge(key(c))}${c}</button>`).join('')}</div></div>
<label>Your LinkedIn, shown next to everything you solve<input name="linkedin" type="url" maxlength="200" placeholder="https://www.linkedin.com/in/your-name"></label><label>Your background, in one line<input name="background" maxlength="160" placeholder="Accountant for eight years, now learning Python"></label><label>Your GitHub user name<input name="github" maxlength="39" autocapitalize="off"></label><label>Your words about what you made<textarea name="words" rows="3" maxlength="400"></textarea></label>
<label class="check"><input type="checkbox" name="shown">Show me on the cloth, where anyone can see it</label><button class="btn">Save</button></form><button type="button" class="link leave">Sign out</button></div>
<p class="by">Questions about joining? <a href="mailto:weavers@egyptiansocialfabric.com">weavers@egyptiansocialfabric.com</a></p>
<p class="msg" id="msg" role="status" hidden></p><noscript><h1>Your place on the cloth</h1><p>This page needs JavaScript to sign you in.</p></noscript>
</div></section>
<section class="all" id="owner" hidden><h2>People asking to join</h2><form id="code"><label>Your authenticator code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" required></label><button class="btn">Unlock</button></form><ul class="asks" id="asks"></ul></section>
</main>` }));
const today = /<lastmod>(.*?)</.exec(readFileSync(new URL('sitemap.xml', root), 'utf8'))[1], pages = ['', 'lightning/', 'align/', 'align/ar/', 'weavers/', ...people.map((p) => `weavers/${p.slug}/`)];
save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join('')}</urlset>\n`);
if (stale.length) { console.error('Out of date, run node tools/weavers.mjs:\n  ' + stale.join('\n  ')); process.exit(1); }
console.log(`${people.length} ${people.length === 1 ? 'weaver' : 'weavers'}, ${people.reduce((n, p) => n + p.made.length, 0)} pieces`);
