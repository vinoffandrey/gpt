# Главная страница агентства — набросок «Лимонное дерево»

Чистые HTML, CSS и JS (ES-модули), без сборки и зависимостей.

## Запуск
ES-модули не работают через `file://`, нужен любой статический сервер:

```bash
cd it-studio
python -m http.server 8080      # или: npx serve .
# открыть http://localhost:8080
```

## Структура
```
index.html                  разметка всех секций (Hero, Философия, Услуги, переход, Кейсы, Блог, FAQ, Квиз, футер)
styles/
  tokens.css                цвета, шрифты, шкала clamp(), отступы, easing — менять здесь
  base.css                  сброс, кнопки, ссылки, фокус, reveal, reduced-motion
  layout.css                шапка, «роща» (контент 57% + sticky-сцена 43%), адаптив сцены
  tree.css                  сцена, стадии SVG-дерева, покачивание, видеослои, падающие лимоны
  sections.css              Hero, тропа, услуги, переход, блог, FAQ, футер
  cases.css / quiz.css      кейсы и квиз
src/
  app.js                    точка входа
  tree/
    tree-config.js          ← ВСЕ настройки сцены: mode, пути к видео и постерам
    TreeStage.js            API: setStage(id), setProgress(0..1), dropLemons()
    stageController.js      IntersectionObserver: секции [data-tree-stage] → TreeStage
    lemonDrop.js            физика падения лимонов в блок кейсов
    renderers/
      svgTree.js            геометрия SVG-дерева (горшок, стебель, ствол, ветки, листья, цветы, лимоны)
      placeholderRenderer.js режим placeholder
      videoRenderer.js      режим video: 2 слоя, кроссфейд, пропуск переходов, предзагрузка, фолбэки
  data/                     services.js, cases.js, posts.js, faq.js — контент
  sections/                 рендер секций из данных + квиз, аккордеон, лента кейсов
  core/                     плавное колесо (lerp 0.12), reveal, шапка
videos/  img/               сюда класть клипы и постеры
```

## Как подключить видео
1. Положить клипы в `/videos`, постеры в `/img` с именами из `src/tree/tree-config.js`.
2. В том же файле поменять `mode: 'placeholder'` на `mode: 'video'`.

Больше ничего менять не нужно. Если файла нет, сцена покажет постер, а если нет и постера — SVG.
На экранах уже 1024px, при `prefers-reduced-motion` и Save-Data показываются только постеры.

## Что заменить на реальный контент
- «Название агентства», логотип — `index.html` (шапка, футер, `<title>`).
- Контакты, соцсети, реквизиты — футер в `index.html`.
- Подзаголовок Hero — 3 варианта в комментарии в `index.html`.
- Кейсы — `src/data/cases.js`. Данные взяты с it-studio.ru и ads.it-studio.ru, картинки
  пока подгружаются с их серверов: скачать в `/img/cases/` и поменять пути.
- Статьи — `src/data/posts.js` (ДЕМО).
- FAQ — `src/data/faq.js` (цифры — ориентиры, сверить).
- Отправка квиза — функция `submitQuiz()` в `src/sections/quiz.js` (сейчас заглушка, пишет в консоль).
- Ссылки услуг `/services/<slug>`, `/cases`, `/blog`, `/privacy` — заглушки.

## Отладка сцены
В консоли браузера: `treeStage.setStage('blooming')`, `treeStage.dropLemons()`.
