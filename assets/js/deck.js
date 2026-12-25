// The tools, as cards on the table. Every card in view plays its own scene, round and round, and waits while it is out of sight.
// To add a tool: a card in index.html with data-show, and its scene in SHOWS. A scene has rest, begin, jump, move, draw and tell.
import { sheet } from './paint.js';
import { ledger } from './ledger.js';
import { affirm } from './affirm.js';
import { puzzle } from './puzzle.js';
import { filing } from './filing.js';
export const SHOWS = { lightning: ledger, align: affirm, puzzle: (calm, o) => (o?.full ? filing(calm) : puzzle(calm)) };
const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
// The empty part of a card or an opened tool, where its picture goes.
const room = (box) => { const r = $('.room', box); let x = 0, y = 0; for (let e = r; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: r.offsetWidth, h: r.offsetHeight }; };

export function deck(list, nav, calm) {
  const cards = $$('.tool', list).map((box) => { const show = SHOWS[box.dataset.show](calm), canvas = $('canvas', box); show.rest(); return { box, show, canvas, paper: sheet(canvas), R: null, dirty: true }; });
  const measure = () => { for (const k of cards) { k.R = room(k.box); k.dirty = true; } const z = cards.at(-1).box; nav.hidden = z.offsetLeft + z.offsetWidth - cards[0].box.offsetLeft <= list.clientWidth; };
  const to = (i) => { const k = cards[i]; if (k) list.scrollTo({ left: k.box.offsetLeft - (list.clientWidth - k.box.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); };
  const dots = cards.map((k, i) => { const b = Object.assign(document.createElement('button'), { type: 'button', onclick: () => to(i) }); b.setAttribute('aria-label', $('h3', k.box).dataset.name); return b; }); nav.append(...dots);
  // A finger on the page always comes first: on a phone the pictures hold still while it moves, and only the card in the middle plays.
  const finger = matchMedia('(pointer: coarse)').matches; let at = -1, slow = false, swiped = -1e9; list.addEventListener('scroll', () => { swiped = performance.now(); }, { passive: true });
  const paint = (k) => { k.dirty = false; const [W, H] = k.paper.size(); k.show.draw(k.paper.c, W, H, k.R); }, fits = (k) => k.R && k.R.w >= 40 && k.R.h >= 40;
  // The first drawing of each card is the heavy one, so it is done early, while nothing else is going on.
  const warm = () => { const later = window.requestIdleCallback || ((f) => setTimeout(f, 60)), next = (i) => later(() => { const k = cards[i]; if (!k) return; if (k.dirty && fits(k)) paint(k); next(i + 1); }); next(0); };
  function frame(dt, live, moving, late) {
    if (!live) return; slow ||= late; const f = list.getBoundingClientRect(), still = finger && (moving || performance.now() - swiped < 120), one = !nav.hidden; let best = -1, most = 0;
    const show = cards.map((k, i) => { const b = k.box.getBoundingClientRect(), across = Math.max(0, Math.min(b.right, f.right, innerWidth) - Math.max(b.left, f.left, 0)) / b.width; if (across > most + 0.02) { most = across; best = i; } return across > 0.03 && b.bottom > 0 && b.top < innerHeight; });
    cards.forEach((k, i) => {
      if (!show[i] || !fits(k)) return; if (k.dirty) return paint(k); if (still || (one && i !== best && !k.show.moving) || (calm && !k.show.moving)) return;
      // An even thirty pictures a second looks smoother than sixty with some missing. No screen gets more than sixty.
      k.owed = (k.owed || 0) + dt; if (k.owed < (slow ? 0.031 : 0.0145)) return; k.show.move(Math.min(k.owed, 0.08)); k.owed = 0; paint(k);
    });
    if (best !== at) { at = best; dots.forEach((d, i) => { if (i === at) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); }
  }
  for (const k of cards) if (k.show.touch) { k.box.addEventListener('pointerenter', () => k.show.touch(true)); k.box.addEventListener('pointerleave', () => k.show.touch(false)); k.box.addEventListener('focusin', () => k.show.touch(true)); k.box.addEventListener('focusout', () => k.show.touch(false)); }
  // Pressing the puzzle puts its last piece in first, so a phone sees it too, and then opens what it leads to.
  for (const k of cards) if (k.show.touch) $('.btn', k.box).addEventListener('click', (e) => { const next = e.currentTarget.popoverTargetElement; if (calm || !next) return; e.preventDefault(); k.show.finish(); k.show.touch(true); setTimeout(() => { if (!next.matches(':popover-open')) next.showPopover({ source: e.target }); k.show.touch(false); }, 850); });
  return { cards, measure, to, frame, warm };
}

// A tool opened to the whole screen. The card grows into it, and the scene starts from the beginning.
export function opened(box, calm, wire) {
  const canvas = $('canvas', box), paper = sheet(canvas); let show = null, on = false, last = 0, R = null, grown = 0, painted = false; const size = () => { R = room(box); };
  const frame = (now) => { if (!on) return; requestAnimationFrame(frame); if (R.h < 40) return size(); const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (document.hidden) return; if (now < grown && painted) return; if (painted) show.move(dt); painted = true; const [W, H] = paper.size(); show.draw(paper.c, W, H, R); };
  box.addEventListener('beforetoggle', (e) => { if (e.newState !== 'open') return; const from = document.querySelector(`.tool[data-show=${box.dataset.show}]`)?.getBoundingClientRect(); if (from) for (const [k, v] of [['t', from.top], ['l', from.left], ['r', innerWidth - from.right], ['b', innerHeight - from.bottom]]) box.style.setProperty('--' + k + '0', Math.max(0, v) + 'px'); });
  box.addEventListener('toggle', (e) => { on = e.newState === 'open'; if (!on) return; if (!show) { show = SHOWS[box.dataset.show](calm, { full: true }); wire(show, box); } size(); show.begin(); last = 0; painted = false; grown = calm ? 0 : performance.now() + 460; // it starts to move once it has finished growing
    requestAnimationFrame(frame); });
  addEventListener('resize', () => { if (on) size(); });
  return { get show() { return show; } };
}
