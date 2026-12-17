/**
 * Лёгкий сглаживающий слой для колеса мыши (lerp ≈ 0.12).
 * Скролл остаётся нативным: мы лишь перехватываем wheel и плавно двигаем window.scrollTo.
 * Не трогаем: тач, клавиатуру, полосу прокрутки, якоря, тачпады с инерцией (мелкие дельты),
 * колесо внутри горизонтальных лент/прокручиваемых областей и при зажатом Ctrl (зум).
 * Отключается при prefers-reduced-motion и на устройствах без точного указателя.
 */
const LERP = 0.12;

export function initSmoothScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduced || !finePointer) return () => {};

  let target = window.scrollY;
  let current = window.scrollY;
  let running = false;
  let selfScroll = false;

  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

  const isScrollableInside = (el, dy) => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      if (n.closest?.('[data-native-scroll]')) return true;
      const st = getComputedStyle(n);
      if (/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight) {
        if ((dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight) || (dy < 0 && n.scrollTop > 0)) return true;
      }
    }
    return false;
  };

  const loop = () => {
    current += (target - current) * LERP;
    if (Math.abs(target - current) < 0.5) {
      current = target;
      running = false;
    }
    selfScroll = true;
    // behavior: 'instant' — иначе html { scroll-behavior: smooth } наложится на lerp
    window.scrollTo({ top: current, behavior: 'instant' });
    if (running) requestAnimationFrame(loop);
  };

  const onWheel = (e) => {
    if (e.ctrlKey || e.defaultPrevented) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;          // горизонтальный жест
    // Тачпад с пиксельными мелкими дельтами уже плавный — оставляем нативным
    if (e.deltaMode === 0 && Math.abs(e.deltaY) < 40 && !running) return;
    if (isScrollableInside(e.target, e.deltaY)) return;

    e.preventDefault();
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
    if (!running) { current = window.scrollY; target = current; }
    target = Math.max(0, Math.min(maxScroll(), target + e.deltaY * unit));
    if (!running) {
      running = true;
      requestAnimationFrame(loop);
    }
  };

  // Любой «чужой» скролл (клавиатура, якорь, полоса) — синхронизируемся и не мешаем
  const onScroll = () => {
    if (selfScroll) { selfScroll = false; return; }
    if (!running) { target = current = window.scrollY; }
  };
  const stop = () => { running = false; target = current = window.scrollY; };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('keydown', stop);
  window.addEventListener('pointerdown', stop);
  window.addEventListener('hashchange', stop);
  document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) stop(); });

  return () => window.removeEventListener('wheel', onWheel);
}
