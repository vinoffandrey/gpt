/**
 * Настройки сцены с деревом. Для смены режима и подключения видео меняйте ТОЛЬКО этот файл.
 *
 * ─── Как подключить видео ────────────────────────────────────────────────────────────
 * 1. Положите файлы в папку /videos (и постеры в /img) с именами из списка stages ниже.
 *    Рекомендации: MP4 H.264 (+ при желании WebM), без звука, 24–30 fps, 1080–1440 px по высоте,
 *    фон клипа строго #F4EFE6 (или с альфой в WebM VP9), чтобы сцена сливалась со страницей.
 *    Первый кадр transition-клипа = последний кадр idle текущей стадии,
 *    последний кадр transition-клипа = первый кадр idle следующей стадии.
 * 2. Поменяйте mode: 'placeholder' → mode: 'video'.
 * 3. Всё. Если какого-то файла нет или он не загрузился, сцена сама покажет poster,
 *    а если нет и постера — SVG-заглушку этой стадии.
 * ─────────────────────────────────────────────────────────────────────────────────────
 *
 * Поля стадии:
 *   id           — совпадает с data-tree-stage у секции;
 *   label        — подпись под сценой;
 *   idle         — зацикленный клип стадии;
 *   transitionIn — клип перехода ИЗ этой стадии В следующую (sprout → watering и т. д.).
 *                  Проигрывается только при движении вперёд на одну стадию.
 *                  У последней стадии — null;
 *   poster       — статичный кадр: показывается на мобильных, до загрузки видео и при ошибке.
 */
export const treeConfig = {
  /** 'placeholder' — SVG-дерево в коде; 'video' — клипы из /videos */
  mode: 'placeholder',

  stages: [
    { id: 'sprout',    label: 'Росток',          idle: 'videos/sprout-idle.mp4',    transitionIn: 'videos/sprout-to-watering.mp4',    poster: 'img/sprout.webp' },
    { id: 'watering',  label: 'Полив',           idle: 'videos/watering-idle.mp4',  transitionIn: 'videos/watering-to-growing.mp4',   poster: 'img/watering.webp' },
    { id: 'growing',   label: 'Молодое деревце', idle: 'videos/growing-idle.mp4',   transitionIn: 'videos/growing-to-branching.mp4',  poster: 'img/growing.webp' },
    { id: 'branching', label: 'Крона гуще',      idle: 'videos/branching-idle.mp4', transitionIn: 'videos/branching-to-blooming.mp4', poster: 'img/branching.webp' },
    { id: 'blooming',  label: 'Цветение',        idle: 'videos/blooming-idle.mp4',  transitionIn: 'videos/blooming-to-fruiting.mp4',  poster: 'img/blooming.webp' },
    { id: 'fruiting',  label: 'Урожай',          idle: 'videos/fruiting-idle.mp4',  transitionIn: 'videos/fruiting-to-drop.mp4',      poster: 'img/fruiting.webp' },
    { id: 'drop',      label: 'Сбор',            idle: 'videos/drop-idle.mp4',      transitionIn: null,                               poster: 'img/drop.webp' },
  ],

  video: {
    /** Длительность кроссфейда между слоями, мс (200–300) */
    crossfadeMs: 260,
    /** Сколько ждать готовности клипа, прежде чем показать poster/SVG, мс */
    loadTimeoutMs: 4000,
    /** На экранах уже этого значения в video-режиме показываются только posters */
    postersOnlyBelow: 1024,
    /** Точки, откуда в video-режиме «срываются» лимоны (доли ширины/высоты сцены) */
    dropOrigins: [
      [0.36, 0.38], [0.58, 0.30], [0.70, 0.46], [0.44, 0.52], [0.27, 0.47],
    ],
  },

  drop: {
    /** Длительность падения одного лимона, мс */
    durationMs: 1250,
    /** Разброс старта между лимонами, мс */
    staggerMs: 90,
  },
};
