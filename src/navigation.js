import {services} from './data/services.js';
import {initHeader} from './core/header.js';
import {validateContact} from './core/contactValidation.js';

const descriptions = {
  'ai-landings':'Адаптируем предложение, примеры работ и форму заявки под каждый сегмент рекламы.',
  ecommerce:'Проектируем каталог, карточки товаров и оформление заказа. Подключаем оплату и доставку.',
  multipage:'Проектируем структуру сайта, страницы услуг и каталог. Настраиваем управление контентом и аналитику.',
  'one-page':'С помощью ИИ готовим прототип и черновики текстов. Проверяем факты, адаптируем дизайн и подключаем форму заявки.',
  crm:'Настраиваем этапы продаж, подключаем формы сайта и телефонию. Автоматизируем распределение заявок и напоминания менеджерам.',
  avito:'Изучаем спрос на Авито, готовим объявления и тестируем платное продвижение. Сравниваем стоимость звонков и обращений в чате.',
  'ai-agents':'Связываем ИИ с базой знаний и CRM, чтобы обрабатывать повторяющиеся запросы.',
  'ai-bots':'Готовим сценарии диалогов, ответы на вопросы и передачу обращения менеджеру.',
  'vk-ads':'Подбираем аудитории ВКонтакте и сравниваем объявления по стоимости обращения.',
  'yandex-direct':'Запускаем рекламу на поиске и в сетях Яндекса. Сопоставляем расходы с заявками.',
  'sber-ads':'Подбираем сегменты аудитории Сбера и тестируем объявления на ограниченном бюджете.',
  'telegram-ads':'Подбираем тематические каналы и отслеживаем подписки и обращения после показа рекламы.',
  seo:'Проверяем индексацию, структуру сайта и спрос. Готовим страницы под поисковые запросы.',
  aeo:'Структурируем ответы на вопросы клиентов для коротких ответов поисковых систем.',
  geo:'Проверяем упоминания компании в ответах ИИ и готовим материалы с проверяемыми данными.',
  'yandex-maps':'Оформляем карточку компании, обновляем услуги и отслеживаем звонки и маршруты.',
  'email-outreach':'Определяем профиль компаний, готовим персональные письма и учитываем ответы.',
  'telegram-outreach':'Готовим сценарий знакомства с потенциальными партнёрами и передачу диалога в отдел продаж.',
  'telegram-lead-bots':'Настраиваем поиск запросов в открытых обсуждениях и уведомления менеджеров.'
};
const items=services.flatMap(group=>group.items.filter(item=>!item.more));
const footer=document.querySelector('.footer-services');
for(const item of items) {
  const link=document.createElement('a');
  link.href='/services/?service='+item.slug;
  link.textContent=item.label;
  footer.append(link);
}
const current=items.find(item=>item.slug===new URLSearchParams(location.search).get('service'));
for(const root of document.querySelectorAll('.catalog')){
  for(const group of services){
    const column=document.createElement('div');
    const heading=document.createElement('strong');
    heading.textContent=group.title;
    column.append(heading);
    for(const item of group.items.filter(item=>!item.more)){
      const link=document.createElement('a');
      link.href='/services/?service='+item.slug;
      link.textContent=item.label;
      column.append(link);
    }
    root.append(column);
  }
}
const detail=document.querySelector('#detail');
if(detail){
  initHeader();
  document.title=(current?.label||'Услуги')+' — IT Studio';
  detail.innerHTML='<h1 class="display"></h1><p></p><button class="btn" data-request>Обсудить проект</button>';
  detail.querySelector('h1').textContent=current?.label||'Услуги IT Studio';
  detail.querySelector('p').textContent=current?descriptions[current.slug]:'Разработка, реклама, поисковое продвижение и привлечение клиентов для B2B.';
}
const up=document.querySelector('.up');
function updateUp(){up.hidden=scrollY<280}
updateUp();
addEventListener('scroll',updateUp,{passive:true});
const dialog=document.createElement('dialog');
dialog.className='contact-dialog';
dialog.setAttribute('aria-labelledby','request-title');
dialog.innerHTML=`<button aria-label="Закрыть" class="dismiss">×</button>
<h2 id="request-title">Обсудить проект</h2>
<form>
<label>Имя<input name="name" autocomplete="name" required maxlength="100" pattern=".*\\S.*"></label>
<label>Телефон<input name="phone" type="tel" autocomplete="tel" required maxlength="32" placeholder="+7"></label>
<label>Задача <small>необязательно</small><textarea name="task" rows="2" maxlength="1600"></textarea></label>
<label class="consent"><input type="checkbox" required><span>Соглашаюсь на <a href="https://it-studio.ru/politika-konfidentsialnosti/" target="_blank" rel="noopener">обработку персональных данных</a></span></label>
<button class="btn">Оставить заявку</button></form><p role="status"></p>`;
document.body.append(dialog);
const form=dialog.querySelector('form');
const status=dialog.querySelector('[role=status]');
for(const button of document.querySelectorAll('[data-request]')){
  button.addEventListener('click',()=>{
    document.querySelector('.nav-toggle[aria-expanded=true]')?.click();
    form.hidden=false;
    status.textContent='';
    dialog.showModal();
    form.elements.namedItem('name').focus();
  });
}
dialog.querySelector('.dismiss').onclick=()=>dialog.close();
form.onsubmit=async event=>{
  event.preventDefault();
  const data=new FormData(form);
  const contact=data.get('phone').trim();
  if(!validateContact(contact,'phone')){
    status.textContent='Укажите телефон с кодом города или оператора.';
    form.elements.phone.focus();return;
  }
  const submit=form.querySelector('button');
  submit.disabled=true;
  status.textContent='Сохраняем заявку…';
  try{
    const response=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({service:current?.label,task:data.get('task'),contacts:{name:data.get('name').trim(),contact,method:'phone',consent:true}})});
    if(!response.ok||!(await response.json()).saved) throw Error();
    form.reset();form.hidden=true;status.textContent='Спасибо! Заявка сохранена.';
  }catch{status.textContent='Не удалось сохранить заявку. Позвоните нам по номеру 8 800 444-52-17.'}
  finally{submit.disabled=false}
};

