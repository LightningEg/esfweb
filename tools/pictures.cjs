// Photographs the scarabs for LinkedIn, WhatsApp and Instagram: `node tools/pictures.cjs`, then `node tools/weavers.mjs`.
// It needs Playwright with Chromium. Give it slugs to photograph only those people.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };
const page_ = `<!doctype html><meta charset="utf-8"><base href="/"><link rel="stylesheet" href="assets/css/home.css"><style>
body{margin:0;background:#0A0A0A;overflow:hidden}canvas{position:absolute;inset:0;width:100vw;height:100vh}
p{position:absolute;z-index:1;margin:0;color:#F3EBDA}.name,.big{font:400 64px/1.08 Marcellus,"Reem Kufi",serif;letter-spacing:-.01em}.for{font:500 27px/1.45 Alexandria,sans-serif;color:#E3BC72}img{position:absolute;z-index:1}</style><body></body>`;
const TOOLS = { lightning: 'Lightning', align: 'Align' };
(async () => {
  const server = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u); if (u === '/shot') { s.setHeader('content-type', 'text/html'); return s.end(page_); } if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream'); s.end(fs.readFileSync(f)); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const home = `http://127.0.0.1:${server.address().port}/shot`;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const shoot = async (file, w, h, view) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } }); await page.goto(home);
    await page.evaluate(async ({ html, item, dye, face, at }) => {
      document.body.innerHTML = '<canvas></canvas>' + html; await Promise.all(['64px Marcellus', '500 27px Alexandria'].map((f) => document.fonts.load(f)).concat(document.fonts.load('64px "Reem Kufi"', 'ا')));
      const { seal } = await import('/assets/js/seal.js'), s = await seal({ canvas: document.querySelector('canvas'), calm: true, item, dye, face, zoom: 1, place: () => at }); s.draw(1); s.draw(1); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, view);
    await page.screenshot({ path: path.join(root, file), type: 'jpeg', quality: 88 }); await page.close(); console.log('photographed', file);
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), logo = (css) => `<img src="assets/img/esf-lockup-compact-white.svg" style="${css}">`;
  const people = JSON.parse(fs.readFileSync(path.join(root, 'data/weavers.json'), 'utf8')), only = process.argv.slice(2), jobs = [];
  if (!only.length) jobs.push(shoot('assets/img/share.jpg', 1200, 630, { item: {}, dye: null, face: 0, at: { x: 330, y: 318, r: 272 }, html: `<p class="big" style="left:665px;top:200px">Solve it once,<br>for everyone.</p>${logo('left:667px;top:378px;height:30px')}` }));
  for (const p of people.filter((p) => !only.length || only.includes(p.slug))) {
    const pieces = `${p.made.length} ${p.made.length === 1 ? 'piece' : 'pieces'}, in ${[...new Set(p.made.map((m) => TOOLS[m.tool]))].join(' and ')}`, item = { name: p.name, cut: p.cut }, name = (css) => `<p class="name" style="${css}">${esc(p.name)}</p>`, text = (css) => `<p class="for" style="${css}">${esc(pieces)}</p>`;
    jobs.push(shoot(`weavers/${p.slug}/piece.jpg`, 1200, 630, { item, dye: p.colour, face: 1, at: { x: 330, y: 318, r: 278 }, html: name(`left:660px;right:40px;top:214px;font-size:${p.name.length > 14 ? 52 : 64}px`) + text('left:662px;top:300px') + logo('left:662px;top:380px;height:28px') }));
    jobs.push(shoot(`weavers/${p.slug}/story.jpg`, 1080, 1350, { item, dye: p.colour, face: 1, at: { x: 540, y: 560, r: 480 }, html: name('left:0;right:0;top:1108px;text-align:center;font-size:72px') + text('left:0;right:0;top:1196px;text-align:center') + logo('left:50%;translate:-50% 0;top:1274px;height:30px') }));
  }
  await Promise.all(jobs); await browser.close(); server.close();
})();
