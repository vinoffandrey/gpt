/** Два видимых слоя, отменяемые переходы и всегда доступный SVG-фолбэк.
 * transitionIn в конфиге — переход ИЗ указанной стадии В следующую.
 * Положите клипы в /videos, постеры в /img и смените mode в tree-config.js.
 */
import { PlaceholderRenderer } from './placeholderRenderer.js';

export class VideoRenderer {
  constructor(config, { postersOnly = false } = {}) {
    this.stages = config.stages;
    this.opts = config.video;
    this.postersOnly = postersOnly;
    this.current = null;
    this.active = 0;
    this.failed = new Set();
    this.inTransition = false;
    this.hiddenLemons = false;
  }

  mount(container) {
    this.container = container;
    container.style.setProperty('--crossfade', `${this.opts.crossfadeMs}ms`);
    this.fallback = new PlaceholderRenderer();
    this.fallback.mount(container);
    this.fallbackActive = true;
    this.poster = document.createElement('img');
    this.poster.className = 'stage__poster';
    this.poster.alt = '';
    container.append(this.poster);
    this.layers = this.postersOnly ? [] : [this.createVideo(), this.createVideo()];
    container.append(...this.layers);
  }

  createVideo() {
    const video = document.createElement('video');
    video.className = 'stage__video';
    video.muted = video.defaultMuted = video.playsInline = true;
    video.preload = 'auto';
    for (const attr of ['muted', 'playsinline', 'disablepictureinpicture']) video.setAttribute(attr, '');
    return video;
  }

  setStage(id) {
    const target = this.stages.find(s => s.id === id);
    if (!target || id === this.current) return;
    const from = this.stages.findIndex(s => s.id === this.current);
    const to = this.stages.indexOf(target);
    const adjacent = from >= 0 && to === from + 1 && !this.busy;
    this.controller?.abort();
    this.controller = new AbortController();
    const signal = this.controller.signal;
    this.current = id;
    this.inTransition = false;
    this.busy = true;
    this.fallback.setStage(id);
    this.fallback.setLemonsHidden(this.hiddenLemons && id === 'drop');
    this.ready = this.run(target, adjacent ? this.stages[from].transitionIn : null, signal)
      .catch(() => { if (!signal.aborted) this.showFallback(); })
      .finally(() => { if (!signal.aborted) { this.busy = false; this.inTransition = false; } });
  }

  async run(stage, transition, signal) {
    if (this.postersOnly) { await this.showStill(stage, signal); return; }
    if (transition) {
      this.inTransition = true;
      if (await this.playClip(transition, false, signal)) await this.waitEnded(this.layers[this.active], signal);
      if (signal.aborted) return;
      this.inTransition = false;
    }
    const ok = await this.playClip(stage.idle, true, signal);
    if (signal.aborted) return;
    if (!ok) await this.showStill(stage, signal);
    else this.preloadAfter(stage, signal);
  }

  async playClip(src, loop, signal) {
    if (!src || this.failed.has(src) || signal.aborted) return false;
    const nextIndex = 1 - this.active;
    const next = this.layers[nextIndex];
    const prev = this.layers[this.active];
    next.pause();
    next.classList.remove('is-active');
    next.src = src;
    next.loop = loop;
    const loaded = await this.waitMedia(next, ['canplay'], signal, this.opts.loadTimeoutMs, () => next.readyState >= 3);
    if (signal.aborted) return false;
    if (!loaded) { this.failed.add(src); return false; }
    try {
      // play() тоже может зависнуть; сигнал отменяет ожидание при быстрой прокрутке.
      const played = await this.bounded(next.play(), signal);
      if (!played || signal.aborted) return false;
    } catch { if (!signal.aborted) this.failed.add(src); return false; }
    if (signal.aborted) return false;
    // Новый кадр готов, старый остаётся под ним до конца кроссфейда.
    next.style.zIndex = '2';
    prev.style.zIndex = '1';
    next.classList.add('is-active');
    this.active = nextIndex;
    await this.delay(this.opts.crossfadeMs, signal);
    if (signal.aborted) return false;
    prev.classList.remove('is-active');
    prev.pause();
    this.poster.classList.remove('is-visible');
    this.useFallback(false);
    return true;
  }

