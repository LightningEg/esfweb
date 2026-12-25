// The tools, as cards on the table. Each card plays its own scene inside its frame, one card at a time, and then holds still.
// To add a tool: a card in index.html with data-show, and its scene in SHOWS. A scene has rest, begin, move, draw, done, ground and dark.
import { sheet } from './paint.js';
import { ledger } from './ledger.js';
import { poster } from './poster.js';
import { puzzle } from './puzzle.js';
export const SHOWS = { lightning: ledger, align: poster, puzzle };
const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
// The empty part of a card or an opened tool, where its picture goes.
const room = (box) => { const r = $('.room', box); let x = 0, y = 0; for (let e = r; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: r.offsetWidth, h: r.offsetHeight }; };
const dress = (box, show) => { box.style.setProperty('--g', show.ground); box.classList.toggle('pale', !show.dark); };

export function deck(list, nav, calm) {
  const cards = $$('.tool', list).map((box) => { const show = SHOWS[box.dataset.show](calm), canvas = $('canvas', box); show.rest(); return { box, show, canvas, paper: sheet(canvas), R: null, dirty: true, begun: false }; });
  const measure = () => { for (const k of cards) { k.R = room(k.box); k.dirty = true; } nav.hidden = list.scrollWidth <= list.clientWidth + 8; };
  const to = (i) => { const k = cards[i]; if (k) list.scrollTo({ left: k.box.offsetLeft - (list.clientWidth - k.box.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); };
  const dots = cards.map((k, i) => { const b = Object.assign(document.createElement('button'), { type: 'button', onclick: () => to(i) }); b.setAttribute('aria-label', $('h3', k.box).dataset.name); return b; }); nav.append(...dots);
  let at = -1;
  // Nothing plays until the cards are being looked at, and a card that has left starts again when it comes back.
  function frame(dt, live) {
    const f = list.getBoundingClientRect(); let turn = null, best = -1, most = 0;
    cards.forEach((k, i) => { const b = k.box.getBoundingClientRect(), across = Math.max(0, Math.min(b.right, f.right, innerWidth) - Math.max(b.left, f.left, 0)) / b.width; k.seen = live ? across : 0; if (across > most + 0.02) { most = across; best = i; } if (k.seen < 0.05 && k.begun) { k.begun = false; k.show.rest(); k.dirty = true; } if (k.seen > 0.8 && !k.show.done && (!turn || k.over)) turn = k; });
    for (const k of cards) {
      if (k === turn) { k.begun = true; k.show.move(dt); k.dirty = true; } else if (k.show.moving) { k.show.move(dt, true); k.dirty = true; }
      if (!k.dirty || (live && k.seen <= 0) || !k.canvas.clientWidth || !k.R || k.R.w < 40 || k.R.h < 40) continue; k.dirty = false; const [W, H] = k.paper.size(); dress(k.box, k.show); k.show.draw(k.paper.c, W, H, k.R);
    }
    if (best !== at) { at = best; dots.forEach((d, i) => { if (i === at) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); }
  }
  // The card under the mouse goes first.
  for (const k of cards) { k.box.addEventListener('pointerenter', () => { k.over = true; }); k.box.addEventListener('pointerleave', () => { k.over = false; }); }
  for (const k of cards) if (k.show.touch) { k.box.addEventListener('pointerenter', () => k.show.touch(true)); k.box.addEventListener('pointerleave', () => k.show.touch(false)); k.box.addEventListener('focusin', () => k.show.touch(true)); k.box.addEventListener('focusout', () => k.show.touch(false)); }
  // Pressing the puzzle puts its last piece in first, so a phone sees it too, and then opens what it leads to.
  for (const k of cards) if (k.show.touch) $('.btn', k.box).addEventListener('click', (e) => { const next = e.currentTarget.popoverTargetElement; if (calm || !next) return; e.preventDefault(); k.show.finish(); k.show.touch(true); setTimeout(() => { if (!next.matches(':popover-open')) next.showPopover({ source: e.target }); k.show.touch(false); }, 850); });
  return { cards, measure, to, frame };
}

// A tool opened to the whole screen. The card grows into it, and the scene starts from the beginning.
export function opened(box, calm, wire) {
  const canvas = $('canvas', box), paper = sheet(canvas); let show = null, on = false, last = 0, R = null, tone = '';
  const size = () => { R = room(box); const l = $('.logo', box); if (show) show.logo = { x: l.offsetLeft + l.offsetParent.offsetLeft * (l.offsetParent !== box), y: l.offsetTop + l.offsetParent.offsetTop * (l.offsetParent !== box), h: 34 }; };
  const frame = (now) => { if (!on) return; requestAnimationFrame(frame); if (R.h < 40) size(); const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (document.hidden) return; show.move(dt); show.warm?.(); const [W, H] = paper.size(); show.draw(paper.c, W, H, R); if (tone !== show.ground + show.dark) { tone = show.ground + show.dark; dress(box, show); } box.classList.toggle('opening', !!show.opening); };
  box.addEventListener('beforetoggle', (e) => { if (e.newState !== 'open') return; const from = document.querySelector(`.tool[data-show=${box.dataset.show}]`)?.getBoundingClientRect(); if (from) for (const [k, v] of [['t', from.top], ['l', from.left], ['r', innerWidth - from.right], ['b', innerHeight - from.bottom]]) box.style.setProperty('--' + k + '0', Math.max(0, v) + 'px'); });
  box.addEventListener('toggle', (e) => { on = e.newState === 'open'; if (!on) return; if (!show) { show = SHOWS[box.dataset.show](calm, { full: true }); wire(show, box); } size(); show.begin(); last = 0; tone = ''; requestAnimationFrame(frame); });
  addEventListener('resize', () => { if (on) size(); });
  box.addEventListener('pointermove', (e) => { if (on && show.poke) show.poke(e.clientX - R.x, e.clientY - R.y, true); }, { passive: true }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(n, () => show?.poke?.(-999, -999, false));
  return { get show() { return show; } };
}
