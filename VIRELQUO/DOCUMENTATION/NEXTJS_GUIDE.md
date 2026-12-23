# Next.js (App Router)

| Файл | Назначение |
|---|---|
| `app/page.tsx` | адрес `/` |
| `app/catalog/page.tsx` | `/catalog` |
| `app/works/[id]/page.tsx` | `/works/любой-id` |
| `app/api/search/route.ts` | серверный API `/api/search` |
| `layout.tsx` | общая рамка |
| `loading.tsx`, `error.tsx`, `not-found.tsx` | загрузка, ошибка, 404 |

**Серверные и клиентские компоненты.** По умолчанию код выполняется на сервере: там можно читать секреты и ходить в TMDB. Строка `"use client"` делает компонент интерактивным (состояние, клики, localStorage). Поэтому `page.tsx` загружает данные и передаёт их в `features/...View.tsx`.

Переменные окружения с префиксом `NEXT_PUBLIC_` видны всем посетителям. Секреты называйте без него.

Переходы — через `<Link href="...">`.
