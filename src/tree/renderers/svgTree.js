/**
 * Генерация SVG-заглушки дерева (режим placeholder).
 * Горшок, стебель, ствол, ветки, листья, цветы и лимоны — отдельные группы.
 * Каждый растущий элемент помечен data-s="<номер стадии>", на которой он появляется:
 * 0 sprout, 1 watering, 2 growing, 3 branching, 4 blooming, 5 fruiting.
 * Ветки растут через stroke-dashoffset (pathLength=1), листья/цветы/лимоны — scale + opacity.
 * Вся анимация — в styles/tree.css, здесь только геометрия.
 */

const VIEW_W = 600;
const VIEW_H = 960;

/** Ствол: кубическая кривая от земли в горшке до макушки */
const TRUNK = [[300, 752], [292, 600], [318, 420], [300, 250]];

/**
 * Ветки. from: [опора, t] — точка на стволе ('trunk') или на другой ветке.
 * Ствол виден на стадии 2 примерно до t≈.56, на стадии 3 — до t≈.83, на стадии 4 целиком.
 */
const BRANCHES = [
  { id: 'b1',  from: ['trunk', 0.26], c1: [270, 610], c2: [240, 590], end: [212, 548], s: 2 },
  { id: 'b2',  from: ['trunk', 0.36], c1: [330, 575], c2: [362, 548], end: [394, 512], s: 2 },
  { id: 'b3',  from: ['trunk', 0.52], c1: [262, 505], c2: [215, 478], end: [158, 452], s: 3 },
  { id: 'b4',  from: ['trunk', 0.62], c1: [345, 452], c2: [392, 428], end: [442, 404], s: 3 },
  { id: 'b5',  from: ['b1', 0.7],     c1: [210, 545], c2: [198, 518], end: [190, 488], s: 3, thin: true },
  { id: 'b10', from: ['b2', 0.72],    c1: [392, 505], c2: [410, 492], end: [430, 470], s: 3, thin: true },
  { id: 'b6',  from: ['trunk', 0.8],  c1: [276, 348], c2: [248, 318], end: [220, 288], s: 4 },
  { id: 'b7',  from: ['trunk', 0.88], c1: [322, 302], c2: [348, 278], end: [378, 250], s: 4 },
  { id: 'b8',  from: ['b4', 0.75],    c1: [440, 388], c2: [458, 365], end: [472, 336], s: 4, thin: true },
  { id: 'b9',  from: ['b3', 0.7],     c1: [160, 430], c2: [140, 410], end: [122, 384], s: 4, thin: true },
];

/** Листья: [опора, t, сторона (-1 / 1 / 0 — по касательной), стадия, масштаб] */
const LEAVES = [
  // молодое деревце
  ['trunk', 0.47, -1, 2, 0.9], ['trunk', 0.53, 1, 2, 1], ['trunk', 0.56, 0, 2, 0.9],
  ['b1', 0.45, 1, 2, 0.9], ['b1', 0.75, -1, 2, 1], ['b1', 1, 0, 2, 1.1], ['b1', 0.95, 1, 2, 0.85],
  ['b2', 0.5, -1, 2, 0.9], ['b2', 0.78, 1, 2, 1], ['b2', 1, 0, 2, 1.1], ['b2', 0.92, -1, 2, 0.85],
  // крона гуще
  ['b1', 0.3, -1, 3, 0.8], ['b1', 0.6, 1, 3, 0.9], ['b2', 0.32, 1, 3, 0.8], ['b2', 0.62, -1, 3, 0.95],
  ['b3', 0.45, 1, 3, 0.95], ['b3', 0.7, -1, 3, 1], ['b3', 1, 0, 3, 1.15], ['b3', 0.88, 1, 3, 0.9],
  ['b4', 0.45, -1, 3, 0.95], ['b4', 0.7, 1, 3, 1], ['b4', 1, 0, 3, 1.15], ['b4', 0.88, -1, 3, 0.9],
  ['b5', 0.6, 1, 3, 0.8], ['b5', 1, 0, 3, 0.95], ['b10', 0.6, -1, 3, 0.8], ['b10', 1, 0, 3, 0.95],
  ['trunk', 0.7, 1, 3, 0.9], ['trunk', 0.76, -1, 3, 0.95], ['trunk', 0.81, 0, 3, 0.9],
  // цветение: макушка и мелкие ветки
  ['b6', 0.5, 1, 4, 0.95], ['b6', 0.8, -1, 4, 1], ['b6', 1, 0, 4, 1.1],
  ['b7', 0.5, -1, 4, 0.95], ['b7', 0.8, 1, 4, 1], ['b7', 1, 0, 4, 1.1],
  ['b8', 0.6, -1, 4, 0.85], ['b8', 1, 0, 4, 1], ['b9', 0.6, 1, 4, 0.85], ['b9', 1, 0, 4, 1],
  ['trunk', 0.93, 1, 4, 0.95], ['trunk', 0.97, -1, 4, 0.95], ['trunk', 1, 0, 4, 1.1],
  ['b3', 0.25, -1, 4, 0.8], ['b4', 0.25, 1, 4, 0.8],
];

