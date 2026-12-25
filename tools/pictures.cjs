// Paints assets/img/share.jpg, the picture a shared link shows: `node tools/pictures.cjs`. It needs Playwright with Chromium.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' };
const page_ = `<!doctype html><meta charset="utf-8"><base href="/"><link rel="stylesheet" href="assets/css/painted.css"><style>
body{margin:0;background:#B8331F;overflow:hidden}canvas{position:absolute;inset:0;width:100vw;height:100vh}
p{position:absolute;z-index:1;margin:0;color:#FBF0DA}.name,.big{font:400 64px/1.08 Marcellus,"Reem Kufi",serif;letter-spacing:-.01em;text-wrap:balance}.for{font:500 27px/1.45 Alexandria,sans-serif;color:#FBF0DA}img{position:absolute;z-index:1}</style><body></body>`;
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
  await shoot('assets/img/share.jpg', 1200, 630, { item: null, at: { x: 50, y: 25, w: 560, h: 580 }, html: `<p class="big" style="left:665px;top:200px">Solve it once,<br>for everyone.</p>${logo('left:667px;top:378px;height:30px')}` }); await browser.close(); server.close();
})();
