/**
 * Режим placeholder: SVG-дерево, нарисованное в коде.
 * Стадии накопительные: на стадии N у <svg> стоят классы s0 … sN,
 * поэтому при быстром пролистывании всё нужное просто дорастает одновременно.
 */
import { buildTreeSvg, STAGE_INDEX } from './svgTree.js';

export class PlaceholderRenderer {
  constructor() {
    this.el = null;
    this.svg = null;
  }

  mount(container) {
    container.insertAdjacentHTML('beforeend', buildTreeSvg());
    this.svg = container.lastElementChild;
    this.el = this.svg;
  }

  setStage(id) {
    const index = STAGE_INDEX[id] ?? 0;
    const cls = ['tree'];
    // Стадия drop визуально = дерево с плодами (s5), лимоны срываются отдельно
    const upTo = Math.min(index, 5);
    for (let i = 0; i <= upTo; i += 1) cls.push(`s${i}`);
    if (index >= 6) cls.push('s6');
    if (this.svg.classList.contains('is-dropped') && index >= 6) cls.push('is-dropped');
    this.svg.setAttribute('class', cls.join(' '));
    this.svg.dataset.stage = id;
  }

  setProgress(p) {
    this.svg.style.setProperty('--p', p.toFixed(3));
  }

  /** Экранные координаты лимонов на дереве: откуда начинается падение */
  getLemonOrigins() {
    return [...this.svg.querySelectorAll('[data-lemon]')].map((lemon) => {
      const anchor = lemon.parentNode; // внешняя <g> с translate/rotate
      const ctm = anchor.getScreenCTM();
      if (!ctm) return null;
      const center = new DOMPoint(0, 32).matrixTransform(ctm);
      const scale = Math.hypot(ctm.a, ctm.b);
      return { x: center.x, y: center.y, size: 60 * scale };
    }).filter(Boolean);
  }

  setLemonsHidden(hidden) {
    this.svg.classList.toggle('is-dropped', hidden);
  }
}
