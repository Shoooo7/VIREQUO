# JavaScript на примерах проекта

- Переменные: `const` (не переназначается), `let`.
- Стрелочная функция: `const today = () => new Date().toISOString().slice(0, 10);`
- Массивы (`lib/catalog.ts`): `filter` отбирает, `map` преобразует, `sort` сортирует, `some` проверяет «есть хоть один», `includes` ищет.
- Объекты: `{ ...old, ...patch }` — копия с изменениями; `const { t } = useI18n()` — достать поле.
- `a?.b` — не падать, если `a` нет; `a ?? b` — взять `b`, если `a` пусто (null/undefined).
- Асинхронность: `await fetch(...)` ждёт ответа сервера; ошибки ловит `try / catch` (`CatalogView.searchOnline`).
- `JSON.stringify` / `JSON.parse` — объект в текст и обратно (`hooks/store.ts`).

Учебная задача: в `lib/catalog.ts` добавьте сортировку «самые короткие» (`duration`), затем пункт в списке `CatalogView`.
