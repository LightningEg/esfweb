// Writes the pages that share a frame: the weavers, the account page, privacy and terms, and what each tool answers, from data/solved.json.
// Run `node tools/weavers.mjs` after editing the data, or with --check to see whether the pages are current.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { PAIRS, START, pair, swatches } from '../assets/js/colours.js';
import { CRAFTS, FIRST } from '../assets/js/crafts.js';
import { privacy, terms, UPDATED } from './legal.mjs';
const root = new URL('../', import.meta.url), SITE = 'https://egyptiansocialfabric.com/', ASK = 'https://discord.gg/fukkUs263W', NAMES = Object.values(CRAFTS).map((c) => c.name);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), check = process.argv.includes('--check'), stale = [];
const save = (path, body) => { const url = new URL(path, root), next = Buffer.from(body); if (existsSync(url) && readFileSync(url).equals(next)) return; if (check) return stale.push(path); mkdirSync(new URL('.', url), { recursive: true }); writeFileSync(url, next); console.log('wrote', path); };

const accounts = JSON.parse(readFileSync(new URL('data/accounts.json', root), 'utf8')), solved = JSON.parse(readFileSync(new URL('data/solved.json', root), 'utf8')), REPOS = { lightning: 'Lightning', align: 'align' }, key = (c) => c.toLowerCase();
for (const m of solved) if (!REPOS[m.tool] || !m.what || !m.problem || !m.how || !/^[\w.-]+(\/[\w.-]+)*$/.test(m.code)) throw new Error(`${m.what}: every answer needs a tool, what it is, the problem, how, and the file inside the repository`);

/* ---------- what each tool answers, on its own page ---------- */
// Who solved it is never written here: credit.js reads it from their account, so someone who opts out is gone at once.
for (const tool of Object.keys(REPOS)) {
  const list = `<ul class="solved">\n${solved.filter((m) => m.tool === tool).map((m) => `<li data-tool="${tool}" data-what="${esc(m.what)}"><details><summary>${esc(m.problem)}</summary><p>${esc(m.how)}</p><p class="by"><a class="file" href="https://github.com/LightningEg/${REPOS[tool]}/blob/main/${esc(m.code)}">${esc(m.code.split('/').pop())}</a></p></details></li>`).join('\n')}\n</ul>\n<script type="module" src="../assets/js/credit.js"></script>`;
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
  ? '\n<h2 id="j">Your name goes here.</h2>\n<p>Try on a name and two colours. Create an account and we’ll keep them for you.</p>\n'
  : '\n<h2 id="j">Your name goes here.</h2>\n<p>Finish one thing people can use, and it’s signed in your name and your colour.</p>\n');
fillIn('seat', accounts.open
  ? `<div class="acts"><a class="btn" href="me/" data-door>${either}</a><button type="button" class="btn quiet" popovertarget="how">How it works</button></div><p class="have new">Already have one? <a href="me/" data-door>Sign in</a></p>`
  : `<div class="acts"><a class="btn" href="${ASK}">Take a seat</a><button type="button" class="btn quiet" popovertarget="how">How it works</button></div>`);
