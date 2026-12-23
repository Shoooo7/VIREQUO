# База данных и Supabase

## Подключение
1. Создайте проект на supabase.com.
2. SQL Editor → вставьте весь `supabase/schema.sql` → Run (один раз, на пустом проекте).
3. Project Settings → API: URL, anon key и service_role key в `.env.local`. **service_role никому не показывайте.**
4. Authentication → URL Configuration: Site URL `http://localhost:3000`, в Redirect URLs добавьте `http://localhost:3000/**` (после публикации — адрес сайта).
5. Authentication → Providers → Email: включите Confirm email. Для боевого сайта настройте свой SMTP.

## Таблицы
| Таблица | Зачем | Использует ли сайт сейчас |
|---|---|---|
| `user_state` | личные данные одним JSON | да |
| `subscriptions` | тариф | да (читает сервер) |
| `profiles` | публичный профиль, создаётся триггером | пока нет |
| `posts`, `comments`, `likes`, `follows`, `messages`, `notifications`, `reports`, `moderators` | сообщество | пока нет |

## RLS простыми словами
Anon key виден всем, поэтому защищают правила в самой базе. Пример: `using (user_id = auth.uid())` — «только свои строки». Нет политики — нет доступа.

## Выдать Premium для проверки
```sql
insert into subscriptions (user_id, plan) values ('UUID из Authentication → Users', 'premium');
```
Это включает серверные лимиты. Платежей нет: в будущем эту строку должен писать серверный обработчик платёжной системы.

## Как перенести сообщество на сервер
Замените действия в `CommunityView.tsx` на запросы, например:
```ts
await supabase.from("posts").insert({ body: text });
const { data } = await supabase.from("posts").select("*").order("created_at", { ascending: false });
```
RLS уже запрещает писать от чужого имени. Дополнительно нужны: ограничение частоты сообщений и блокировка пользователей.

## Ограничения облачной копии
`user_state` хранит всё одной записью: при одновременной работе с двух устройств побеждает последнее сохранение. Гостевые данные при входе не переносятся в аккаунт.
