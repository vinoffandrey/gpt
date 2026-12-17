/**
 * Блок услуг: из src/data/services.js генерируются 4 подсекции-экрана.
 * Каждой подсекции проставляется data-tree-stage — дальше её подхватывает stageController.
 */
import { services } from '../data/services.js';
import { esc, ARROW_SVG } from '../core/dom.js';

function chip(item) {
  const hint = item.hint ? `<span class="chip__hint">${esc(item.hint)}</span>` : '';
  return `
    <li>
      <a class="chip${item.more ? ' chip--more' : ''}" href="/services/${esc(item.slug)}">
        <span class="chip__label">${esc(item.label)}${hint}</span>
        <span class="chip__arrow">${ARROW_SVG}</span>
      </a>
    </li>`;
}

function group(s) {
  return `
    <article class="service screen snap" id="service-${esc(s.id)}" data-tree-stage="${esc(s.stage)}" aria-labelledby="service-${esc(s.id)}-title">
      <div class="service__meta" data-reveal>
        <span class="service__num">${esc(s.num)}</span>
        <span class="service__rule" aria-hidden="true"></span>
        <span class="service__note">${esc(s.note)}</span>
      </div>
      <h3 class="service__title display" id="service-${esc(s.id)}-title" data-reveal>${esc(s.title)}</h3>
      <p class="service__tagline" data-reveal>${esc(s.tagline)}</p>
      <ul class="chips" data-reveal>${s.items.map(chip).join('')}</ul>
    </article>`;
}

export function renderServices(root = document.querySelector('[data-services-root]')) {
  if (!root) return;
  root.innerHTML = services.map(group).join('');
}
