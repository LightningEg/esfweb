// The painted border between two parts of a page. It unrolls from a roll of papyrus when you reach it, and rolls up again once you're back above it.
// Without scripts, or with reduced motion, it is simply there. How it looks and moves is in painted.css.
export function tapes() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const look = new IntersectionObserver((all) => { for (const { target: e, isIntersecting: on, boundingClientRect: b } of all) if (on) { e.classList.remove('rolled'); e.classList.add('unroll'); } else if (b.top > innerHeight * 0.88) { e.classList.remove('unroll'); e.classList.add('rolled'); } }, { rootMargin: '0px 0px -12% 0px' });
  for (const e of document.querySelectorAll('.tape')) { if (e.getBoundingClientRect().top > innerHeight * 0.88) e.classList.add('rolled'); look.observe(e); }
}
