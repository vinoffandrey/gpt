/**
 * TreeStage — сцена с деревом. Единый API, независимый от режима рендера:
 *
 *   stage.setStage(id)      — перейти на стадию (с анимацией перехода);
 *   stage.setProgress(0..1) — плавный прогресс внутри текущей стадии (необязательно);
 *   stage.dropLemons()      — финальная анимация падения лимонов (один раз).
 *
 * Режим ('placeholder' | 'video') и все пути к файлам — в ./tree-config.js.
 * Секции страницы про сцену ничего не знают: их связывает ./stageController.js.
 */
import { treeConfig } from './tree-config.js';
import { PlaceholderRenderer } from './renderers/placeholderRenderer.js';
import { VideoRenderer } from './renderers/videoRenderer.js';
import { dropLemons as runDrop, landAll, prepareSlots } from './lemonDrop.js';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export class TreeStage {
  /**
   * @param {HTMLElement} root — контейнер сцены ([data-tree-root])
   * @param {object} [config] — по умолчанию treeConfig
   */
  constructor(root, config = treeConfig) {
    this.root = root;
    this.config = config;
    this.ids = config.stages.map((s) => s.id);
    this.current = null;
    this.progress = 0;
    this.dropped = false;
    this.reduced = reducedMotionQuery.matches;

    this.root.classList.toggle('is-static', this.reduced);
    this.root.dataset.mode = config.mode;

    this.layer = document.createElement('div');
    this.layer.className = 'stage__layer';
    this.root.append(this.layer);

    this.caption = document.createElement('p');
    this.caption.className = 'stage__caption';
    this.caption.innerHTML = '<span class="stage__caption-num"></span><span class="stage__caption-text"></span>';
    this.root.append(this.caption);

    this.renderer = this.createRenderer();
    this.renderer.mount(this.layer);

    this.slots = [...document.querySelectorAll('[data-lemon-slot]')];
    prepareSlots(this.slots);

    const refreshMode = () => {
      this.reduced = reducedMotionQuery.matches;
      this.root.classList.toggle('is-static', this.reduced);
      if (this.config.mode === 'video') {
        this.renderer.destroy();
        this.layer.replaceChildren();
        this.renderer = this.createRenderer();
        this.renderer.mount(this.layer);
        if (this.current) this.renderer.setStage(this.current);
        if (this.dropped && this.current === 'drop') this.renderer.setLemonsHidden(true);
      }
    };
    reducedMotionQuery.addEventListener?.('change', refreshMode);
    this.mobileQuery = window.matchMedia(`(max-width: ${this.config.video.postersOnlyBelow - 1}px)`);
    this.mobileQuery.addEventListener?.('change', refreshMode);
  }

  createRenderer() {
    if (this.config.mode === 'video') {
      const narrow = window.matchMedia(`(max-width: ${this.config.video.postersOnlyBelow - 1}px)`).matches;
      const saveData = navigator.connection?.saveData === true;
      // Мобильные, экономия трафика и reduced-motion → только статичные posters
      const postersOnly = narrow || saveData || this.reduced;
      return new VideoRenderer(this.config, { postersOnly });
    }
    return new PlaceholderRenderer();
  }

  setStage(id) {
    if (!this.ids.includes(id) || id === this.current) return;
    this.current = id;
    this.root.dataset.stage = id;
    this.renderer.setStage(id);
    this.renderer.setLemonsHidden(this.dropped && id === 'drop');
    this.updateCaption(id);
    this.setProgress(0);
  }

  setProgress(value) {
    const p = Math.min(1, Math.max(0, Number(value) || 0));
    if (Math.abs(p - this.progress) < 0.004 && p !== 0) return;
    this.progress = p;
    if (!this.reduced) this.renderer.setProgress(p);
  }

  /** Падение запускается один раз и не блокирует скролл */
  dropLemons() {
    if (this.dropped) return Promise.resolve();
    this.dropped = true;

    if (this.reduced) {
      this.renderer.setLemonsHidden(true);
      this.root.classList.add('is-harvested');
      landAll(this.slots);
      return Promise.resolve();
    }

    const origins = this.renderer.getLemonOrigins();
    this.renderer.setLemonsHidden(true);
    this.root.classList.add('is-harvested');
    return runDrop(origins, this.slots, this.config.drop);
  }

  /** Без анимации: лимоны сразу в блоке кейсов (быстрый скролл, переход по якорю) */
  landLemons() {
    if (this.dropped) return;
    this.dropped = true;
    this.renderer.setLemonsHidden(true);
    this.root.classList.add('is-harvested');
    landAll(this.slots);
  }

  updateCaption(id) {
    const index = this.ids.indexOf(id);
    const stage = this.config.stages[index];
    const num = this.caption.querySelector('.stage__caption-num');
    const text = this.caption.querySelector('.stage__caption-text');
    this.caption.classList.add('is-changing');
    clearTimeout(this.captionTimer);
    this.captionTimer = setTimeout(() => {
      num.textContent = String(index + 1).padStart(2, '0');
      text.textContent = stage.label;
      this.caption.classList.remove('is-changing');
    }, this.reduced ? 0 : 220);
  }
}
