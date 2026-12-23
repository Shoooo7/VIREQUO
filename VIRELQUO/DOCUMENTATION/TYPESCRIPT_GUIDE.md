# TypeScript

Это JavaScript с типами: ошибки видны в редакторе до запуска.

- `types/index.ts` — все основные типы. `interface Work { title: Localized; year: number }`.
- `type WorkType = "movie" | "series" | "book"` — только эти строки.
- `rating?: ...` — поля может не быть; перед использованием проверьте: `work.rating && ...`.
- `Record<string, Work>` — объект «ключ → Work».
- `value!` — «я уверен, что не пусто» (используйте редко).

Проверка: `npm run typecheck`. Читайте ошибку с первой строки: там файл, строка и ожидаемый тип. Добавив поле в `Work`, запустите проверку — она покажет все места, где его забыли.
