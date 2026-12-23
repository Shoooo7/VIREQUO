# Где что менять

| Хочу | Файл |
|---|---|
| Цвета, скругление | `styles/theme.css` |
| Шрифты | `app/layout.tsx` (`Cormorant_Garamond`, `Manrope`) |
| Вид кнопок, полей, сетку карточек | `styles/globals.css` |
| Название, слоган, главный заголовок, меню | `lib/site.ts` |
| Другие тексты | в самом компоненте: `t("по-русски", "in English")` |
| Порядок блоков главной | `features/home/HomeView.tsx` — переставьте строки |
| «Выбор недели» | `WEEK` в том же файле |
| Карточки | `data/works.ts` |
| Жанры, настроения, слова для распознавания | `data/taxonomy.ts` |
| Алгоритм подбора | `services/ai/localEngine.ts` (`WEIGHTS`) |
| Ограничения тарифов | `lib/plans.ts` |
| Логику кнопок избранного, истории, лайков | `hooks/store.ts` |

## Добавить карточку
Скопируйте вызов `add(...)` в `data/works.ts`. Порядок значений: id, тип, название RU, EN, год, создатели, актёры, страна, жанры, настроения, длительность, описание RU, EN. Затем `npm test` — тест найдёт опечатку в коде жанра или страны.

## Добавить страницу
Создайте `app/about/page.tsx`:

```tsx
export default function AboutPage() {
  return <h1 className="h1 pt-12">О проекте</h1>;
}
```
Добавьте пункт в `NAVIGATION` (`lib/site.ts`): `{ href: "/about", ru: "О нас", en: "About" }`.

## Добавить функцию: пример «Хочу позже»
1. `types/index.ts`: в `UserData` добавьте `later: string[];`
2. `hooks/store.ts`: в `emptyData()` — `later: []`, затем действие:
```ts
export const toggleLater = (work: Work) =>
  update((d) => ({ later: toggle(d.later, work.id), cache: remember(d, work) }));
```
3. `WorkDetails.tsx`: кнопка `onClick={() => toggleLater(work)}`.
4. `ProfileView.tsx`: `{section("Позже", data.later)}`.

## Изменить расположение
Классы Tailwind: `flex`, `grid grid-cols-2`, `gap-4`. Приставки `sm:`, `md:`, `lg:` действуют от большей ширины экрана. Сначала пишем вид для телефона, потом добавляем приставки.
