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

const symbols=[
 'M3 4h18v16H3z M3 9h18 M6 6.5h.2 M9 6.5h.2 M7 13h4v4H7z M14 13h4 M14 17h3',
 'M3 10v5h5l12 5V4L8 10z M8 10v5 M5 15l2 6h3l-2-6 M20 10q4 2.5 0 5',
 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6 M6 11l3-3 2 2 3-3',
 'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 21v-2q0-4 8-4t8 4v2 M18 6v6 M15 9h6'
];
function group(s,i) {
  return `
    <article class="service screen snap" data-reveal id="service-${esc(s.id)}" data-tree-stage="${esc(s.stage)}" aria-labelledby="service-${esc(s.id)}-title">
      <details name="services" ${i===0?"open":""}>
        <summary id="service-${esc(s.id)}-title"><svg class="service-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[i]}"/></svg><span>${esc(s.title)}</span></summary>
        <p class="service-intro">${esc(s.tagline)}</p>
        <ul class="chips">${s.items.filter(item=>!item.more).map(chip).join('')}</ul>
      </details>
    </article>`;
}

export function renderServices(root = document.querySelector('[data-services-root]')) {
  if (!root) return;
  root.innerHTML = services.map(group).join('');
}
