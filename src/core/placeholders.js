import {posts} from '../data/posts.js';

const previews = [
  'Пройдите путь покупателя с телефона. Откройте объявление, проверьте посадочную страницу, заполните форму и дождитесь подтверждения. Затем посмотрите, появилась ли заявка в CRM, назначен ли менеджер и получил ли клиент ответ. Эти семь проверок помогают отделить проблему рекламы от сбоя в обработке обращений.',
  'Для первого теста выберите один продукт, понятный сегмент аудитории и одно целевое действие. Заранее определите, сколько готовы заплатить за клиента. Сравните с другими каналами стоимость подтверждённой заявки с учётом дублей и отказов.',
  'Соберите вопросы, которые покупатели задают перед заказом. Проверьте, как на них отвечают поисковые ассистенты и на какие страницы они ссылаются. Добавьте на сайт недостающие сведения о продукте, условиях и ограничениях. Повторите проверку, сохранив формулировки вопросов.',
  'Начните с конкретного повода для знакомства. В первом письме можно уточнить, кто отвечает за нужное направление. Во втором — предложить короткий разбор задачи. В третьем — спросить, актуально ли предложение. Если собеседник отказался, переписку нужно завершить.'
];

export function initPlaceholders() {
  const dialog=document.createElement('dialog');
  dialog.className='preview-dialog';
  dialog.setAttribute('aria-labelledby','preview-title');
  dialog.innerHTML='<form method="dialog"><button class="dismiss" aria-label="Закрыть">×</button></form><h2 id="preview-title" class="display"></h2><div class="reading"></div>';
  document.body.append(dialog);
  const title=dialog.querySelector('h2');
  const body=dialog.querySelector('.reading');
  function open(index) {
    body.replaceChildren();
    if(index<0){
      title.textContent='Блог';
      posts.forEach((post,i)=>{
        const link=document.createElement('button');
        link.type='button';
        link.textContent=post.title;
        link.onclick=()=>open(i);
        body.append(link);
      });
    }else{
      title.textContent=posts[index].title;
      const text=document.createElement('p');
      text.textContent=previews[index];
      const back=document.createElement('button');
      back.textContent='← Все публикации';
      back.onclick=()=>open(-1);
      body.append(text,back);
    }
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('.dismiss').focus();
  }
  document.querySelectorAll('.blog a[href^="/blog"]').forEach(link=>{
    link.addEventListener('click',e=>{
      e.preventDefault();
      open(posts.findIndex(p=>p.url===link.getAttribute('href')));
    });
  });
}
