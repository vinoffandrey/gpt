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
      <a class="chip${item.more ? ' chip--more' : ''}" href="/services/?service=${esc(item.slug)}">
        <span class="chip__label">${esc(item.label)}${hint}</span>
        <span class="chip__arrow">${ARROW_SVG}</span>
      </a>
    </li>`;
}

function group(s) {
  return `
    <article class="service screen snap" id="service-${esc(s.id)}" data-tree-stage="${esc(s.stage)}" aria-labelledby="service-${esc(s.id)}-title">
      <details name="services">
        <summary id="service-${esc(s.id)}-title">${esc(s.title)}</summary>
        <ul class="chips">${s.items.filter(item=>!item.more).map(chip).join('')}</ul>
      </details>
    </article>`;
}

export function renderServices(root = document.querySelector('[data-services-root]')) {
  if (!root) return;
  root.innerHTML = services.map(group).join('');
}
