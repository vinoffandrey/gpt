/**
 * Направления услуг. Разметка блока «Что мы выращиваем» генерируется из этих данных.
 *   stage — стадия дерева для подсекции (см. src/tree/tree-config.js);
 *   items — чипы; href ведёт на будущую страницу услуги /services/<slug> (пока заглушки).
 */
export const services = [
  {
    id: 'dev',
    stage: 'growing',
    num: '01',
    title: 'Разработка сайтов',
    tagline: 'Проектируем путь от посадочной страницы до заявки, подключаем аналитику и CRM.',
    items: [
      { label: 'Лендинги под разные аудитории', slug: 'ai-landings' },
      { label: 'Интернет-магазины', slug: 'ecommerce' },
      { label: 'Одностраничные сайты', slug: 'one-page' },
      { label: 'ИИ-агенты', slug: 'ai-agents' },
      { label: 'ИИ-боты', slug: 'ai-bots' },
      { label: 'и другое', slug: 'development', more: true },
    ],
  },
  {
    id: 'perf',
    stage: 'branching',
    num: '02',
    title: 'Реклама',
    tagline: 'Настраиваем рекламные кампании и отслеживаем стоимость заявки по каждому каналу.',
    items: [
      { label: 'Таргет ВК', slug: 'vk-ads' },
      { label: 'Яндекс Директ', slug: 'yandex-direct' },
      { label: 'Сбер Ads', slug: 'sber-ads' },
      { label: 'Telegram Ads', slug: 'telegram-ads' },
      { label: 'и другое', slug: 'performance', more: true },
    ],
  },
  {
    id: 'organic',
    stage: 'blooming',
    num: '03',
    title: 'Поисковое продвижение',
    tagline: 'Чтобы вас находили в поиске, на картах и в ответах нейросетей.',
    items: [
      { label: 'SEO', slug: 'seo' },
      { label: 'AEO', slug: 'aeo', hint: 'ответы в голосовых и быстрых ответах' },
      { label: 'GEO', slug: 'geo', hint: 'видимость в ответах ИИ-ассистентов' },
      { label: 'Яндекс Карты', slug: 'yandex-maps' },
      { label: 'и другое', slug: 'organic', more: true },
    ],
  },
  {
    id: 'outreach',
    stage: 'fruiting',
    num: '04',
    title: 'Поиск клиентов для B2B',
    tagline: 'Находим компании по профилю ваших клиентов и готовим персональные письма для первого контакта.',
    items: [
      { label: 'Email-аутрич', slug: 'email-outreach' },
      { label: 'Telegram-аутрич', slug: 'telegram-outreach' },
      { label: 'Разработка ботов для поиска лидов в Telegram', slug: 'telegram-lead-bots' },
      { label: 'и другое', slug: 'outreach', more: true },
    ],
  },
];

/** Подписи направлений для фильтра кейсов */
export const directions = [
  { id: 'all', label: 'Все' },
  { id: 'dev', label: 'Разработка' },
  { id: 'perf', label: 'Перформанс' },
  { id: 'organic', label: 'Органика' },
  { id: 'outreach', label: 'Аутрич' },
];
