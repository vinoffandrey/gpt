/**
 * «Линия полива» в блоке философии: прорисовывается по мере скролла (scaleY),
 * шаги загораются, когда линия до них дошла. Только transform/opacity.
 */
export function initTrail(root = document.querySelector('[data-trail]')) {
  if (!root) return;
  const fill = root.querySelector('[data-trail-fill]');
  const steps = [...root.querySelectorAll('[data-trail-step]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    fill.style.transform = 'scaleY(1)';
    steps.forEach((s) => s.classList.add('is-reached'));
    return;
  }

  let ticking = false;
  let inView = false;

  const update = () => {
    ticking = false;
    const r = root.getBoundingClientRect();
    const line = window.innerHeight * 0.62; // «линия чтения»
    const p = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height)));
    fill.style.transform = `scaleY(${p.toFixed(4)})`;
    steps.forEach((s) => {
      const sr = s.getBoundingClientRect();
      s.classList.toggle('is-reached', sr.top + 24 < line);
    });
  };

  const onScroll = () => {
    if (!inView || ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView) onScroll();
  }, { rootMargin: '20% 0px 20% 0px' }).observe(root);

  window.addEventListener('scroll', onScroll, { passive: true });
  update();
}
