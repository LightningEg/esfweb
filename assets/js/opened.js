import { sheet } from './paint.js';
const $ = (s, r) => r.querySelector(s);
// The empty part of a card or an opened tool, where its picture goes.
export const room = (box) => { const r = $('.room', box); let x = 0, y = 0; for (let e = r; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: r.offsetWidth, h: r.offsetHeight }; };

// A tool opened to the whole screen. `make` gives its scene, and `wire` connects its buttons. The card grows into it, and the scene starts from the beginning.
export function opened(box, calm, make, wire) {
  const canvas = $('canvas', box), paper = sheet(canvas); let show = null, on = false, last = 0, R = null, grown = 0, painted = false; const size = () => { R = room(box); };
  const frame = (now) => { if (!on) return; requestAnimationFrame(frame); if (R.h < 40) return size(); const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (document.hidden) return; if (now < grown && painted) return; if (painted) show.move(dt); painted = true; const [W, H] = paper.size(); show.draw(paper.c, W, H, R); };
  box.addEventListener('beforetoggle', (e) => { if (e.newState !== 'open') return; const from = document.querySelector(`:not(.shut)[popovertarget=${box.id}]`)?.closest('li').getBoundingClientRect(); if (from) for (const [k, v] of [['t', from.top], ['l', from.left], ['r', innerWidth - from.right], ['b', innerHeight - from.bottom]]) box.style.setProperty('--' + k + '0', Math.max(0, v) + 'px'); });
  box.addEventListener('toggle', (e) => { on = e.newState === 'open'; if (!on) return; if (!show) { show = make(calm); wire(show, box); } size(); show.begin(); last = 0; painted = false; grown = calm ? 0 : performance.now() + 460; // it starts to move once it has finished growing
    requestAnimationFrame(frame); });
  addEventListener('resize', () => { if (on) size(); });
  return { get show() { return show; } };
}
