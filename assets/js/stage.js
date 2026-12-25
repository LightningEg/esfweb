// Runs a drawing only while it can be seen. fn gets the seconds since its last frame and how much of it is showing.
export function stage(el, fn, { margin = 40 } = {}) {
  let last = 0; const frame = (now) => { requestAnimationFrame(frame); const r = el.getBoundingClientRect(); if (document.hidden || r.bottom < -margin || r.top > innerHeight + margin || !r.height) { last = 0; return; } const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; fn(dt, Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(r.height, innerHeight), r); }; requestAnimationFrame(frame);
}
// A pause that only counts while the thing is on screen, so nobody comes back to the middle of something.
export const pauses = () => { const waiting = []; return { pass: (dt) => { for (let i = waiting.length - 1; i >= 0; i--) if ((waiting[i].left -= dt) <= 0) waiting.splice(i, 1)[0].done(); }, wait: (secs) => new Promise((done) => waiting.push({ left: secs, done })) }; };
// Turn a seal by hand: sideways drags spin it, up and down still scrolls the page, and a tap does `tap`.
export function handle(canvas, seal, { tap = () => seal.turn(), used = () => {} } = {}) {
  let at = null, far = 0; canvas.style.touchAction = 'pan-y'; canvas.addEventListener('pointerdown', (e) => { at = e.clientX; far = 0; seal.hold(true); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (at === null) { const r = canvas.getBoundingClientRect(); if (e.pointerType === 'mouse') seal.lean(((e.clientX - r.left) / r.width - 0.5) * 1.6, ((e.clientY - r.top) / r.height - 0.5) * -1.2); return; } const d = e.clientX - at; at = e.clientX; far += Math.abs(d); if (far > 6) { seal.drag(d / 150); used(); } });
  const end = (e) => { if (at === null) return; at = null; seal.hold(false); if (e.type === 'pointerup' && far <= 6) { used(); tap(); } }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('pointerleave', () => seal.lean(0, 0));
}
