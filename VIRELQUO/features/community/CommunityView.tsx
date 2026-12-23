"use client";
// Сообщество (демо): лента, люди, сообщения, уведомления, модерация.
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Flag, Heart } from "lucide-react";
import { useI18n } from "@/components/providers/LanguageProvider";
import { DemoBadge, EmptyState, PageHeader } from "@/components/ui/Basics";
import { DEMO_POSTS, DEMO_USERS } from "@/data/community";
import { useAuth } from "@/features/auth/AuthProvider";
import { newId, report, today, toggleFollow, toggleLike, update, useStore } from "@/hooks/store";
import { normalize } from "@/lib/catalog";
import { cleanText } from "@/lib/validation";
import type { Post } from "@/types";

/** Маленькая форма «поле + кнопка» */
export function SendForm({ label, button, onSend }: { label: string; button: string; onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = cleanText(text, 1000);
    if (!clean) return;
    onSend(clean);
    setText("");
  }
  return (
    <form onSubmit={submit} className="flex gap-2">
      <input className="input" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder={label} aria-label={label} />
      <button type="submit" className="btn">{button}</button>
    </form>
  );
}

export function followUser(userId: string, isFollowing: boolean) {
  toggleFollow(userId);
  const person = DEMO_USERS.find((u) => u.id === userId);
  if (person && !isFollowing && person.followsYou) {
    update((d) => ({ notifications: [{ id: newId(), date: today(), read: false, text: { ru: `${person.name}: теперь вы друзья`, en: `You and ${person.name} are now friends` } }, ...d.notifications] }));
  }
}

const TABS = ["feed", "people", "messages", "notifications", "moderation"] as const;

