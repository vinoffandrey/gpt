/**
 * Reveal-анимации через IntersectionObserver.
 * Сдвиг ~28px + прозрачность, 640ms, cubic-bezier(.2,.7,.2,1) — в styles/base.css.
 * Небольшая задержка только внутри одного блока и не больше 4 шагов: без длинных каскадов.
 */
export function initReveal(root = document) {
  root.querySelectorAll('.quiz__panel,.footer-links>div,.site-footer__top,.cases__toolbar,.column-label,.services-page #detail').forEach(el=>el.setAttribute('data-reveal',''));
  const items = [...root.querySelectorAll('[data-reveal]:not(.is-visible)')];
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    const batch = entries.filter((e) => e.isIntersecting);
    batch.forEach((e, i) => {
      e.target.style.setProperty('--reveal-delay', `${Math.min(i, 4) * 95}ms`);
      e.target.classList.add('is-visible');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -5% 0px', threshold: 0.035 });

  items.forEach((el) => io.observe(el));
}
