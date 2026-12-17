/** Блог: одна крупная статья + список остальных с датой и тегом. Данные — src/data/posts.js */
import { posts } from '../data/posts.js';
import { esc, formatDate, ARROW_SVG } from '../core/dom.js';

export function renderBlog(root = document.querySelector('[data-blog-root]')) {
  if (!root || !posts.length) return;
  const [lead, ...rest] = posts;

  const leadHtml = `
    <article class="post-lead" data-reveal>
      <a class="post-lead__link" href="${esc(lead.url)}">
        <div class="post-lead__art" aria-hidden="true">
          <span class="post-lead__big">${String(posts.length).padStart(2, '0')}</span>
          <span class="post-lead__lemon"></span>
        </div>
        <div class="post-lead__body">
          <p class="post-meta"><span class="tag">${esc(lead.tag)}</span><time datetime="${esc(lead.date)}">${formatDate(lead.date)}</time><span>${lead.readMin} мин</span></p>
          <h3 class="post-lead__title display">${esc(lead.title)}</h3>
          <p class="post-lead__excerpt">${esc(lead.excerpt)}</p>
          <span class="link-arrow">Читать ${ARROW_SVG}</span>
        </div>
      </a>
    </article>`;

  const listHtml = `
    <ol class="post-list">
      ${rest.map((p, i) => `
        <li class="post-row" data-reveal>
          <a href="${esc(p.url)}">
            <span class="post-row__num">${String(i + 2).padStart(2, '0')}</span>
            <span class="post-row__main">
              <span class="post-meta"><span class="tag">${esc(p.tag)}</span><time datetime="${esc(p.date)}">${formatDate(p.date)}</time></span>
              <span class="post-row__title">${esc(p.title)}</span>
            </span>
            <span class="post-row__arrow">${ARROW_SVG}</span>
          </a>
        </li>`).join('')}
    </ol>`;

  root.innerHTML = leadHtml + listHtml;
}
