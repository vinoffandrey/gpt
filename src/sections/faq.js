/**
 * Аккордеон FAQ: <button aria-expanded> + region, анимация высоты через grid-template-rows
 * (без JS-замеров). Стрелки вверх/вниз, Home/End переводят фокус между вопросами.
 */
import { faq } from '../data/faq.js';
import { esc } from '../core/dom.js';

export function renderFaq(root = document.querySelector('[data-faq-root]')) {
  if (!root) return;

  root.innerHTML = faq.map((item, i) => `
    <div class="acc-item" data-reveal>
      <h3 class="acc-item__head">
        <button class="acc-item__btn" type="button" id="faq-btn-${i}" aria-expanded="false" aria-controls="faq-panel-${i}">
          <span class="acc-item__num">${String(i + 1).padStart(2, '0')}</span>
          <span class="acc-item__q">${esc(item.q)}</span>
          <span class="acc-item__icon" aria-hidden="true"></span>
        </button>
      </h3>
      <div class="acc-item__panel" id="faq-panel-${i}" role="region" aria-labelledby="faq-btn-${i}">
        <div class="acc-item__inner"><p>${esc(item.a)}</p></div>
      </div>
    </div>`).join('');

  const buttons = [...root.querySelectorAll('.acc-item__btn')];
  const panels = [...root.querySelectorAll('.acc-item__panel')];
  // Закрытые панели убираем из таб-порядка и дерева доступности
  panels.forEach((p) => { p.inert = true; });

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('.acc-item__btn');
    if (!btn) return;
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    panel.inert = !open;
    btn.closest('.acc-item').classList.toggle('is-open', open);
  });

  root.addEventListener('keydown', (e) => {
    const i = buttons.indexOf(document.activeElement);
    if (i < 0) return;
    const map = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    buttons[(map[e.key] + buttons.length) % buttons.length].focus();
  });
}
