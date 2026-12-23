-- VIRELQUO: схема базы для Supabase. Выполните целиком в SQL Editor нового проекта.
-- Принцип: на КАЖДОЙ таблице включён RLS. Чего нет в политиках — то запрещено.

-- ───── Таблицы ─────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '' check (char_length(name) <= 40),
  nickname text unique check (nickname ~ '^[a-zA-Z0-9_]{3,20}$'),
  bio text not null default '' check (char_length(bio) <= 300),
  visibility text not null default 'public' check (visibility in ('public', 'friends', 'private')),
  allow_messages boolean not null default true,
  created_at timestamptz not null default now()
);

-- Личные данные приложения (избранное, история, отзывы, коллекции) одним JSON
create table public.user_state (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (pg_column_size(data) < 1000000),
  updated_at timestamptz not null default now()
);

-- Подписку меняет только сервер (service_role). У пользователей прав на запись нет.
create table public.subscriptions (
  user_id uuid primary key references auth.users on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'premium')),
  expires_at timestamptz
);

create table public.moderators (user_id uuid primary key references auth.users on delete cascade);

create table public.follows (
  follower_id uuid not null references public.profiles on delete cascade,
  following_id uuid not null references public.profiles on delete cascade,
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table public.likes (
  post_id uuid not null references public.posts on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  primary key (post_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null default auth.uid() references public.profiles on delete cascade,
  recipient_id uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  kind text not null,
  actor_id uuid references public.profiles on delete cascade,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles on delete cascade,
  target_type text not null check (target_type in ('post', 'comment', 'user', 'work')),
  target_id text not null check (char_length(target_id) <= 100),
  reason text not null check (char_length(reason) <= 500),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

-- ───── Вспомогательные функции ─────
create function public.is_moderator() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.moderators where user_id = auth.uid()) $$;

create function public.is_friend(other uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.follows where follower_id = auth.uid() and following_id = other)
      and exists (select 1 from public.follows where follower_id = other and following_id = auth.uid()) $$;

create function public.accepts_messages(other uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select coalesce((select allow_messages from public.profiles where id = other), false) $$;

-- Профиль создаётся автоматически при регистрации
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name) values (new.id, left(coalesce(new.raw_user_meta_data ->> 'name', ''), 40));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Уведомление о новом подписчике (клиент сам создавать уведомления не может)
create function public.notify_follow() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, kind, actor_id) values (new.following_id, 'follow', new.follower_id);
  return new;
end $$;
create trigger on_follow after insert on public.follows for each row execute function public.notify_follow();

-- ───── RLS ─────
alter table public.profiles enable row level security;
alter table public.user_state enable row level security;
alter table public.subscriptions enable row level security;
alter table public.moderators enable row level security;
alter table public.follows enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;

create policy "profiles read" on public.profiles for select to authenticated
  using (id = auth.uid() or visibility = 'public' or (visibility = 'friends' and public.is_friend(id)));
create policy "profiles update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "state own" on public.user_state for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "subscription read own" on public.subscriptions for select to authenticated using (user_id = auth.uid());

create policy "follows read own" on public.follows for select to authenticated
  using (follower_id = auth.uid() or following_id = auth.uid());
create policy "follows insert" on public.follows for insert to authenticated with check (follower_id = auth.uid());
create policy "follows delete" on public.follows for delete to authenticated using (follower_id = auth.uid());

create policy "posts read" on public.posts for select to authenticated
  using (not hidden or author_id = auth.uid() or public.is_moderator());
create policy "posts insert" on public.posts for insert to authenticated with check (author_id = auth.uid());
create policy "posts update own" on public.posts for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "posts delete" on public.posts for delete to authenticated using (author_id = auth.uid() or public.is_moderator());
-- автор может менять только текст, но не снять скрытие модератором
revoke update on public.posts from anon, authenticated;
grant update (body) on public.posts to authenticated;

create function public.moderate_post(post uuid, hide boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_moderator() then raise exception 'forbidden'; end if;
  update public.posts set hidden = hide where id = post;
end $$;

-- комментарии и лайки видны только там, где видна сама публикация
create policy "comments read" on public.comments for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy "comments insert" on public.comments for insert to authenticated
  with check (author_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id));
create policy "comments delete" on public.comments for delete to authenticated using (author_id = auth.uid() or public.is_moderator());

create policy "likes read" on public.likes for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy "likes insert" on public.likes for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id));
create policy "likes delete" on public.likes for delete to authenticated using (user_id = auth.uid());

create policy "messages read" on public.messages for select to authenticated
  using (auth.uid() in (sender_id, recipient_id));
create policy "messages send" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.accepts_messages(recipient_id));

create policy "notifications read" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications update" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reports insert" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open');
create policy "reports read" on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_moderator());
create policy "reports resolve" on public.reports for update to authenticated
  using (public.is_moderator()) with check (public.is_moderator());

-- Назначить модератора (выполняется вами в SQL Editor):
-- insert into public.moderators (user_id) values ('UUID-пользователя');