/** Цветы: [опора, t, сдвиг x, сдвиг y, оставить на стадии плодов] */
const FLOWERS = [
  ['b1', 0.88, -6, -14, false], ['b2', 0.86, 8, -14, true], ['b3', 0.82, -4, -16, false],
  ['b4', 0.8, 6, -16, false], ['b5', 0.9, -12, -4, false], ['b10', 0.85, 10, -8, true],
  ['b6', 0.7, -12, -8, false], ['b7', 0.68, 12, -8, false], ['b8', 0.8, 12, -4, false],
  ['b9', 0.75, -12, -4, true], ['trunk', 0.9, 14, 0, false], ['trunk', 0.98, -14, -10, false],
];

/** Лимоны: [опора, t, наклон] — висят вниз от ветки */
const LEMONS = [
  ['b1', 0.82, 6], ['b2', 0.74, -5], ['b3', 0.78, 8], ['b4', 0.66, -7], ['b6', 0.62, 4],
];

/** Рисунок лимона: точка 0 0 — место крепления плодоножки */
const LEMON_MARKUP = `
  <path d="M0 0 L0 9" stroke="#4E6A2C" stroke-width="2.4" stroke-linecap="round" />
  <path d="M1 5 C7 -1 15 -1 19 2 C15 7 7 8 1 5 Z" fill="#7A9A3E" />
  <path d="M0 9 C12 9 19 21 18 33 C17 45 9 54 0 56 C-9 54 -17 45 -18 33 C-19 21 -12 9 0 9 Z" fill="#F2C94C" />
  <path d="M-3 55 Q0 61 3 55" fill="#E2B33A" />
  <path d="M8 16 C14 24 15 36 11 46" fill="none" stroke="#D9A92A" stroke-width="2" stroke-linecap="round" opacity=".55" />
  <ellipse cx="-7" cy="24" rx="4" ry="7" fill="#FFF3C2" opacity=".75" transform="rotate(18 -7 24)" />`;

/* ---------- геометрия ---------- */

function bez(p, t) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [
    a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0],
    a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1],
  ];
}

function bezAngle(p, t) {
  const u = 1 - t;
  const dx = 3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]);
  const dy = 3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

const r1 = (n) => Math.round(n * 10) / 10;
const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;
const pathD = (p) => `M${pt(p[0])} C${pt(p[1])} ${pt(p[2])} ${pt(p[3])}`;

function resolveCurves() {
  const curves = { trunk: TRUNK };
  for (const b of BRANCHES) {
    curves[b.id] = [bez(curves[b.from[0]], b.from[1]), b.c1, b.c2, b.end];
  }
  return curves;
}
/* ---------- разметка ---------- */

