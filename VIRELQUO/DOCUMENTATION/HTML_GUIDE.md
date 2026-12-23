# HTML в этом проекте

Отдельных .html файлов нет: разметку пишут прямо в компонентах (JSX), и она превращается в HTML.

Отличия JSX: `class` → `className`, `for` → `htmlFor`, все теги закрываются (`<img />`), JavaScript вставляется в `{ }`.

Теги по смыслу, где их искать:
- `header`, `nav`, `main`, `footer` — каркас (`app/layout.tsx`, `components/layout`);
- `article` — карточка (`WorkCard.tsx`);
- `section` + `h2` — блоки главной;
- `form`, `label`, `input`, `select`, `textarea` — подбор и каталог;
- `table` — тарифы (`PremiumView.tsx`);
- `dialog` — модальные окна (`components/ui/Basics.tsx`);
- `dl`, `dt`, `dd` — характеристики произведения.

Доступность: кнопка-значок получает `aria-label`, выбранный «чип» — `aria-pressed`, ошибка формы — `role="alert"`. Действие — это `button`, переход — `Link`.

Упражнение: в Chrome нажмите F12 → Elements и найдите карточку. Сравните с `WorkCard.tsx`.
