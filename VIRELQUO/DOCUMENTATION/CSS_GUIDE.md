# CSS и Tailwind

Стили задаются классами прямо в разметке: `p-4` = `padding: 1rem`, `text-muted` = цвет `--color-muted`.

- `styles/theme.css` — переменные. `--color-accent` даёт классы `text-accent`, `bg-accent`, `border-accent`.
- `styles/globals.css` — свои классы через `@apply`: `btn`, `input`, `chip`, `panel`, `card-grid`, `h1`.

| Класс | CSS |
|---|---|
| `flex items-center gap-2` | ряд с выравниванием по центру и отступами |
| `grid grid-cols-2 sm:grid-cols-3` | 2 колонки на телефоне, 3 от 640px |
| `aspect-[2/3]` | пропорция обложки |
| `hover:-translate-y-1 transition` | карточка приподнимается |

Размер карточек в сетке меняется числом колонок в `.card-grid`, в лентах — классом `w-40 sm:w-48` в `WorkRow`.
Значение вне шкалы пишется в скобках: `w-[280px]`. Имя класса нельзя склеивать из частей (`"text-" + color`): Tailwind его не найдёт.