const under = (html, up) => html.replace(/<footer>[^]*?<\/footer>/, () => foot(up));
save('index.html', under(home, ''));
// These are written by hand; only the account button in their top bar is filled in here.
const GUIDES = ['pick-something-small'];
for (const file of ['library/index.html', 'lightning/index.html', ...GUIDES.map((g) => `library/${g}/index.html`)]) { const up = '../'.repeat(file.split('/').length - 1); save(file, under(readFileSync(new URL(file, root), 'utf8').replace(/(<!-- enter -->)[^]*?(<!-- \/enter -->)/, (_, x, y) => x + enter(up) + y), up)); }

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
save('weavers/index.html', page('../', { title: 'The weavers, Egyptian Social Fabric', desc: 'The people who made something others can use, each in their own two colours. Find yourself, or find someone by what they do.', url: SITE + 'weavers/', image: SITE + 'assets/img/share.jpg', style: '\n<link rel="stylesheet" href="../assets/css/people.css">', script: '<script type="module" src="../assets/js/weavers.js"></script>\n', body: `<main class="people">
<div id="all"><header class="find"><h1>The weavers <span lang="ar" dir="rtl">النسّاجين</span></h1>
<input id="me" type="search" aria-label="Find a weaver" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Who designed Lightning?">
<div class="crafts" role="group" aria-label="Show people by what they do">${NAMES.map((c, i) => `<button type="button" data-craft="${key(c)}" aria-pressed="false"${i < FIRST ? '' : ' hidden'}>${c}</button>`).join('')}<button type="button" class="more" id="more" aria-expanded="false">More</button></div>
<div class="found" id="found" role="status" hidden><p></p><div class="acts"></div></div></header>
<ul class="faces" id="list"></ul>
<p class="none" id="none" role="status" hidden>No one here yet. The first could be you.</p><noscript><p class="none">This page needs JavaScript to show the people who chose to be here.</p></noscript></div>
<article id="one" hidden></article>
<section class="join"><h2>Your name goes here.</h2><p>Finish one thing people can use, and it’s signed in your name and your two colours, with your LinkedIn next to it.</p><div class="acts"><a class="btn" href="${accounts.open ? '../me/' : ASK}"${accounts.open ? ' data-door' : ''}>${accounts.open ? either : 'Take a seat'}</a><a class="btn quiet" id="meet" href="./" hidden>Meet the weavers</a></div><p class="by">Questions about joining? <a href="mailto:weavers@egyptiansocialfabric.com">weavers@egyptiansocialfabric.com</a></p></section>
</main>` }));
for (const [slug, p] of Object.entries({ privacy, terms })) save(`${slug}/index.html`, page('../', { title: `${p.title}, Egyptian Social Fabric`, desc: p.desc, url: `${SITE}${slug}/`, image: SITE + 'assets/img/share.jpg', body: `<main class="legal">
<header><h1>${p.title} <span lang="ar" dir="rtl">${p.arabic}</span></h1><p>Last updated <time datetime="${UPDATED}">${UPDATED}</time>. The short version:</p></header>
<ul class="four">
${p.short.map(([a, b, c]) => `<li><b>${a}</b> <b lang="ar" dir="rtl">${b}</b><p>${c}</p></li>`).join('\n')}
</ul>
<div class="sheet">
${p.text.map(([h, all]) => `<section><h2>${h}</h2>${all.map((t) => `<p>${t}</p>`).join('')}</section>`).join('\n')}
</div>
</main>` }));
save('me/index.html', page('../', { title: 'Your page, Egyptian Social Fabric', desc: 'Sign in, and keep your name and your two colours.', url: SITE + 'me/', image: SITE + 'assets/img/share.jpg', robots: '\n<meta name="robots" content="noindex">', style: '\n<link rel="stylesheet" href="../assets/css/people.css"><link rel="stylesheet" href="../assets/css/me.css">', script: '<script type="module" src="../assets/js/me.js"></script>\n', body: `<main class="you">
<section class="first" id="first"><div class="names" style="--p:${pair(START).ground};--q:${pair(START).thread}"><canvas aria-hidden="true"></canvas><p class="sign" id="sign" dir="auto" aria-hidden="true">Your name</p></div><div class="panel">
<div class="state" id="soon" hidden><h1>Accounts open soon</h1><p>You’ll keep your name and your colour here. Until then, come and say hello.</p><div class="acts"><a class="btn" href="${ASK}">Talk to us on Discord</a><a class="btn quiet" href="../weavers/">See the weavers</a></div></div>
<div class="state" id="out" hidden><h1>Take your seat.</h1><p>New here or coming back, you start the same way. Nothing about you is public.</p><div class="acts wide"><button type="button" class="btn" data-provider="google">Continue with Google</button><button type="button" class="btn quiet" data-provider="github">Continue with GitHub</button></div><p class="agree">By continuing, you agree to the <a href="../terms/">terms</a> and the <a href="../privacy/">privacy notice</a>.</p></div>
<div class="state" id="in" hidden><h1 class="unseen">Your page</h1><p class="role" id="role"></p><p id="public"></p>
<button type="button" class="switch weaver" id="listed" role="switch" aria-checked="false"><span><b>Show me on the site</b>Anyone can see your name, work and links.</span><i></i></button>
<form id="mine"><label>Name<input name="name" minlength="2" maxlength="40" autocomplete="name" required></label>
<div class="dyes"><p><b>Your two colours</b></p>${swatches('Your two colours', PAIRS[0][1])}<details class="own"><summary>Use my own</summary><div class="hex">${[['main', 'Main', 0], ['accent', 'Accent', 1]].map(([n, t, i]) => `<label>${t}<span><i id="${n}-dot"></i><input name="${n}" value="${PAIRS[0][1].split(' ')[i]}" maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false"></span></label>`).join('')}</div></details><div class="warn" id="warn" role="status" hidden><p></p><button type="button"></button></div></div>
<div><p><b>What you do</b>, up to three</p><p class="hint weaver">People search by these.</p><div class="crafts" id="crafts" role="group" aria-label="What you do, up to three"></div></div>
<label class="weaver">About you<textarea name="background" rows="3" maxlength="160" placeholder="What do you build, and what problem do you care about?"></textarea><small id="left"></small></label>
<label class="weaver">LinkedIn<input name="linkedin" maxlength="300" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Paste your profile link"></label>
<label class="weaver">GitHub<input name="github" maxlength="80" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Your user name, if you have one"></label>
<div class="given" id="given" hidden><p>What you worked on, given by ESF</p><ul></ul></div>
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
console.log(`${solved.length} answers`);
await import('./search.mjs');
