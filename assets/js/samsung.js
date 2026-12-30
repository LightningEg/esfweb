// Samsung Internet's dark mode recolours text, boxes and pictures, and no page can ask it not to. It leaves canvases alone.
// So dark words on a painted sky turn pale on a sky that stays light. Here, what sits on a canvas is painted on a canvas too. In light mode it looks the same.
const $$ = (s) => [...document.querySelectorAll(s)], url = (path) => new URL(path, import.meta.url);
const over = (el, n) => { const c = document.createElement(n); c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;pointer-events:none;margin:0;padding:0'; if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.append(c); return c; };
const place = (c, x, y, w, h) => Object.assign(c.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
const sized = (c, x, y, w, h) => { const d = Math.min(3, devicePixelRatio || 1), p = c.getContext('2d'); place(c, x, y, w, h); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); p.scale(d, d); return p; };
const watch = (el, draw) => new ResizeObserver(() => { if (el.offsetWidth && el.offsetHeight) draw(); }).observe(el);

// A picture, painted over itself.
async function picture(img) {
  await img.decode(); const c = over(img.parentElement, 'canvas');
  watch(img, () => { const w = img.offsetWidth, h = img.offsetHeight; sized(c, img.offsetLeft, img.offsetTop, w, h).drawImage(img, 0, 0, w, h); img.style.opacity = 0; });
}

// Words, painted where the browser set each one. The real ones stay, unseen, for screen readers.
function words(el) {
  const all = el.textContent.split(' ').map((t) => Object.assign(document.createElement('span'), { textContent: t })); el.replaceChildren(...all.flatMap((e, i) => (i ? [' ', e] : [e])));
  const c = over(el, 'canvas');
  watch(el, () => {
    const s = getComputedStyle(el), p = sized(c, 0, 0, el.offsetWidth, el.offsetHeight + 8); p.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; p.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; p.fillStyle = s.color;
    for (const e of all) p.fillText(e.textContent, e.offsetLeft, e.offsetTop + p.measureText('x').fontBoundingBoxAscent);
    el.style.webkitTextFillColor = 'transparent';
  });
}

// The leaf on Lightning's button: a white tile with its mark, over the one the stylesheet draws.
async function leaf(btn) {
  const img = Object.assign(new Image(), { src: url('../img/lightning-mark.svg') }); await img.decode(); const c = over(btn, 'canvas');
  watch(btn, () => { const p = sized(c, 4, (btn.clientHeight - 38) / 2, 40, 38), w = 27 * img.naturalWidth / img.naturalHeight; p.fillStyle = '#fff'; p.beginPath(); p.roundRect(0, 0, 40, 38, [20, 4, 20, 4]); p.fill(); p.drawImage(img, (40 - w) / 2, 5.5, w, 27); });
}

// Our logo in the bar, as letters of its own small font. The bar behind it is recoloured, so the logo has to change with the words beside it.
async function letters(img) {
  const f = new FontFace('ESF Lockup', `url(${url('../fonts/esf-lockup.woff2')})`); document.fonts.add(await f.load());
  const e = over(img.parentElement, 'span'); e.className = 'lockup';
  // A narrow phone shows the mark alone. The two letters are the mark and the name.
  watch(img, () => { const { width, height } = getComputedStyle(img); e.textContent = parseFloat(width) < parseFloat(height) * 2 ? '\uE000' : '\uE000\uE001'; Object.assign(e.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', fontSize: height }); img.style.opacity = 0; });
}

await document.fonts.ready;
$$('.tool .logo img,.open .logo img,.brand,footer .esf img').forEach(picture); $$('#lightning>p,#open-lightning .beats li').forEach(words); $$('#lightning .btn').forEach(leaf); $$('.bar a:first-child img').forEach(letters);
