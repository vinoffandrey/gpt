/**
 * Кейсы: горизонтальная лента с drag-скроллом мышью, нативной прокруткой тачем/тачпадом,
 * кнопками и стрелками клавиатуры. Фильтр по направлению (aria-pressed).
 * Карточки разного размера: каждая третья — широкая, ритм не «3 одинаковые карточки».
 * Данные — src/data/cases.js.
 */
import { cases } from '../data/cases.js';
import { directions } from '../data/services.js';
import { esc, ARROW_SVG } from '../core/dom.js';

const scrollBehavior = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

const dirLabel = Object.fromEntries(directions.map((d) => [d.id, d.label]));

function card(c, i) {
  const size = i % 3 === 0 ? 'case--wide' : i % 3 === 1 ? 'case--tall' : 'case--base';
  const tags = c.services.map((s) => `<li>${esc(dirLabel[s] || s)}</li>`).join('');
  return `
    <article class="case ${size}" data-services="${esc(c.services.join(' '))}">
      <a class="case__link" href="${esc(c.url)}" target="_blank" rel="noopener" draggable="false">
        <figure class="case__media">
          <img src="${esc(c.image)}" alt="Превью проекта «${esc(c.title)}»" loading="lazy" decoding="async" draggable="false" referrerpolicy="no-referrer">
          <span class="case__media-fallback" aria-hidden="true">${esc(c.title.charAt(0))}</span>
        </figure>
        <div class="case__body">
          <p class="case__metric"><span class="case__value">${esc(c.metric.value)}</span><span class="case__label">${esc(c.metric.label)}</span></p>
          <h3 class="case__title">${esc(c.title)}</h3>
          <p class="case__niche">${esc(c.niche)}</p>
          <p class="case__summary">${esc(c.summary)}</p>
          <ul class="case__tags" aria-label="Направления">${tags}</ul>
          <span class="case__more">Читать кейс ${ARROW_SVG}<span class="visually-hidden"> (откроется в новой вкладке)</span></span>
        </div>
      </a>
    </article>`;
}

export function initCases() {
  const track = document.querySelector('[data-cases-track]');
  const filterRoot = document.querySelector('[data-cases-filter]');
  const empty = document.querySelector('[data-cases-empty]');
  if (!track) return;

  track.innerHTML = cases.map(card).join('');
  track.setAttribute('data-native-scroll', '');

  // Битая картинка → аккуратная заглушка с буквой
  track.querySelectorAll('.case__media img').forEach((img) => {
    const fail = () => img.closest('.case__media').classList.add('is-broken');
    img.addEventListener('error', fail, { once: true });
    if (img.complete && img.naturalWidth === 0) fail();
  });

  /* ---------- фильтр ---------- */
  filterRoot.innerHTML = directions.map((d, i) => `
    <button class="filter__btn" type="button" data-filter="${d.id}" aria-pressed="${i === 0}">${esc(d.label)}</button>`).join('');

  filterRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    const f = btn.dataset.filter;
    filterRoot.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    let shown = 0;
    track.querySelectorAll('.case').forEach((el) => {
      const ok = f === 'all' || el.dataset.services.split(' ').includes(f);
      el.hidden = !ok;
      if (ok) shown += 1;
    });
    empty.hidden = shown > 0;
    track.hidden = shown === 0;
    track.scrollTo({ left: 0, behavior: scrollBehavior() });
    updateNav();
  });

  /* ---------- кнопки и клавиатура ---------- */
  const prev = document.querySelector('[data-cases-prev]');
  const next = document.querySelector('[data-cases-next]');
  const step = () => Math.max(280, track.clientWidth * 0.7);
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: scrollBehavior() }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: scrollBehavior() }));
  track.addEventListener('keydown', (e) => {
    if (e.target !== track) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior: scrollBehavior() }); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior: scrollBehavior() }); }
  });

  function updateNav() {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.hidden || track.scrollLeft >= max;
  }
  track.addEventListener('scroll', () => requestAnimationFrame(updateNav), { passive: true });
  window.addEventListener('resize', updateNav);
  updateNav();

  /* ---------- drag мышью (тач и тачпад — нативно) ---------- */
  let down = false;
  let moved = false;
  let startX = 0;
  let startLeft = 0;

  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true;
    moved = false;
    startX = e.clientX;
    startLeft = track.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      track.classList.add('is-dragging');
    }
    if (moved) track.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    track.classList.remove('is-dragging');
  });
  const cancelDrag = () => { down = false; moved = false; track.classList.remove('is-dragging'); };
  window.addEventListener('pointercancel', cancelDrag);
  window.addEventListener('blur', cancelDrag);
  // После перетаскивания клик по карточке не должен открывать ссылку
  track.addEventListener('click', (e) => {
    if (moved) { e.preventDefault(); moved = false; }
  }, true);
}
