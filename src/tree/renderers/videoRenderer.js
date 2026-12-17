/**
 * Режим video: два слоя <video> для кроссфейда без чёрных кадров.
 *
 * Логика:
 *  - на каждой стадии в цикле играет idle-клип;
 *  - шаг вперёд ровно на одну стадию → transitionIn текущей стадии, затем idle следующей;
 *  - прыжок через несколько стадий или шаг назад → сразу кроссфейд на idle нужной стадии;
 *  - новая смена стадии во время перехода отменяет его (токен) и ведёт сразу к цели;
 *  - transition текущей стадии заранее грузится в неактивный слой,
 *    idle следующей стадии прогревается отдельным невидимым <video>;
 *  - клип не загрузился → poster стадии; нет постера → SVG-заглушка;
 *  - на мобильных / при reduced-motion / save-data показываются только posters.
 */
import { PlaceholderRenderer } from './placeholderRenderer.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export class VideoRenderer {
  constructor(config, { postersOnly = false } = {}) {
    this.stages = config.stages;
    this.opts = config.video;
    this.postersOnly = postersOnly;
    this.current = null;
    this.token = 0;
    this.inTransition = false;
    this.failed = new Set();   // src, которые не загрузились: больше не пробуем
    this.warm = new Map();     // прогретые клипы
    this.fallback = null;      // SVG-заглушка, создаётся лениво
    this.fallbackActive = false;
  }

  mount(container) {
    this.container = container;
    container.style.setProperty('--crossfade', `${this.opts.crossfadeMs}ms`);

    this.poster = document.createElement('img');
    this.poster.className = 'stage__poster';
    this.poster.alt = '';
    this.poster.decoding = 'async';
    container.append(this.poster);

    if (!this.postersOnly) {
      this.layers = [this.createVideo(), this.createVideo()];
      this.active = 0;
      container.append(...this.layers);
    }
  }

  createVideo() {
    const v = document.createElement('video');
    v.className = 'stage__video';
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('preload', 'auto');
    v.setAttribute('disablepictureinpicture', '');
    return v;
  }

  stage(id) { return this.stages.find((s) => s.id === id); }
  index(id) { return this.stages.findIndex((s) => s.id === id); }

  /* ---------- API рендера ---------- */

  setStage(id) {
    if (id === this.current) return;
    const from = this.current;
    this.current = id;
    const token = ++this.token;
    if (this.postersOnly) this.showStill(id, token);
    else this.run(from, id, token);
  }

  setProgress(p) {
    if (this.fallbackActive) this.fallback.setProgress(p);
  }

  getLemonOrigins() {
    if (this.fallbackActive) return this.fallback.getLemonOrigins();
    const r = this.container.getBoundingClientRect();
    const size = Math.max(36, r.width * 0.07);
    return this.opts.dropOrigins.map(([fx, fy]) => ({ x: r.left + r.width * fx, y: r.top + r.height * fy, size }));
  }

  setLemonsHidden(hidden) {
    if (this.fallbackActive) this.fallback.setLemonsHidden(hidden);
  }

  /* ---------- сценарий смены стадии ---------- */

  async run(from, to, token) {
    const fromIdx = this.index(from);
    const toIdx = this.index(to);
    const fromStage = this.stage(from);
    const forwardOneStep = from !== null && toIdx === fromIdx + 1 && !this.inTransition;

    if (forwardOneStep && fromStage.transitionIn) {
      this.inTransition = true;
      const ok = await this.playClip(fromStage.transitionIn, { loop: false }, token);
      if (ok) await this.untilEnded(this.layers[this.active], token);
      this.inTransition = false;
      if (token !== this.token) return; // пользователь ушёл дальше — переход пропущен
    }
    await this.showIdle(to, token);
  }

  async showIdle(id, token) {
    const ok = await this.playClip(this.stage(id).idle, { loop: true }, token);
    if (token !== this.token) return;
    if (!ok) { this.showStill(id, token); return; }
    this.hideStill();
    this.preloadAfter(id);
  }
  /** Грузит клип в неактивный слой, запускает и делает кроссфейд. true — если всё получилось */
  async playClip(src, { loop }, token) {
    if (!src || this.failed.has(src)) return false;
    const next = this.layers[1 - this.active];
    const prev = this.layers[this.active];

    if (next.dataset.src !== src) {
      next.dataset.src = src;
      next.src = src;
    }
    next.loop = loop;
    try { next.currentTime = 0; } catch { /* метаданных ещё нет */ }

    const ready = await this.untilReady(next);
    if (token !== this.token) return false;
    if (!ready) {
      this.failed.add(src);
      next.removeAttribute('src');
      delete next.dataset.src;
      next.load();
      return false;
    }

    try {
      await next.play();
    } catch {
      this.failed.add(src);
      return false;
    }
    if (token !== this.token) { next.pause(); return false; }

    // Кроссфейд: новый слой проявляется поверх, старый гасится после фейда.
    // Старый кадр остаётся под новым всё время фейда — чёрных кадров нет.
    next.style.zIndex = '2';
    prev.style.zIndex = '1';
    next.classList.add('is-active');
    this.active = 1 - this.active;
    setTimeout(() => {
      if (this.layers[this.active] !== prev) {
        prev.classList.remove('is-active');
        prev.pause();
      }
    }, this.opts.crossfadeMs + 40);
    return true;
  }

  untilReady(video) {
    if (video.readyState >= 3) return Promise.resolve(true);
    return new Promise((resolve) => {
      const done = (ok) => {
        clearTimeout(timer);
        video.removeEventListener('canplay', onReady);
        video.removeEventListener('error', onError);
        resolve(ok);
      };
      const onReady = () => done(true);
      const onError = () => done(false);
      const timer = setTimeout(() => done(video.readyState >= 3), this.opts.loadTimeoutMs);
      video.addEventListener('canplay', onReady);
      video.addEventListener('error', onError);
    });
  }

  untilEnded(video, token) {
    return new Promise((resolve) => {
      const check = () => {
        if (token !== this.token || video.ended) { cleanup(); resolve(); }
      };
      const cleanup = () => { clearInterval(poll); video.removeEventListener('ended', check); };
      video.addEventListener('ended', check);
      const poll = setInterval(check, 120); // реагируем на отмену, не дожидаясь конца клипа
    });
  }

  /** Заранее грузим то, что понадобится дальше */
  preloadAfter(id) {
    const i = this.index(id);
    const stage = this.stages[i];
    const nextStage = this.stages[i + 1];
    if (stage.transitionIn && !this.failed.has(stage.transitionIn)) {
      setTimeout(() => {
        if (this.current !== id || this.inTransition) return;
        const spare = this.layers[1 - this.active];
        if (spare.dataset.src !== stage.transitionIn) {
          spare.dataset.src = stage.transitionIn;
          spare.src = stage.transitionIn;
          spare.load();
        }
      }, this.opts.crossfadeMs + 80);
    }
    if (nextStage?.idle) this.warmUp(nextStage.idle);
  }

  warmUp(src) {
    if (this.warm.has(src) || this.failed.has(src)) return;
    const v = this.createVideo();
    v.addEventListener('error', () => this.failed.add(src), { once: true });
    v.src = src;
    this.warm.set(src, v);
  }

  /* ---------- постер и SVG-заглушка ---------- */

  async showStill(id, token) {
    const stage = this.stage(id);
    const ok = Boolean(stage.poster) && !this.failed.has(stage.poster) && await this.loadImage(stage.poster);
    if (token !== this.token) return;

    if (ok) {
      this.useFallback(false);
      if (this.poster.getAttribute('src') && this.poster.getAttribute('src') !== stage.poster) {
        this.poster.classList.remove('is-visible');
        await wait(this.opts.crossfadeMs);
        if (token !== this.token) return;
      }
      this.poster.src = stage.poster;
      this.poster.classList.add('is-visible');
    } else {
      if (stage.poster) this.failed.add(stage.poster);
      this.poster.classList.remove('is-visible');
      this.useFallback(true);
      this.fallback.setStage(id);
    }
    this.layers?.forEach((v) => { v.classList.remove('is-active'); v.pause(); });
  }

  hideStill() {
    this.poster.classList.remove('is-visible');
    this.useFallback(false);
  }

  useFallback(on) {
    if (on && !this.fallback) {
      this.fallback = new PlaceholderRenderer();
      this.fallback.mount(this.container);
    }
    this.fallbackActive = on;
    if (this.fallback) this.fallback.el.style.display = on ? '' : 'none';
  }

  loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = src;
    });
  }
}
