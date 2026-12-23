# Подключение API

Все ключи — в `.env.local`, после изменения перезапустите сервер.

## TMDB
Зарегистрируйтесь на themoviedb.org → Settings → API → скопируйте **API Read Access Token** в `TMDB_ACCESS_TOKEN`. Код: `services/movies/tmdb.ts`. Появятся тренды, рейтинги, календарь и поиск. TMDB требует указывать источник (есть в подвале).

## Open Library
Ключ не нужен. Укажите свой email в `OPENLIBRARY_CONTACT`. Код: `services/books/openLibrary.ts`.

Чтобы заменить на Google Books, напишите функции `searchBooks` и `bookDetails` с тем же результатом (`Work`).

## Языковая модель
```
AI_PROVIDER=anthropic        # или openai
AI_API_KEY=ваш_ключ
AI_MODEL=claude-haiku-5-5    # название модели вашего провайдера
```
Запросы платные: задайте лимит расходов в кабинете провайдера.

Путь запроса: форма → `POST /api/recommendations` → проверка данных → фильтры → модель выбирает из кандидатов → ответ. При ошибке включается локальный алгоритм, и экран это показывает.

Важно:
- Модель выбирает только из демо-каталога (`WORKS`). Чтобы расширить выбор, добавьте в кандидаты результаты TMDB.
- Лимит запросов хранится в памяти: на serverless-хостинге он ненадёжен. Без Supabase любой посетитель расходует ваш ключ (до общего лимита) — не публикуйте сайт с AI без аккаунтов.

## Новый API-маршрут
`app/api/hello/route.ts`:
```ts
export async function GET() {
  return Response.json({ message: "hello" });
}
```
