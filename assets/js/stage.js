// Runs a drawing only while it can be seen. fn gets the seconds since its last frame and how much of it is showing.
export function stage(el, fn, { margin = 40 } = {}) {
  let last = 0; const frame = (now) => { requestAnimationFrame(frame); const r = el.getBoundingClientRect(); if (document.hidden || r.bottom < -margin || r.top > innerHeight + margin || !r.height) { last = 0; return; } const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; fn(dt, Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(r.height, innerHeight), r); }; requestAnimationFrame(frame);
}
// A pause that only counts while the thing is on screen, so nobody comes back to the middle of something.
export const pauses = () => { const waiting = []; return { pass: (dt) => { for (let i = waiting.length - 1; i >= 0; i--) if ((waiting[i].left -= dt) <= 0) waiting.splice(i, 1)[0].done(); }, wait: (secs) => new Promise((done) => waiting.push({ left: secs, done })) }; };
