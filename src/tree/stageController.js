/**
 * Связывает секции [data-tree-stage] со сценой.
 * IntersectionObserver с узкой «линией чтения» посередине экрана определяет активную секцию;
 * прогресс внутри активной секции считается на rAF только пока она активна.
 * Стадия drop вызывает stage.dropLemons() (один раз).
 */
export function initStageController(stage, { sections = document.querySelectorAll('[data-tree-stage]') } = {}) {
  const list = [...sections];
  if (!list.length) return () => {};

  const visible = new Set();
  let active = null;
  let ticking = false;

  const pickActive = () => {
    // Если в линии чтения несколько секций (на стыке), берём последнюю по документу
    const candidates = list.filter((s) => visible.has(s));
    return candidates[candidates.length - 1] || null;
  };

  const activate = (section) => {
    if (!section || section === active) return;
    active = section;
    stage.setStage(section.dataset.treeStage);
    queueProgress();
  };

  // Лимоны срываются, когда «земля» блока кейсов ([data-lemon-ground]) поднялась
  // до зоны чтения: так видно и дерево, и место приземления.
  // Если пролистали слишком быстро (земля уже над экраном) — лимоны просто лежат в лунках.
  const dropSection = list.find((s) => s.dataset.treeStage === 'drop');
  const ground = document.querySelector('[data-lemon-ground]');
  let dropDone = false;
  const checkDrop = () => {
    if (dropDone || !dropSection || !ground) return;
    const g = ground.getBoundingClientRect();
    if (g.bottom < 0) { dropDone = true; stage.landLemons(); return; }
    if (dropSection.getBoundingClientRect().top < window.innerHeight * 0.42) {
      dropDone = true;
      stage.setStage('drop');
      stage.dropLemons();
    }
  };

  const onIntersection = (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    }
    activate(pickActive());
  };
  let io;
  const observe = () => {
    io?.disconnect();
    visible.clear();
    // Процентные rootMargin вычисляются от ширины root, а не высоты.
    // В пикселях линия чтения корректна и на 320px, и на широком мониторе.
    const margin = Math.round(window.innerHeight * .45);
    io = new IntersectionObserver(onIntersection, { rootMargin: `-${margin}px 0px -${margin}px 0px`, threshold: 0 });
    list.forEach(s => io.observe(s));
    queueProgress();
  };
  observe();
  for (const section of list) {
    section.querySelector('details')?.addEventListener('toggle', e => {
      if(e.target.open && section.getBoundingClientRect().top < innerHeight) activate(section);
    });
  }

  // Прогресс 0..1: сколько активной секции прошло через середину экрана
  function updateProgress() {
    ticking = false;
    checkDrop();
    if (!active) return;
    const r = active.getBoundingClientRect();
    const mid = window.innerHeight / 2;
    stage.setProgress((mid - r.top) / Math.max(1, r.height));
  }
  function queueProgress() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateProgress);
  }
  window.addEventListener('scroll', queueProgress, { passive: true });
  window.addEventListener('resize', observe);

  // Стартовая стадия до первого колбэка, чтобы сцена не была пустой
  stage.setStage(list[0].dataset.treeStage);
  queueProgress();

  return () => {
    io.disconnect();
    window.removeEventListener('scroll', queueProgress);
    window.removeEventListener('resize', observe);
  };
}
