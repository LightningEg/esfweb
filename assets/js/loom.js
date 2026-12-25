// A band of cloth between two parts of a page. When you reach it, a shuttle crosses the screen and weaves it, and it comes undone once you're back above it.
// Without scripts, or with reduced motion, the cloth is simply there. How it looks and moves is in painted.css.
export function looms() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const look = new IntersectionObserver((all) => { for (const { target: e, isIntersecting: on, boundingClientRect: b } of all) if (on) { e.classList.remove('bare'); e.classList.add('weave'); } else if (b.top > innerHeight * 0.88) { e.classList.remove('weave'); e.classList.add('bare'); } }, { rootMargin: '0px 0px -12% 0px' });
  for (const e of document.querySelectorAll('.loom')) { if (e.getBoundingClientRect().top > innerHeight * 0.88) e.classList.add('bare'); look.observe(e); }
}
