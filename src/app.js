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
import { Orchard } from './tree/renderers/orchard.js';
import { initRail } from './sections/rail.js';

function boot() {
  renderServices();
  renderBlog();
  renderFaq();
  initCases();
  initQuiz();
  initPlaceholders();

  const map=document.querySelector('.fruit-map');
  const fruitLinks=[
    ['ai-landings','Лендинги'], ['ecommerce','Интернет-магазины'],
    ['yandex-direct','Яндекс Директ'], ['telegram-ads','Telegram Ads'],
    ['seo','SEO'], ['yandex-maps','Яндекс Карты'],
    ['ai-bots','ИИ-боты'], ['email-outreach','Email-аутрич']
  ];
  for (const [slug,label] of fruitLinks) {
    const link=document.createElement('a');
    link.href='/services/?service='+slug;
    link.textContent=label;
    map.append(link);
  }
  const heroTree=new Orchard();
  heroTree.mount(map.querySelector('.adult-tree'));
  heroTree.setStage('fruiting');

  const tree = new Orchard();
  tree.mount(document.querySelector('[data-tree-root]'));
  const panels=document.querySelectorAll('.service details');
  for(const panel of panels) {
    const id=panel.closest('.service').dataset.treeStage;
    if(panel.open)tree.setStage(id);
    panel.addEventListener('toggle',()=>{
      if(panel.open && tree.id!==id) tree.setStage(id);
    });
  }
  document.querySelectorAll('.rail').forEach(initRail);

  initTrail();
  initHeader();
  initSmoothScroll();
  initReveal();

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
