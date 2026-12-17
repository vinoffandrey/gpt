/**
 * Квиз из 5 шагов. Прогресс — веточка, на которой с каждым шагом созревает лимон.
 * Валидация без alert: сообщения под полями (aria-describedby + aria-invalid), фокус на первую ошибку.
 * Ответы собираются в объект answers и уходят в submitQuiz() (заглушка).
 */
import { esc } from '../core/dom.js';
import { buildLemonSvg } from '../tree/renderers/svgTree.js';
import { validateContact } from '../core/contactValidation.js';

const STEPS = [
  {
    id: 'niche', type: 'single', title: 'Чем занимается бизнес?',
    options: ['Услуги для людей', 'B2B и производство', 'Интернет-магазин', 'Медицина', 'Недвижимость', 'IT-продукт или онлайн-школа'],
    other: true, error: 'Выберите вариант или напишите свой',
  },
  {
    id: 'channels', type: 'multi', title: 'Откуда сейчас приходят клиенты?', hint: 'Можно выбрать несколько',
    options: ['Яндекс Директ', 'Таргет ВК', 'SEO', 'Яндекс Карты', 'Telegram', 'Сарафан и рекомендации', 'Рекламы нет'],
    exclusive: 'Рекламы нет', error: 'Отметьте хотя бы один вариант',
  },
  {
    id: 'pain', type: 'multi', title: 'Что не устраивает?', hint: 'Можно выбрать несколько',
    options: ['Мало заявок', 'Дорогая заявка', 'Нет сайта или он устарел', 'Не понимаю, что работает'],
    other: true, error: 'Отметьте вариант или напишите свой',
  },
  {
    id: 'budget', type: 'single', title: 'Сколько готовы тратить на маркетинг в месяц?', hint: 'Вместе с рекламным бюджетом',
    options: ['До 50 000 ₽', '50–150 тыс. ₽', '150–400 тыс. ₽', 'Больше 400 тыс. ₽', 'Пока не знаю'],
    error: 'Выберите диапазон',
  },
  { id: 'contacts', type: 'contacts', title: 'Куда прислать разбор?' },
];

const CONTACT_METHODS = ['Telegram', 'Звонок'];

/**
 * ЗАГЛУШКА отправки. Здесь подключается реальный бэкенд / CRM / webhook, например:
 *   const r = await fetch('/api/lead', { method: 'POST',
 *     headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(answers) });
 *   if (!r.ok) throw new Error(r.statusText);
 */
async function submitQuiz(answers) {
  // Демо: объект готов для CRM, но никуда не отправляется и не сохраняется.
  // При подключении API верните { demo: false } после успешного ответа сервера.
  void answers;
  return { demo: true };
}

const optionHtml = (s, answers, opt, i) => {
  const type = s.type === 'single' ? 'radio' : 'checkbox';
  const checked = s.type === 'single' ? answers[s.id] === opt : answers[s.id].includes(opt);
  return `
    <label class="opt">
      <input type="${type}" name="${s.id}" value="${esc(opt)}" ${checked ? 'checked' : ''} aria-describedby="err-${s.id}">
      <span class="opt__box"><span class="opt__num" aria-hidden="true">${String.fromCharCode(1040 + i)}</span>${esc(opt)}</span>
    </label>`;
};

function choiceStepHtml(s, answers) {
  const other = s.other ? `
    <div class="field field--other">
      <label for="q-${s.id}-other">Другое</label>
      <input id="q-${s.id}-other" name="${s.id}-other" type="text" value="${esc(answers.other[s.id] || '')}" placeholder="Своими словами" aria-describedby="err-${s.id}">
    </div>` : '';
  return `
    <fieldset class="quiz__fieldset">
      <legend class="quiz__q display">${esc(s.title)}</legend>
      ${s.hint ? `<p class="quiz__sub">${esc(s.hint)}</p>` : ''}
      <div class="opts">${s.options.map((o, i) => optionHtml(s, answers, o, i)).join('')}</div>
      ${other}
      <p class="field__error" id="err-${s.id}"></p>
    </fieldset>`;
}

