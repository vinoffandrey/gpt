/**
 * Кейсы. Источник: публичные страницы https://ads.it-studio.ru/ и https://it-studio.ru/ (ноябрь 2026).
 * Названия, ниши и цифры взяты оттуда; формулировки сокращены.
 *
 * ВНИМАНИЕ:
 *  - Превью сохранены локально в /img/cases; imageSource — оригинал.
 *  - Если картинка не загрузится, карточка покажет аккуратную заглушку.
 *  - Кейсов по аутричу на сайтах-источниках нет — фильтр «Аутрич» честно покажет пустое состояние.
 *
 * Формат: { title, niche, services[], metric: { value, label }, image, url, summary }
 * services — id направлений из src/data/services.js: dev | perf | organic | outreach.
 */
export const cases = [
  {
    title: 'АСМОграф',
    niche: 'IT-продукт, векторный редактор',
    sectors: ['IT', 'Программное обеспечение'],
    services: ['dev', 'perf'],
    art: 0,
    metric: { value: '+378%', label: 'конверсий при бюджете на 24% ниже, чем у конкурентов' },
    summary: 'Продано 15 000+ лицензий. По запросам о замене Visio забираем больше 50% трафика.',
    image: 'img/cases/case-1.jpg',
    imageSource: 'https://static.tildacdn.com/tild3233-3533-4130-b536-656436353436/_1.jpg',
    url: 'https://ads.it-studio.ru/cases/tpost/7r0hv10a51-vektornii-graficheskii-redaktor',
  },
  {
    title: 'Поверка счётчиков',
    niche: 'Услуги для дома',
    sectors: ['Услуги для дома', 'Метрология'],
    services: ['perf'],
    art: 1,
    metric: { value: '5–7', label: 'заявок в день с рекламы в нескольких городах' },
    summary: 'Вывели компанию на ровный поток заявок и раскатали рекламу по городам.',
    image: 'img/cases/case-2.png',
    imageSource: 'https://www.it-studio.ru/local/templates/landing/images/c12.png',
    url: 'https://it-studio.ru/portfolio/poverka-schetchikov/',
  },
  {
    title: 'Недвижимость в Камбодже',
    niche: 'Зарубежная недвижимость',
    sectors: ['Недвижимость', 'Зарубежные проекты'],
    services: ['perf'],
    art: 2,
    metric: { value: '234', label: 'перехода в Telegram за первый месяц' },
    summary: 'РСЯ сработала лучше всего: CTR 4,8% при отказах 13,3%.',
    image: 'img/cases/case-3.jpg',
    imageSource: 'https://static.tildacdn.com/tild3837-3865-4836-a638-616464396638/_2.jpg',
    url: 'https://ads.it-studio.ru/cases/tpost/c1r30f46f1-prodazha-nedvizhimosti-v-kambodzhe',
  },
  {
    title: 'Ювелирный бренд',
    niche: 'Ювелирные украшения, опт и розница',
    sectors: ['Ювелирные изделия', 'Розничная торговля'],
    services: ['dev', 'perf', 'organic'],
    art: 3,
    metric: { value: 'ТОП-10', label: 'ювелирных брендов России после обновления сайта и рекламы' },
    summary: 'Обновили сайт и запустили рекламу в нескольких каналах одновременно.',
    image: 'img/cases/case-4.jpg',
    imageSource: 'https://static.tildacdn.com/tild6533-6663-4566-b063-333431316133/_4.jpg',
    url: 'https://ads.it-studio.ru/cases/tpost/ils5z8nbl1-roznichnie-i-optovie-prodazhi-yuvelirnih',
  },
  {
    title: 'Медицинский центр МРТ',
    niche: 'Медицина',
    sectors: ['Медицина', 'Диагностика'],
    services: ['perf', 'dev'],
    art: 4,
    metric: { value: '≈20%', label: 'CTR объявлений после группировки по видам обследований' },
    summary: 'Баннеры с лицензиями, своя семантика, меньше отказов на сайте.',
    image: 'img/cases/case-5.jpg',
    imageSource: 'https://static.tildacdn.com/tild3162-6638-4437-b665-383935323565/_5.jpg',
    url: 'https://ads.it-studio.ru/cases/tpost/gopv5rf4l1-meditsinskii-tsentr-mrt-obsledovanii-rab',
  },
  {
    title: 'Белорусский лён',
    niche: 'B2B, оптовые продажи тканей',
    sectors: ['Текстиль', 'Оптовые продажи'],
    services: ['perf'],
    art: 5,
    metric: { value: '20', label: 'оптовых заявок из РСЯ за 3 месяца' },
    summary: 'В B2B сработала не только поисковая реклама, но и РСЯ.',
    image: 'img/cases/case-6.jpg',
    imageSource: 'https://static.tildacdn.com/tild3638-6539-4230-b433-633939346235/_3.jpg',
    url: 'https://ads.it-studio.ru/cases/tpost/or1xabzze1-optovie-prodazhi-belorusskogo-lna-v-ross',
  },
  {
    title: 'Упаковочные пакеты',
    niche: 'Оптовое производство',
    sectors: ['Производство', 'Упаковка'],
    services: ['dev', 'perf'],
    art: 6,
    metric: { value: '1+', label: 'заявка в день с нового сайта' },
    summary: 'CTR 11% на поиске и 5% в РСЯ при средних по нише 7% и 1,5%.',
    image: 'img/cases/case-7.jpg',
    imageSource: 'https://static.tildacdn.com/tild3365-6164-4131-b539-613134336461/_6.jpg',
    url: 'https://ads.it-studio.ru/cases/tpost/se9kuugjg1-optovie-prodazhi-upakovochnih-paketov-zi',
  },
  {
    title: 'За Плетнём',
    niche: 'Рестомаркет, доставка еды',
    sectors: ['Рестораны', 'Доставка еды'],
    services: ['dev'],
    art: 7,
    metric: { value: 'iiko', label: 'синхронизация меню, заказов и бонусов в приложении' },
    summary: 'Мобильное приложение с бесплатной доставкой и интеграцией с кассой ресторана.',
    image: 'img/cases/case-8.png',
    imageSource: 'https://www.it-studio.ru/local/templates/landing/images/c6.png',
    url: 'https://it-studio.ru/portfolio/zapletnyem/',
  },
];
