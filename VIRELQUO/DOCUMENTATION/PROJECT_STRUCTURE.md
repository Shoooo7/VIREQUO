# Структура проекта

```
app/          адреса сайта: папка = URL. page.tsx тонкий, только подключает экран
  api/        серверные обработчики (/api/recommendations, /api/search)
features/     сами экраны с логикой: home, catalog, recommendations, auth, profile, community, premium
components/   общие детали: layout (шапка, подвал), cards, ui, providers (язык)
hooks/        store.ts (данные пользователя), usePlan.ts (тариф)
services/     внешний мир: ai, movies (TMDB), books (Open Library), supabase, works.ts
lib/          чистая логика: catalog (фильтры), validation, plans, site (меню и тексты), locale
data/         каталог, жанры/настроения/страны, демо-пользователи
types/        описания всех типов данных
styles/       theme.css (цвета, шрифты), globals.css (кнопки, поля, сетка)
supabase/     schema.sql — таблицы и правила доступа
tests/        тесты логики
public/       статические файлы
```

## Как всё связано
1. Браузер открывает `/works/dark`.
2. `app/layout.tsx` рисует шапку и подвал, подключает язык и авторизацию.
3. `app/works/[id]/page.tsx` берёт `id`, получает данные через `services/works.ts`.
4. `features/catalog/WorkDetails.tsx` показывает экран.
5. Нажатие «В избранное» → `toggleFavorite` в `hooks/store.ts` → localStorage → все компоненты с `useStore()` перерисовываются.
6. Если вы вошли через Supabase, `services/supabase/sync.ts` копирует изменения в облако.

Правило зависимостей: `app` → `features` → `components` → `hooks`, `lib`, `data`. Секреты читает только серверный код (`app/api`, `services/movies`, `services/ai`, `services/supabase/server.ts`).
