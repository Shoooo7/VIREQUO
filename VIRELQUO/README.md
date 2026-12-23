# VIRELQUO — Find your next story

Подбор фильмов, сериалов и книг по настроению (RU / EN). Сервис не показывает фильмы и не публикует книги.

## Запуск
Нужен Node.js 20.9 или новее (рекомендуется актуальный LTS).

```bash
npm install
cp .env.example .env.local    # Windows: copy .env.example .env.local
npm run dev                   # http://localhost:3000
```

Ключи необязательны. После изменения `.env.local` перезапустите `npm run dev`.

| Команда | Что делает |
|---|---|
| `npm run dev` | разработка с автообновлением |
| `npm test` | тесты логики |
| `npm run typecheck` | проверка типов TypeScript |
| `npm run build` | продакшен-сборка |
| `npm start` | запуск собранного сайта |

После первого `npm install` появится `package-lock.json` — добавьте его в Git.

## Что работает

| Функция | Без ключей | Что нужно для полной версии |
|---|---|---|
| Каталог (36 произведений), поиск, фильтры | да | — |
| Поиск книг в Open Library | да (нужен интернет) | — |
| Фильмы и сериалы из TMDB, рейтинги, тренды, календарь | нет | `TMDB_ACCESS_TOKEN` |
| Подбор | локальный алгоритм | `AI_API_KEY`, `AI_MODEL` |
| Аккаунты, письма, сброс пароля | демо-вход без пароля | Supabase |
| Избранное, история, отзывы, коллекции, профиль | в браузере | Supabase копирует их в облако |
| Сообщество: посты, подписки, сообщения, жалобы | **только демо**, в браузере | серверная часть не написана (схема и RLS готовы) |
| Premium | предпросмотр | оплата не подключена |

Ещё не сделано: вход через соцсети, удаление аккаунта, серверные коллекции других людей, Google Books (используется Open Library).

## Загрузка в GitHub
Создайте на github.com пустой репозиторий, затем в папке проекта:

```bash
git init
git add .
git commit -m "VIRELQUO: first version"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/virelquo.git
git push -u origin main
```

Перед `commit` проверьте `git status`: файла `.env.local` в списке быть не должно.
На другом компьютере: `git clone <адрес>`, `npm install`, заново создать `.env.local`.

## Публикация
Самый простой путь — Vercel: Import Project → выбрать репозиторий → добавить переменные из `.env.local` в Settings → Environment Variables → Deploy.
Подойдёт и любой сервер с Node.js: `npm ci && npm run build && npm start`.

До публичного запуска: замените черновик `app/privacy/page.tsx`, проверьте условия TMDB (для коммерческого использования нужно отдельное соглашение), перенесите лимит AI в базу данных.

## Что читать сначала
1. `DOCUMENTATION/PROJECT_STRUCTURE.md`
2. `lib/site.ts` и `styles/theme.css` — поменяйте текст и цвет
3. `data/works.ts` — добавьте карточку
4. `components/cards/WorkCard.tsx` — первый компонент
5. `services/ai/localEngine.ts` — алгоритм подбора