  bounded(promise, signal) {
    return new Promise(resolve => {
      let done = false;
      const finish = value => { if (done) return; done = true; clearTimeout(timer); signal.removeEventListener('abort', abort); resolve(value); };
      const abort = () => finish(false);
      const timer = setTimeout(abort, this.opts.loadTimeoutMs);
      signal.addEventListener('abort', abort, { once: true });
      Promise.resolve(promise).then(() => finish(!signal.aborted), () => finish(false));
      if (signal.aborted) abort();
    });
  }

  waitMedia(media, events, signal, timeout, ready = () => false) {
    if (signal.aborted) return Promise.resolve(false);
    if (ready()) return Promise.resolve(true);
    return new Promise(resolve => {
      const finish = ok => {
        clearTimeout(timer);
        events.forEach(name => media.removeEventListener(name, success));
        media.removeEventListener('error', fail);
        signal.removeEventListener('abort', fail);
        resolve(ok);
      };
      const success = () => finish(true);
      const fail = () => finish(false);
      const timer = setTimeout(fail, timeout);
      events.forEach(name => media.addEventListener(name, success, { once: true }));
      media.addEventListener('error', fail, { once: true });
      signal.addEventListener('abort', fail, { once: true });
    });
  }

  waitEnded(video, signal) {
    const duration = Number.isFinite(video.duration) ? video.duration * 1000 + 1500 : 15000;
    return this.waitMedia(video, ['ended'], signal, Math.min(duration, 60000), () => video.ended);
  }

  delay(ms, signal) {
    if (signal.aborted) return Promise.resolve();
    return new Promise(resolve => {
      const finish = () => { clearTimeout(timer); signal.removeEventListener('abort', finish); resolve(); };
      const timer = setTimeout(finish, ms);
      signal.addEventListener('abort', finish, { once: true });
    });
  }

  async showStill(stage, signal) {
    // Не оставляем старую стадию или пустой экран на время загрузки постера.
    this.showFallback();
    if (!stage.poster || this.failed.has(stage.poster)) return;
    const image = new Image();
    const loading = this.waitMedia(image, ['load'], signal, this.opts.loadTimeoutMs);
    image.src = stage.poster;
    const loaded = await loading;
    if (signal.aborted) return;
    if (!loaded) { this.failed.add(stage.poster); return; }
    this.poster.src = stage.poster;
    this.poster.classList.add('is-visible');
    await this.delay(this.opts.crossfadeMs, signal);
    if (!signal.aborted) this.useFallback(false);
  }

  showFallback() {
    this.poster.classList.remove('is-visible');
    this.layers.forEach(v => { v.pause(); v.classList.remove('is-active'); });
    this.useFallback(true);
  }

  useFallback(on) {
    this.fallbackActive = on;
    this.fallback.el.style.opacity = on ? '1' : '0';
  }

  preloadAfter(stage, signal) {
    if (signal.aborted || this.postersOnly) return;
    // Один отдельный preloader не меняет ни один из двух видимых слоёв.
    const src = stage.transitionIn || this.stages[this.stages.indexOf(stage) + 1]?.idle;
    if (!src || this.failed.has(src)) return;
    this.preloader ??= this.createVideo();
    this.preloader.src = src;
  }

  setProgress(progress) { if (this.fallbackActive) this.fallback.setProgress(progress); }
  setLemonsHidden(hidden) { this.hiddenLemons = hidden; this.fallback.setLemonsHidden(hidden); }
  getLemonOrigins() {
    if (this.fallbackActive) return this.fallback.getLemonOrigins();
    const r = this.container.getBoundingClientRect();
    return this.opts.dropOrigins.map(([x, y]) => ({ x: r.left + r.width * x, y: r.top + r.height * y, size: Math.max(36, r.width * .07) }));
  }
  destroy() {
    this.controller?.abort();
    [...this.layers, this.preloader].filter(Boolean).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
  }
}
