/** Доступные заглушки будущих страниц вместо 404. href сохранены для следующего этапа. */
export function initPlaceholders() {
  const dialog = document.createElement('dialog');
  dialog.className = 'preview-dialog';
  dialog.setAttribute('aria-labelledby', 'preview-title');
  dialog.innerHTML = '<form method="dialog"><button class="btn btn--ghost preview-dialog__close">Закрыть</button></form><p class="kicker">Первый набросок</p><h2 class="display" id="preview-title"></h2><p class="preview-dialog__text"></p><a class="btn btn--lemon" href="#quiz">Обсудить задачу</a>';
  document.body.append(dialog);
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const path = link.getAttribute('href') || '';
    if (!/^\/blog(\/|$)/.test(path) && !link.hasAttribute('data-placeholder')) return;
    e.preventDefault();
    dialog.querySelector('h2').textContent = link.textContent.trim();
    dialog.querySelector('.preview-dialog__text').textContent = path.startsWith('/blog')
      ? 'Это пример будущей публикации. Сейчас можно оценить темы и оформление блога; сами статьи появятся на следующем этапе.'
      : 'Эта страница пока готовится. В главной уже есть описание направления; задачу можно уточнить в квизе.';
    dialog.showModal();
  });
  dialog.querySelector('a').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) { const r=dialog.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close(); } });
}