function defs() {
  const petals = [0, 72, 144, 216, 288]
    .map((a) => `<ellipse cx="0" cy="-7" rx="5" ry="8" transform="rotate(${a})" fill="#FFFCF4" stroke="#E2D8C2" stroke-width=".8" />`)
    .join('');
  return `
  <defs>
    <g id="tl-leaf">
      <path d="M0 0 C9 -11 30 -13 44 0 C30 13 9 11 0 0 Z" />
      <path d="M3 0 L37 0" fill="none" stroke="#F4EFE6" stroke-opacity=".3" stroke-width="1.4" stroke-linecap="round" />
    </g>
    <g id="tl-flower">${petals}<circle r="3.4" fill="#F2C94C" /></g>
  </defs>`;
}

/** Задняя часть горшка: земля. Рисуется до растения */
function potBack() {
  return `
  <g class="t-pot-back">
    <ellipse cx="300" cy="742" rx="94" ry="9" fill="#4A3A2A" />
    <ellipse cx="280" cy="739" rx="34" ry="3" fill="#5C4A36" />
  </g>`;
}

/** Передняя часть горшка: обод и корпус. Рисуется поверх основания стебля */
function potFront() {
  return `
  <g class="t-pot">
    <path d="M214 772 L386 772 L368 888 Q366 894 360 894 L240 894 Q234 894 232 888 Z" fill="#B9774F" />
    <path d="M216 780 L262 772 L252 894 L240 894 Q234 894 232 888 Z" fill="#A4653F" opacity=".5" />
    <path d="M352 772 L386 772 L368 888 Q366 894 360 894 L356 894 Z" fill="#CB8A62" opacity=".45" />
    <rect x="200" y="744" width="200" height="32" rx="5" fill="#C98458" />
    <rect x="200" y="768" width="200" height="8" fill="#A4653F" opacity=".5" />
    <path d="M214 752 L386 752" stroke="#D99B70" stroke-width="2" opacity=".6" />
  </g>`;
}

function wateringCan() {
  return `
  <g class="t-can">
    <path d="M118 548 C116 512 170 504 180 540" fill="none" stroke="#2E4A2A" stroke-width="7" stroke-linecap="round" />
    <path d="M104 554 L184 544 Q190 543 191 550 L198 616 Q199 623 192 624 L120 632 Q113 633 112 626 Z" fill="#2E4A2A" />
    <path d="M110 576 L192 566" stroke="#7A9A3E" stroke-width="4" />
    <path d="M190 594 L244 616" stroke="#2E4A2A" stroke-width="9" stroke-linecap="round" />
    <ellipse cx="248" cy="618" rx="6" ry="9" fill="#22381F" transform="rotate(-24 248 618)" />
    <g fill="#8DB4C9">
      <ellipse class="t-drop" style="--d:0ms"   cx="250" cy="628" rx="2.6" ry="4.2" />
      <ellipse class="t-drop" style="--d:360ms" cx="244" cy="630" rx="2.4" ry="4" />
      <ellipse class="t-drop" style="--d:720ms" cx="255" cy="626" rx="2.2" ry="3.8" />
    </g>
  </g>`;
}

/**
 * Внешняя группа задаёт точку крепления и поворот (статично),
 * внутренняя (.t-leaf / .t-flower / .t-lemon) анимируется из своей точки 0 0.
 */
function place({ x, y, angle = 0, scale = 1, cls, stage, delay = 0, inner, attrs = '' }) {
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(angle)}) scale(${scale})">`
    + `<g class="${cls}" data-s="${stage}" style="--d:${delay}ms"${attrs}>${inner}</g></g>`;
}

const leafUse = (fill) => `<use href="#tl-leaf" fill="${fill}" />`;