export function CommunityView() {
  const { t, pick } = useI18n();
  const { user } = useAuth();
  const data = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("feed");
  const [search, setSearch] = useState("");
  const [chat, setChat] = useState(DEMO_USERS[0].id);

  const posts = [...data.posts, ...DEMO_POSTS].filter((p) => !data.hidden.includes(p.id));
  const name = (id: string) => DEMO_USERS.find((u) => u.id === id)?.name ?? (data.profile.name || t("Вы", "You"));
  const people = DEMO_USERS.filter((u) => normalize(`${u.name} ${u.nickname}`).includes(normalize(search)));
  const unread = data.notifications.filter((n) => !n.read).length;
  const labels = { feed: t("Лента", "Feed"), people: t("Люди", "People"), messages: t("Сообщения", "Messages"), notifications: `${t("Уведомления", "Notifications")}${unread ? ` (${unread})` : ""}`, moderation: t("Модерация", "Moderation") };

  const needLogin = <p className="text-sm text-muted"><Link href="/login" className="text-accent underline">{t("Войдите", "Sign in")}</Link> {t("чтобы участвовать.", "to take part.")}</p>;

  const addComment = (postId: string, text: string) =>
    update((d) => ({ comments: { ...d.comments, [postId]: [...(d.comments[postId] ?? []), { id: newId(), authorId: "me", text, date: today() }] } }));

  function renderPost(post: Post) {
    const liked = data.likes.includes(post.id);
    const mine = post.authorId === "me";
    return (
      <article key={post.id} className="panel space-y-3">
        <p className="text-sm text-accent">
          {mine ? name("me") : <Link href={`/community/users/${post.authorId}`}>{name(post.authorId)}</Link>} <span className="text-muted">· {post.date}</span>
        </p>
        <p className="break-words">{post.text}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip gap-1" aria-pressed={liked} disabled={!user} onClick={() => toggleLike(post.id)}><Heart size={13} /> {liked ? 1 : 0}</button>
          {mine
            ? <button type="button" className="chip" onClick={() => update((d) => ({ posts: d.posts.filter((p) => p.id !== post.id) }))}>{t("Удалить", "Delete")}</button>
            : <button type="button" className="chip gap-1" disabled={data.reports.some((r) => r.targetId === post.id)} onClick={() => report(post.id, "post")}><Flag size={13} /> {data.reports.some((r) => r.targetId === post.id) ? t("Жалоба принята", "Reported") : t("Пожаловаться", "Report")}</button>}
        </div>
        {[...post.comments, ...(data.comments[post.id] ?? [])].map((c) => <p key={c.id} className="border-l border-accent-deep pl-3 text-sm break-words"><span className="text-muted">{name(c.authorId)}: </span>{c.text}</p>)}
        {user && <SendForm label={t("Комментарий", "Comment")} button="→" onSend={(text) => addComment(post.id, text)} />}
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader eyebrow="Community" title={t("Сообщество", "Community")}>
        <DemoBadge>{t("Демо: пользователи вымышлены, ваши записи видны только вам", "Demo: people are fictional, only you see your posts")}</DemoBadge>
      </PageHeader>
      <div className="flex flex-wrap gap-2">{TABS.map((id) => <button key={id} type="button" className="chip" aria-pressed={tab === id} onClick={() => setTab(id)}>{labels[id]}</button>)}</div>

      {tab === "feed" && (
        <div className="space-y-4">
          {user ? <SendForm label={t("Чем поделиться?", "Share something")} button={t("Опубликовать", "Post")} onSend={(text) => update((d) => ({ posts: [{ id: newId(), authorId: "me", text, date: today(), comments: [] }, ...d.posts] }))} /> : needLogin}
          {posts.map(renderPost)}
        </div>
      )}

      {tab === "people" && (
        <div className="space-y-3">
          <input type="search" className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("Поиск пользователей", "Find people")} aria-label={t("Поиск пользователей", "Find people")} />
          {people.map((u) => {
            const followed = data.following.includes(u.id);
            return (
              <div key={u.id} className="panel flex items-center gap-3">
                <Link href={`/community/users/${u.id}`} className="min-w-0 flex-1"><p className="text-accent">{u.name}</p><p className="text-sm text-muted">{pick(u.bio)}</p></Link>
                <button type="button" className="btn btn-small" disabled={!user} onClick={() => followUser(u.id, followed)}>{followed ? (u.followsYou ? t("Друзья ✓", "Friends ✓") : t("Вы подписаны", "Following")) : t("Подписаться", "Follow")}</button>
              </div>
            );
          })}
          {!people.length && <EmptyState title={t("Никого не найдено", "No one found")} />}
          {!user && needLogin}
        </div>
      )}

      {tab === "messages" && (!user ? needLogin : (
        <div className="panel space-y-4">
          <select className="input" value={chat} onChange={(e) => setChat(e.target.value)} aria-label={t("Собеседник", "Recipient")}>
            {DEMO_USERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <p className="text-xs text-muted">{t("Демо-собеседники не отвечают: сообщения сохраняются только у вас.", "Demo users never reply; messages are stored only for you.")}</p>
          {data.messages.filter((m) => m.withUserId === chat).map((m) => <p key={m.id} className="ml-auto w-fit max-w-[80%] rounded-2xl bg-accent/20 px-4 py-2 text-sm break-words">{m.text}</p>)}
          <SendForm label={t("Сообщение", "Message")} button="→" onSend={(text) => update((d) => ({ messages: [...d.messages, { id: newId(), withUserId: chat, fromMe: true, text, date: today() }] }))} />
        </div>
      ))}

      {tab === "notifications" && (
        <div className="space-y-3">
          {data.notifications.length > 0 && <button type="button" className="btn btn-small" onClick={() => update((d) => ({ notifications: d.notifications.map((n) => ({ ...n, read: true })) }))}>{t("Всё прочитано", "Mark all read")}</button>}
          {data.notifications.map((n) => <p key={n.id} className={`panel text-sm ${n.read ? "text-muted" : "border-accent"}`}>{pick(n.text)} · {n.date}</p>)}
          {!data.notifications.length && <EmptyState title={t("Уведомлений нет", "No notifications")}>{t("Подпишитесь на Миру или Аду.", "Try following Mira or Ada.")}</EmptyState>}
        </div>
      )}

      {tab === "moderation" && (
        <div className="space-y-3">
          <p className="text-sm text-muted">{t("Демонстрация экрана модератора по вашим жалобам. На сервере доступ даёт роль moderator (RLS).", "A demo moderator screen for your reports. On the server access requires the moderator role (RLS).")}</p>
          {data.reports.map((r) => (
            <div key={r.id} className="panel flex flex-wrap items-center gap-2 text-sm">
              <span className="mr-auto break-all">{r.date} · {r.targetId} · {r.reason} · {r.status}</span>
              {r.status === "open" && (
                <>
                  <button type="button" className="chip" onClick={() => update((d) => ({ hidden: [...d.hidden, r.targetId], reports: d.reports.map((x) => (x.id === r.id ? { ...x, status: "resolved" } : x)) }))}>{t("Скрыть запись", "Hide item")}</button>
                  <button type="button" className="chip" onClick={() => update((d) => ({ reports: d.reports.map((x) => (x.id === r.id ? { ...x, status: "resolved" } : x)) }))}>{t("Отклонить", "Dismiss")}</button>
                </>
              )}
            </div>
          ))}
          {!data.reports.length && <EmptyState title={t("Жалоб нет", "No reports")} />}
        </div>
      )}
    </div>
  );
}
