/**
 * Точка входа. Порядок важен: сначала генерируем разметку из данных,
 * затем подключаем сцену и контроллер (им нужны готовые секции [data-tree-stage]),
 * в конце — reveal-анимации для всех [data-reveal], включая сгенерированные.
 */
import { initPlaceholders } from './core/placeholders.js';
import { renderServices } from './sections/services.js';
import { initTrail } from './sections/trail.js';
import { initCases } from './sections/cases.js';
import { renderBlog } from './sections/blog.js';
import { renderFaq } from './sections/faq.js';
import { initQuiz } from './sections/quiz.js';
import { initHeader } from './core/header.js';
import { initSmoothScroll } from './core/smoothScroll.js';
import { initReveal } from './core/reveal.js';
import { TreeStage } from './tree/TreeStage.js';
import { initStageController } from './tree/stageController.js';

function boot() {
  renderServices();
  renderBlog();
  renderFaq();
  initCases();
  initQuiz();
  initPlaceholders();

  const treeRoot = document.querySelector('[data-tree-root]');
  if (treeRoot) {
    const stage = new TreeStage(treeRoot);
    initStageController(stage);
    window.treeStage = stage; // для отладки из консоли: treeStage.setStage('blooming')
  }

  initTrail();
  initHeader();
  initSmoothScroll();
  initReveal();

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
