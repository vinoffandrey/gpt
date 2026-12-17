/**
 * Падение лимонов со сцены в блок кейсов.
 * Физика упрощённая, но честная: постоянное ускорение (y ~ t²), снос по x,
 * вращение, затухающий отскок при приземлении. Только transform/opacity.
 * Цели — элементы [data-lemon-slot]. Их позиция пересчитывается каждый кадр,
 * поэтому анимация не мешает скроллу: лимон «догоняет» свою лунку.
 * Если лунка ниже экрана, лимон улетает за нижний край, а в лунке появляется сразу.
 */
const fruitMarkup = '<span class="picked-fruit" aria-hidden="true"></span>';

const easeOut = (t) => 1 - (1 - t) ** 3;

export function prepareSlots(slots) {
  slots.forEach((slot) => {
    if (!slot.firstElementChild) slot.innerHTML = fruitMarkup;
  });
}

export function landAll(slots) {
  slots.forEach((slot) => slot.classList.add('is-landed'));
}

/**
 * @param {{x:number,y:number,size:number}[]} origins — экранные центры лимонов на дереве
 * @param {HTMLElement[]} slots
 * @param {{durationMs:number, staggerMs:number}} opts
 * @returns {Promise<void>}
 */
export function dropLemons(origins, slots, { durationMs = 1250, staggerMs = 90 } = {}) {
  prepareSlots(slots);
  const count = Math.min(origins.length, slots.length);
  if (!count) { landAll(slots); return Promise.resolve(); }

  const layer = document.createElement('div');
  layer.className = 'lemon-fall';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);

  const items = [];
  for (let i = 0; i < count; i += 1) {
    const el = document.createElement('div');
    el.className = 'lemon-fall__item';
    el.innerHTML = fruitMarkup;
    layer.append(el);
    const o = origins[i];
    const size = Math.max(28, o.size);
    el.style.width = `${size}px`;
    el.style.height = `${size * 1.375}px`;
    items.push({
      el,
      slot: slots[i],
      x0: o.x,
      y0: o.y,
      size,
      delay: i * staggerMs + Math.random() * 40,
      spin: (Math.random() > 0.5 ? 1 : -1) * (12 + Math.random() * 24),
      landed: false,
    });
  }

  const fallShare = 0.74; // доля времени на свободное падение, остальное — отскок
  const start = performance.now();
  const total = durationMs + staggerMs * count + 60;

  return new Promise((resolve) => {
    const frame = (now) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        landAll(slots); layer.remove(); resolve(); return;
      }
      const vh = window.innerHeight;
      let alive = 0;

      for (const it of items) {
        if (it.landed) continue;
        const t = Math.min(1, Math.max(0, (now - start - it.delay) / durationMs));
        const r = it.slot.getBoundingClientRect();
        const slotVisible = r.top < vh - 10;
        const tx = r.left + r.width / 2;
        const ty = slotVisible ? r.top + r.height / 2 : vh + it.size * 1.6;
        const fallDist = Math.max(1, ty - it.y0);

        let x;
        let y;
        let rot;
        if (t < fallShare) {
          const k = t / fallShare;
          y = it.y0 + fallDist * k * k;           // ускорение
          x = it.x0 + (tx - it.x0) * easeOut(k);  // снос к лунке
          rot = it.spin * k;
        } else {
          const k = (t - fallShare) / (1 - fallShare);
          const h = Math.min(6, fallDist * 0.012);
          y = ty - h * 4 * k * (1 - k);           // один затухающий отскок
          x = tx;
          rot = it.spin + 8 * Math.sin(k * Math.PI);
        }

        const half = it.size / 2;
        it.el.style.transform = `translate3d(${x - half}px, ${y - half * 1.375}px, 0) rotate(${rot}deg)`;

        if (t >= 1) {
          it.landed = true;
          it.slot.classList.add('is-landed');
          it.el.style.opacity = '0';
        } else {
          alive += 1;
        }
      }

      if (alive > 0 && now - start < total + 400) {
        requestAnimationFrame(frame);
      } else {
        items.forEach((it) => it.slot.classList.add('is-landed'));
        layer.remove();
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}