function contactsStepHtml(s, c) {
  return `
    <fieldset class="quiz__fieldset">
      <legend class="quiz__q display">${esc(s.title)}</legend>
      <div class="fields">
        <div class="field">
          <label for="q-name">Имя</label>
          <input id="q-name" name="name" type="text" autocomplete="given-name" value="${esc(c.name)}" aria-describedby="err-name">
          <p class="field__error" id="err-name"></p>
        </div>
        <div class="field">
          <label for="q-contact">Телефон или Telegram</label>
          <input id="q-contact" name="contact" type="text" autocomplete="tel" placeholder="+7 900 000-00-00 или @username" value="${esc(c.contact)}" aria-describedby="err-contact">
          <p class="field__error" id="err-contact"></p>
        </div>
      </div>
      <p class="quiz__sub" id="q-method-label">Как удобнее связаться?</p>
      <div class="opts opts--inline" role="radiogroup" aria-labelledby="q-method-label">${CONTACT_METHODS.map((m) => `
        <label class="opt opt--sm"><input type="radio" name="method" value="${m}" ${c.method === m ? 'checked' : ''}><span class="opt__box">${m}</span></label>`).join('')}
      </div>
      <label class="consent">
        <input type="checkbox" name="consent" ${c.consent ? 'checked' : ''} aria-describedby="err-consent">
        <span>Согласен на обработку персональных данных по <a href="/privacy" target="_blank" rel="noopener">политике</a></span>
      </label>
      <p class="field__error" id="err-consent"></p>
    </fieldset>`;
}

