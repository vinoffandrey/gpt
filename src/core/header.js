/**
 * Шапка: прячется при скролле вниз, появляется при скролле вверх.
 * Мобильное меню: кнопка с aria-expanded, Escape закрывает, клик по ссылке закрывает.
 */
export function initHeader() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;
  const isMenuOpen = () => toggle?.getAttribute('aria-expanded') === 'true';

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const delta = y - lastY;
    header.classList.toggle('is-scrolled', y > 8);
    if (Math.abs(delta) > 6 && !isMenuOpen() && !header.querySelector(':focus-visible')) {
      header.classList.toggle('is-hidden', delta > 0 && y > header.offsetHeight);
      lastY = y;
    }
    if (isMenuOpen() || y < 10) header.classList.remove('is-hidden');
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });

  // Фокус в шапке с клавиатуры — показываем её
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  if (!toggle || !nav) return;
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setOpen(!isMenuOpen()));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMenuOpen()) { setOpen(false); toggle.focus(); }
  });
}