function sprout() {
  // Стебель ростка: на стадии 0 виден наполовину, на стадии 1 (полив) целиком
  const leaves = [
    { x: 300, y: 690, angle: -158, scale: 0.7, stage: 0, delay: 60, fill: '#7A9A3E' },
    { x: 300, y: 690, angle: -22, scale: 0.7, stage: 0, delay: 140, fill: '#5E7F2E' },
    { x: 301, y: 618, angle: -16, scale: 0.62, stage: 1, delay: 300, fill: '#7A9A3E' },
    { x: 300, y: 566, angle: -140, scale: 0.95, stage: 1, delay: 480, fill: '#5E7F2E' },
    { x: 300, y: 566, angle: -42, scale: 0.95, stage: 1, delay: 580, fill: '#7A9A3E' },
  ];
  return `
  <path class="t-stem" pathLength="1" d="M300 752 C296 700 306 640 300 562" />
  ${leaves.map((l) => place({ ...l, cls: 't-leaf t-seedling', inner: leafUse(l.fill) })).join('')}`;
}

export function buildTreeSvg() {
  const curves = resolveCurves();
  const counters = { 2: 0, 3: 0, 4: 0, 5: 0 };
  const nextDelay = (s, step) => Math.min(250 + counters[s]++ * step, 1200);

  const branches = BRANCHES.map((b) => {
    const delay = b.from[0] === 'trunk' ? 120 : 380;
    return `<path class="t-branch${b.thin ? ' is-thin' : ''}" data-s="${b.s}" pathLength="1" style="--d:${delay}ms" d="${pathD(curves[b.id])}" />`;
  }).join('');

  const leaves = LEAVES.map(([on, t, side, stage, scale], i) => {
    const [x, y] = bez(curves[on], t);
    let angle = side === 0 ? bezAngle(curves[on], t) : bezAngle(curves[on], t) + side * 58;
    if (on === 'trunk' && side !== 0) angle = -90 + side * 62; // со ствола листья смотрят вбок
    const fill = i % 3 === 0 ? '#5E7F2E' : '#7A9A3E';
    return place({ x, y, angle, scale, cls: 't-leaf', stage, delay: nextDelay(stage, 34), inner: leafUse(fill) });
  }).join('');

  const flowers = FLOWERS.map(([on, t, dx, dy, keep]) => {
    const [x, y] = bez(curves[on], t);
    return place({
      x: x + dx, y: y + dy, cls: 't-flower', stage: 4, delay: nextDelay(4, 60),
      inner: '<use href="#tl-flower" />', attrs: keep ? ' data-keep' : '',
    });
  }).join('');

  const lemons = LEMONS.map(([on, t, tilt]) => {
    const [x, y] = bez(curves[on], t);
    return place({ x, y, angle: tilt, cls: 't-lemon', stage: 5, delay: nextDelay(5, 120), inner: LEMON_MARKUP, attrs: ' data-lemon' });
  }).join('');

  return `
<svg class="tree" viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
  ${defs()}
  <ellipse cx="300" cy="900" rx="134" ry="9" fill="#2E4A2A" opacity=".1" />
  ${wateringCan()}
  <g class="t-sway">
    ${potBack()}
    <g class="t-plant">
      ${sprout()}
      <path class="t-trunk" pathLength="1" d="${pathD(TRUNK)}" />
      <g class="t-branches">${branches}</g>
      <g class="t-leaves">${leaves}</g>
      <g class="t-flowers">${flowers}</g>
      <g class="t-lemons">${lemons}</g>
    </g>
    ${potFront()}
  </g>
</svg>`;
}

/** Отдельный лимон для падения и для «приземлившихся» маркеров (тот же рисунок, что на дереве) */
export function buildLemonSvg() {
  return `<svg viewBox="-24 -4 48 66" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${LEMON_MARKUP}</svg>`;
}

export const STAGE_INDEX = { sprout: 0, watering: 1, growing: 2, branching: 3, blooming: 4, fruiting: 5, drop: 6 };