export function initQuiz(root = document.querySelector('[data-quiz-root]')) {
  if (!root) return;
  const answers = {
    niche: '', channels: [], pain: [], budget: '', other: {},
    contacts: { name: '', contact: '', method: 'Telegram', consent: false },
  };
  let step = 0;

  root.innerHTML = `
    <div class="quiz__progress" aria-hidden="true">
      <svg class="quiz__branch" viewBox="0 0 500 40" preserveAspectRatio="none">
        <path class="quiz__branch-base" d="M4 22 C120 10 260 32 496 16" />
        <path class="quiz__branch-grow" pathLength="1" d="M4 22 C120 10 260 32 496 16" />
      </svg>
      <ol class="quiz__fruits">${STEPS.map(() => `<li class="quiz__fruit">${buildLemonSvg()}</li>`).join('')}</ol>
    </div>
    <p class="quiz__count" aria-live="polite"></p>
    <form class="quiz__form" novalidate>
      <div class="quiz__step" tabindex="-1"></div>
      <p class="quiz__status" role="status"></p>
      <div class="quiz__actions">
        <button class="btn btn--ghost quiz__back" type="button">Назад</button>
        <button class="btn btn--lemon quiz__next" type="submit">Далее</button>
      </div>
    </form>`;

  const form = root.querySelector('.quiz__form');
  const box = root.querySelector('.quiz__step');
  const back = root.querySelector('.quiz__back');
  const next = root.querySelector('.quiz__next');
  const count = root.querySelector('.quiz__count');
  const status = root.querySelector('.quiz__status');
  const fruits = [...root.querySelectorAll('.quiz__fruit')];
  const grow = root.querySelector('.quiz__branch-grow');

  function render(focus = false) {
    const s = STEPS[step];
    status.textContent = '';
    count.textContent = `Шаг ${step + 1} из ${STEPS.length}`;
    back.hidden = step === 0;
    next.textContent = step === STEPS.length - 1 ? 'Получить разбор' : 'Далее';
    grow.style.strokeDashoffset = String(1 - (step + 1) / STEPS.length);
    fruits.forEach((f, i) => {
      f.classList.toggle('is-ripe', i < step);
      f.classList.toggle('is-current', i === step);
    });
    box.innerHTML = s.type === 'contacts' ? contactsStepHtml(s, answers.contacts) : choiceStepHtml(s, answers);
    if (focus) box.focus({ preventScroll: true });
  }

  /** Считываем значения текущего шага в answers */
  function collect() {
    const s = STEPS[step];
    const fd = new FormData(form);
    if (s.type === 'contacts') {
      answers.contacts = {
        name: String(fd.get('name') || '').trim(),
        contact: String(fd.get('contact') || '').trim(),
        method: String(fd.get('method') || 'Telegram'),
        consent: fd.get('consent') === 'on',
      };
      return;
    }
    if (s.type === 'single') answers[s.id] = String(fd.get(s.id) || '');
    else answers[s.id] = fd.getAll(s.id).map(String);
    if (s.other) answers.other[s.id] = String(fd.get(`${s.id}-other`) || '').trim();
  }

  function setError(id, inputs, msg) {
    const el = box.querySelector(`#err-${id}`);
    if (el) el.textContent = msg || '';
    inputs.forEach((i) => (msg ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')));
    return !msg;
  }

  function validate() {
    const s = STEPS[step];
    if (s.type === 'contacts') {
      const c = answers.contacts;
      const contactOk = validateContact(c.contact, c.method);
      const results = [
        setError('name', [box.querySelector('#q-name')], c.name.length < 2 ? 'Как к вам обращаться?' : ''),
        setError('contact', [box.querySelector('#q-contact')], !c.contact
          ? 'Оставьте телефон или ник в Telegram'
          : contactOk ? '' : c.method === 'Звонок' ? 'Для звонка нужен номер: от 10 до 15 цифр' : 'Укажите телефон (10–15 цифр) или ник вида @username'),
        setError('consent', [box.querySelector('[name="consent"]')], c.consent ? '' : 'Без согласия мы не сможем связаться'),
      ];
      return results.every(Boolean);
    }
    const inputs = [...box.querySelectorAll(`[name="${s.id}"], [name="${s.id}-other"]`)];
    const value = answers[s.id];
    const has = Array.isArray(value) ? value.length > 0 : Boolean(value);
    const ok = has || Boolean(s.other && answers.other[s.id]);
    return setError(s.id, inputs, ok ? '' : s.error);
  }

  // Взаимоисключающий вариант «Рекламы нет» и снятие ошибки при выборе
  box.addEventListener('change', (e) => {
    const s = STEPS[step];
    const t = e.target;
    if (s.exclusive && t.name === s.id && t.checked) {
      box.querySelectorAll(`[name="${s.id}"]`).forEach((i) => {
        if (t.value === s.exclusive ? i !== t : i.value === s.exclusive) i.checked = false;
      });
    }
    if (t.getAttribute('aria-invalid')) {
      const errId = t.getAttribute('aria-describedby');
      box.querySelectorAll(`[aria-describedby="${errId}"]`).forEach((i) => i.removeAttribute('aria-invalid'));
      if (errId) box.querySelector(`#${errId}`).textContent = '';
    }
  });

  back.addEventListener('click', () => {
    collect();
    step = Math.max(0, step - 1);
    render(true);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    collect();
    if (!validate()) {
      box.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    if (step < STEPS.length - 1) {
      step += 1;
      render(true);
      return;
    }
    next.disabled = true;
    back.disabled = true;
    status.textContent = 'Отправляем…';
    try {
      const result = await submitQuiz(structuredClone(answers));
      done(result);
    } catch {
      status.textContent = 'Не получилось отправить. Попробуйте ещё раз или напишите нам в Telegram.';
      next.disabled = false;
      back.disabled = false;
    }
  });

  function done({ demo = true } = {}) {
    fruits.forEach((f) => { f.classList.add('is-ripe'); f.classList.remove('is-current'); });
    grow.style.strokeDashoffset = '0';
    count.textContent = 'Готово';
    form.innerHTML = `
      <div class="quiz__done" tabindex="-1">
        <p class="quiz__q display">Спасибо, ${esc(answers.contacts.name)}!</p>
        <p>${demo ? 'Вы прошли демо-квиз. Отправка пока не подключена: ответы остались только в этой вкладке, заявка не отправлена.' : 'Заявка отправлена. Свяжемся с вами выбранным способом, чтобы обсудить задачу.'}</p>
        <a class="link-arrow" href="#cases">Пока можно посмотреть кейсы
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
        </a>
      </div>`;
    form.querySelector('.quiz__done').focus({ preventScroll: true });
  }

  render();
}
