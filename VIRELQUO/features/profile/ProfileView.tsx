"use client";
// Личный кабинет: профиль, вкладки, статистика, настройки.
import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { WorkGrid } from "@/components/cards/WorkCard";
import { useI18n } from "@/components/providers/LanguageProvider";
import { DemoBadge, EmptyState, Modal, PageHeader } from "@/components/ui/Basics";
import { DEMO_USERS } from "@/data/community";
import { GENRES, TYPES } from "@/data/taxonomy";
import { useAuth } from "@/features/auth/AuthProvider";
import { emptyData, newId, update, useStore } from "@/hooks/store";
import { usePlan } from "@/hooks/usePlan";
import { cleanText, isNickname } from "@/lib/validation";
import type { Settings, Work } from "@/types";

/** Уменьшаем аватар до 160×160, чтобы он не занимал всё хранилище */
async function resizeImage(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 160;
  const side = Math.min(image.width, image.height);
  canvas.getContext("2d")!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 160, 160);
  return canvas.toDataURL("image/jpeg", 0.85);
}

const TABS = ["favorites", "history", "reviews", "collections", "people", "stats", "settings"] as const;

export function ProfileView() {
  const { t, pick } = useI18n();
  const { user, loading, signOut } = useAuth();
  const { plan, limits } = usePlan();
  const data = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("favorites");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(data.profile);
  const [error, setError] = useState("");
  const [collectionName, setCollectionName] = useState("");

  if (loading) return <p role="status" className="animate-pulse pt-12 text-muted">{t("Загрузка…", "Loading…")}</p>;
  if (!user) return (
    <div className="pt-12"><EmptyState title={t("Войдите, чтобы открыть профиль", "Sign in to see your profile")}>
      <Link href="/login" className="btn btn-primary">{t("Войти", "Sign in")}</Link>
    </EmptyState></div>
  );

  const works = (ids: string[]) => ids.map((id) => data.cache[id]).filter(Boolean) as Work[];
  const labels = { favorites: t("Избранное", "Favourites"), history: t("История", "History"), reviews: t("Отзывы", "Reviews"), collections: t("Коллекции", "Collections"), people: t("Люди", "People"), stats: t("Статистика", "Stats"), settings: t("Настройки", "Settings") };
  const following = DEMO_USERS.filter((u) => data.following.includes(u.id));
  const followers = DEMO_USERS.filter((u) => u.followsYou);
  const friends = following.filter((u) => u.followsYou);

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!cleanText(form.name, 40)) return setError(t("Введите имя.", "Enter a name."));
    if (!isNickname(form.nickname)) return setError(t("Никнейм: 3–20 латинских букв, цифр или _.", "Nickname: 3–20 latin letters, digits or _."));
    update((d) => ({ profile: { ...d.profile, name: cleanText(form.name, 40), nickname: form.nickname, bio: cleanText(form.bio, 300), avatar: form.avatar } }));
    setEditing(false);
  }

  async function chooseAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5_000_000) return setError(t("Нужна картинка до 5 МБ.", "Choose an image up to 5 MB."));
    try {
      const avatar = await resizeImage(file);
      setForm((f) => ({ ...f, avatar }));
    } catch {
      setError(t("Не удалось прочитать картинку.", "Could not read the image."));
    }
  }

  function addCollection(event: FormEvent) {
    event.preventDefault();
    const name = cleanText(collectionName, 60);
    if (!name || data.collections.length >= limits.collections) return;
    update((d) => ({ collections: [...d.collections, { id: newId(), name, isPublic: false, workIds: [] }] }));
    setCollectionName("");
  }

  const setting = (patch: Partial<Settings>) => update((d) => ({ settings: { ...d.settings, ...patch } }));

  function exportData() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    link.download = "virelquo-data.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const section = (title: string, ids: string[]) => (
    <section className="space-y-3">
      <h2 className="h2">{title}</h2>
      {ids.length ? <WorkGrid works={works(ids)} /> : <p className="text-sm text-muted">{t("Пока пусто.", "Nothing yet.")}</p>}
    </section>
  );

  // Статистика
  const done = works(data.done.map((d) => d.workId));
  const genreCount = Object.entries(done.flatMap((w) => w.genres).reduce<Record<string, number>>((acc, g) => ({ ...acc, [g]: (acc[g] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const average = data.reviews.length ? (data.reviews.reduce((s, r) => s + r.rating, 0) / data.reviews.length).toFixed(1) : "—";
  const stat = (label: string, value: string | number) => <div key={label} className="panel"><p className="font-serif text-4xl text-accent">{value}</p><p className="text-xs text-muted">{label}</p></div>;

  return (
    <div className="space-y-6 pt-8">
      <header className="panel flex flex-col gap-4 sm:flex-row sm:items-center">
        {data.profile.avatar
          ? <img src={data.profile.avatar} alt="" className="size-24 rounded-full object-cover" />
          : <div className="grid size-24 place-items-center rounded-full bg-accent-deep font-serif text-4xl">{(data.profile.name || user.email)[0]?.toUpperCase()}</div>}
        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="h2 break-words">{data.profile.name || user.email}</h1>
          <p className="text-sm text-accent">@{data.profile.nickname || "—"} · {plan === "premium" ? "Premium preview" : "Free"}</p>
          <p className="text-sm break-words text-muted">{data.profile.bio}</p>
          <p className="text-xs text-muted">{t("С нами с", "Joined")} {data.profile.joinedAt} · {t("подписчиков", "followers")} {followers.length} (demo) · {t("подписок", "following")} {following.length}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-small" onClick={() => { setForm(data.profile); setError(""); setEditing(true); }}>{t("Редактировать", "Edit")}</button>
          <button type="button" className="btn btn-small" onClick={signOut}>{t("Выйти", "Sign out")}</button>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        {TABS.map((id) => <button key={id} type="button" className="chip" aria-pressed={tab === id} onClick={() => setTab(id)}>{labels[id]}</button>)}
      </div>

      {tab === "favorites" && (["movie", "series", "book"] as const).map((type) => (
        <div key={type}>{section(`${labels.favorites}: ${pick(TYPES[type]).toLowerCase()}`, data.favorites.filter((id) => data.cache[id]?.type === type))}</div>
      ))}

      {tab === "history" && (
        <div className="space-y-8">
          {section(t("Недавно просмотрено (вы отметили)", "Watched (marked by you)"), data.done.map((d) => d.workId).filter((id) => data.cache[id]?.type !== "book"))}
          {section(t("Недавно прочитано", "Recently read"), data.done.map((d) => d.workId).filter((id) => data.cache[id]?.type === "book"))}
          {section(t("Недавно открытые страницы", "Recently opened"), data.viewed)}
          {[[t("Сохранённые подборы", "Saved picks"), data.savedSets], [t("История рекомендаций", "Recommendation history"), data.recRuns]].map(([title, runs]) => (
            <section key={title as string} className="space-y-3">
              <h2 className="h2">{title as string}</h2>
              {(runs as typeof data.recRuns).length === 0 && <p className="text-sm text-muted">{t("Пока пусто.", "Nothing yet.")}</p>}
              {(runs as typeof data.recRuns).map((run) => (
                <div key={run.id} className="panel text-sm">
                  <p className="text-muted">{run.date} · {run.query}</p>
                  <p className="flex flex-wrap gap-x-3">{works(run.workIds).map((w) => <Link key={w.id} href={`/works/${w.id}`} className="text-accent underline">{pick(w.title)}</Link>)}</p>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}

      {tab === "reviews" && (data.reviews.length ? data.reviews.map((r) => (
        <Link key={r.id} href={`/works/${r.workId}`} className="panel block">
          <p className="font-serif text-xl">{data.cache[r.workId] && pick(data.cache[r.workId].title)}</p>
          <p className="text-sm text-accent">{r.rating} / 10 · {r.date}</p>
          <p className="text-sm break-words">{r.text}</p>
        </Link>
      )) : <EmptyState title={t("Отзывов пока нет", "No reviews yet")} />)}

      {tab === "collections" && (
        <div className="space-y-5">
          <form onSubmit={addCollection} className="flex flex-col gap-2 sm:flex-row">
            <input className="input" value={collectionName} onChange={(e) => setCollectionName(e.target.value)} placeholder={t("Название коллекции", "Collection name")} aria-label={t("Название коллекции", "Collection name")} />
            <button type="submit" className="btn" disabled={data.collections.length >= limits.collections}>{t("Создать", "Create")} ({data.collections.length}/{limits.collections})</button>
          </form>
          <p className="text-xs text-muted">{t("Добавляйте произведения в коллекцию на их странице.", "Add titles to a collection from their page.")}</p>
          {data.collections.map((c) => (
            <section key={c.id} className="panel space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="h2 mr-auto break-all">{c.name}</h2>
                <button type="button" className="chip" aria-pressed={c.isPublic} onClick={() => update((d) => ({ collections: d.collections.map((x) => (x.id === c.id ? { ...x, isPublic: !x.isPublic } : x)) }))}>{c.isPublic ? t("Публичная", "Public") : t("Личная", "Private")}</button>
                <button type="button" className="chip" onClick={() => update((d) => ({ collections: d.collections.filter((x) => x.id !== c.id) }))}>{t("Удалить", "Delete")}</button>
              </div>
              <WorkGrid works={works(c.workIds)} />
            </section>
          ))}
        </div>
      )}

      {tab === "people" && (
        <div className="grid gap-4 sm:grid-cols-3">
          {[[t("Друзья (взаимные подписки)", "Friends (mutual)"), friends], [t("Подписчики (демо)", "Followers (demo)"), followers], [t("Подписки", "Following"), following]].map(([title, list]) => (
            <section key={title as string} className="panel space-y-2">
              <h2 className="text-xl">{title as string}</h2>
              {(list as typeof DEMO_USERS).map((u) => <Link key={u.id} href={`/community/users/${u.id}`} className="block text-sm text-accent">{u.name}</Link>)}
              {!(list as typeof DEMO_USERS).length && <p className="text-sm text-muted">—</p>}
            </section>
          ))}
        </div>
      )}

      {tab === "stats" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[stat(t("Просмотрено и прочитано", "Watched and read"), done.length), stat(t("В избранном", "Favourites"), data.favorites.length), stat(t("Отзывов", "Reviews"), data.reviews.length), stat(t("Средняя оценка", "Average score"), average)]}
          </div>
          {limits.advancedStats ? (
            <div className="panel space-y-3">
              <h2 className="h2">{t("Любимые жанры", "Top genres")}</h2>
              {genreCount.length === 0 && <p className="text-sm text-muted">{t("Отметьте что-нибудь просмотренным.", "Mark something as watched.")}</p>}
              {genreCount.map(([g, n]) => (
                <div key={g}><p className="text-sm">{pick(GENRES[g])} · {n}</p><div className="h-2 rounded-full bg-accent" style={{ width: `${(n / genreCount[0][1]) * 100}%` }} /></div>
              ))}
            </div>
          ) : <Link href="/premium" className="panel block text-accent">{t("Расширенная статистика доступна в Premium →", "Advanced stats are in Premium →")}</Link>}
        </div>
      )}

      {tab === "settings" && (
        <div className="panel space-y-4">
          <h2 className="h2">{t("Приватность", "Privacy")}</h2>
          <DemoBadge>{t("Начнёт действовать для других людей после подключения серверного сообщества", "Affects other people once a server community is connected")}</DemoBadge>
          <label className="block max-w-sm"><span className="label">{t("Кто видит профиль", "Profile visibility")}</span>
            <select className="input" value={data.settings.profileVisibility} onChange={(e) => setting({ profileVisibility: e.target.value as Settings["profileVisibility"] })}>
              <option value="public">{t("Все", "Everyone")}</option><option value="friends">{t("Друзья", "Friends")}</option><option value="private">{t("Только я", "Only me")}</option>
            </select></label>
          {([["showFavorites", t("Показывать избранное", "Show favourites")], ["allowMessages", t("Разрешить личные сообщения", "Allow direct messages")]] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-accent" checked={data.settings[key]} onChange={(e) => setting({ [key]: e.target.checked })} />{label}</label>
          ))}
          <h2 className="h2 pt-4">{t("Аккаунт", "Account")}</h2>
          <p className="text-sm text-muted">{user.email}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={exportData}>{t("Скачать мои данные", "Download my data")}</button>
            <button type="button" className="btn text-danger" onClick={() => confirm(t("Стереть избранное, отзывы и всё остальное?", "Erase favourites, reviews and everything else?")) && update(() => emptyData())}>{t("Очистить мои данные", "Erase my data")}</button>
          </div>
        </div>
      )}

      <Modal open={editing} onClose={() => setEditing(false)} title={t("Профиль", "Profile")}>
        <form onSubmit={saveProfile} className="space-y-3">
          <label className="block"><span className="label">{t("Аватар", "Avatar")}</span><input type="file" accept="image/*" className="input" onChange={chooseAvatar} /></label>
          {form.avatar && <img src={form.avatar} alt="" className="size-16 rounded-full" />}
          <label className="block"><span className="label">{t("Имя", "Name")}</span><input className="input" value={form.name} maxLength={40} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="block"><span className="label">{t("Никнейм", "Nickname")}</span><input className="input" value={form.nickname} maxLength={20} onChange={(e) => setForm({ ...form, nickname: e.target.value })} /></label>
          <label className="block"><span className="label">{t("О себе", "Bio")}</span><textarea className="input" rows={3} maxLength={300} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <button type="submit" className="btn btn-primary w-full">{t("Сохранить", "Save")}</button>
        </form>
      </Modal>
    </div>
  );
}
