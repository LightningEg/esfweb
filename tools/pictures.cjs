// Paints the scarabs for LinkedIn, WhatsApp and Instagram: `node tools/pictures.cjs`, then `node tools/weavers.mjs`.
// It needs Playwright with Chromium. Give it slugs to photograph only those people.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };
const page_ = `<!doctype html><meta charset="utf-8"><base href="/"><link rel="stylesheet" href="assets/css/painted.css"><style>
body{margin:0;background:#B8331F;overflow:hidden}canvas{position:absolute;inset:0;width:100vw;height:100vh}
p{position:absolute;z-index:1;margin:0;color:#FBF0DA}.name,.big{font:400 64px/1.08 Marcellus,"Reem Kufi",serif;letter-spacing:-.01em;text-wrap:balance}.for{font:500 27px/1.45 Alexandria,sans-serif;color:#FBF0DA}img{position:absolute;z-index:1}</style><body></body>`;
const TOOLS = { lightning: 'Lightning', align: 'Align' };
(async () => {
  const server = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u); if (u === '/shot') { s.setHeader('content-type', 'text/html'); return s.end(page_); } if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream'); s.end(fs.readFileSync(f)); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); const home = `http://127.0.0.1:${server.address().port}/shot`;
  const browser = await chromium.launch();
  const shoot = async (file, w, h, view) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } }); await page.goto(home);
    await page.evaluate(async ({ html, item, colour, at }) => {
      document.body.innerHTML = '<canvas></canvas>' + html; const { sheet, type, scarab } = await import('/assets/js/paint.js'), { person } = await import('/assets/js/wall.js'); await type(); const paper = sheet(document.querySelector('canvas')); paper.size();
      if (item) person(paper.c, at, { name: item.name, colour }); else scarab(paper.c, { x: at.x + at.w / 2, y: at.y + at.h / 2, size: at.w }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, view);
    await page.screenshot({ path: path.join(root, file), type: 'jpeg', quality: 88 }); await page.close(); console.log('photographed', file);
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), logo = (css) => `<img src="assets/img/esf-lockup-compact-white.svg" style="${css}">`;
  const people = JSON.parse(fs.readFileSync(path.join(root, 'data/weavers.json'), 'utf8')), only = process.argv.slice(2), jobs = [];
  if (!only.length) jobs.push(shoot('assets/img/share.jpg', 1200, 630, { item: null, at: { x: 50, y: 25, w: 560, h: 580 }, html: `<p class="big" style="left:665px;top:200px">Solve it once,<br>for everyone.</p>${logo('left:667px;top:378px;height:30px')}` }));
  for (const p of people.filter((p) => !only.length || only.includes(p.slug))) {
    const pieces = `${p.made.length} ${p.made.length === 1 ? 'piece' : 'pieces'}, in ${[...new Set(p.made.map((m) => TOOLS[m.tool]))].join(' and ')}`, item = { name: p.name }, job = esc(p.background || p.crafts.join(', ')), text = (css) => `<p class="for" style="${css}">${esc(pieces)}</p>`;
    jobs.push(shoot(`weavers/${p.slug}/piece.jpg`, 1200, 630, { item, colour: p.colour, at: { x: 30, y: 25, w: 590, h: 580 }, html: `<p class="name" style="left:660px;right:40px;top:170px;font-size:50px">${job}</p>` + text('left:662px;top:400px') + logo('left:662px;top:470px;height:28px') }));
    jobs.push(shoot(`weavers/${p.slug}/story.jpg`, 1080, 1350, { item, colour: p.colour, at: { x: 70, y: 60, w: 940, h: 970 }, html: `<p class="name" style="left:80px;right:80px;top:1062px;text-align:center;font-size:44px">${job}</p>` + text('left:0;right:0;top:1186px;text-align:center') + logo('left:50%;translate:-50% 0;top:1266px;height:30px') }));
  }
  await Promise.all(jobs); await browser.close(); server.close();
})();
