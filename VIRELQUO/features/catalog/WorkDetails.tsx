"use client";
// Подробная страница произведения.
import { useEffect, useState, type FormEvent } from "react";
import { Check, ExternalLink, Flag, Heart } from "lucide-react";
import { WorkRow } from "@/components/cards/WorkCard";
import { useI18n } from "@/components/providers/LanguageProvider";
import { Modal } from "@/components/ui/Basics";
import { Cover } from "@/components/ui/Cover";
import { COUNTRIES, GENRES, MOODS, TYPES } from "@/data/taxonomy";
import { WORKS } from "@/data/works";
import { markViewed, newId, report, today, toggleDone, toggleFavorite, toggleInCollection, update, useStore } from "@/hooks/store";
import { cleanText } from "@/lib/validation";
import type { Work } from "@/types";

/** Только поиск на легальных сервисах */
function legalLinks(work: Work): [string, string][] {
  const q = encodeURIComponent(`${work.title.en} ${work.type === "book" ? work.creators[0] ?? "" : ""}`.trim());
  return work.type === "book"
    ? [["Open Library", `https://openlibrary.org/search?q=${q}`], ["Google Books", `https://books.google.com/books?q=${q}`], ["Project Gutenberg", `https://www.gutenberg.org/ebooks/search/?query=${q}`]]
    : [["JustWatch", `https://www.justwatch.com/us/search?q=${q}`], ["TMDB", `https://www.themoviedb.org/search?query=${q}`]];
}

export function WorkDetails({ work }: { work: Work }) {
  const { t, pick } = useI18n();
  const data = useStore();
  const myReview = data.reviews.find((r) => r.workId === work.id);
  const [rating, setRating] = useState(8);
  const [text, setText] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const liked = data.favorites.includes(work.id);
  const done = data.done.some((x) => x.workId === work.id);
  const similar = WORKS.filter((w) => w.id !== work.id && w.genres.some((g) => work.genres.includes(g))).slice(0, 8);

  useEffect(() => markViewed(work), [work.id]); // «Недавно просмотренное»

  function saveReview(event: FormEvent) {
    event.preventDefault();
    const body = cleanText(text, 1000);
    if (!body) return;
    update((d) => ({ reviews: [{ id: newId(), workId: work.id, rating, text: body, date: today() }, ...d.reviews.filter((r) => r.workId !== work.id)], cache: { ...d.cache, [work.id]: work } }));
    setText("");
  }

  const facts: [string, string][] = [
    [t("Год", "Year"), work.year ? String(work.year) : ""],
    [work.type === "book" ? t("Автор", "Author") : t("Режиссёр / создатели", "Director / creators"), (work.type === "book" ? work.creators.slice(0, 1) : work.creators).join(", ")],
    [t("В ролях", "Cast"), work.cast.join(", ")],
    [t("Страна", "Country"), COUNTRIES[work.country] ? pick(COUNTRIES[work.country]) : work.country.toUpperCase()],
    [t("Продолжительность", "Length"), work.duration ? (work.type === "book" ? `≈ ${work.duration} ${t("ч чтения", "h of reading")}` : `${work.duration} ${work.type === "series" ? t("мин серия", "min episodes") : t("мин", "min")}`) : ""],
    [t("Рейтинг", "Rating"), work.rating ? `${work.rating.value} / 10 (${work.rating.source})` : t("нет достоверных данных", "no reliable data")],
  ];

  return (
    <article className="space-y-12 pt-8">
      <div className="fade-up grid gap-8 md:grid-cols-[280px_1fr]">
        <div className="mx-auto w-56 md:w-full"><Cover work={work} /></div>
        <div className="space-y-5">
          <p className="eyebrow">{pick(TYPES[work.type])}</p>
          <h1 className="h1">{pick(work.title)}</h1>
          <p className="flex flex-wrap gap-2">
            {work.genres.map((g) => <span key={g} className="chip">{pick(GENRES[g])}</span>)}
            {work.moods.map((m) => <span key={m} className="badge-demo">{pick(MOODS[m])}</span>)}
          </p>
          <p className="max-w-2xl leading-relaxed">{pick(work.description) || t("Описание отсутствует.", "No description.")}</p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => toggleFavorite(work)}>
              <Heart size={16} fill={liked ? "currentColor" : "none"} /> {liked ? t("В избранном", "Saved") : t("В избранное", "Add to favourites")}
            </button>
            <button type="button" className="btn" onClick={() => toggleDone(work)} aria-pressed={done}>
              <Check size={16} /> {done ? (work.type === "book" ? t("Прочитано ✓", "Read ✓") : t("Просмотрено ✓", "Watched ✓")) : (work.type === "book" ? t("Отметить прочитанным", "Mark as read") : t("Отметить просмотренным", "Mark as watched"))}
            </button>
            <button type="button" className="btn" onClick={() => setReportOpen(true)}><Flag size={16} /> {t("Ошибка в данных", "Report an error")}</button>
          </div>
          {data.collections.length > 0 && (
            <div className="space-y-2">
              <p className="label">{t("Коллекции", "Collections")}</p>
              <div className="flex flex-wrap gap-2">
                {data.collections.map((c) => <button key={c.id} type="button" className="chip" aria-pressed={c.workIds.includes(work.id)} onClick={() => toggleInCollection(c.id, work)}>{c.name}</button>)}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <p className="label">{t("Где найти легально (внешние сайты)", "Find it legally (external sites)")}</p>
            <div className="flex flex-wrap gap-2">
              {legalLinks(work).map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="btn btn-small">{name} <ExternalLink size={13} /></a>)}
            </div>
          </div>
        </div>
      </div>

      <section className="max-w-2xl space-y-4">
        <h2 className="h2">{t("Ваш отзыв", "Your review")}</h2>
        {myReview && (
          <div className="panel space-y-2">
            <p className="text-accent">{myReview.rating} / 10 · {myReview.date}</p>
            <p className="break-words">{myReview.text}</p>
            <button type="button" className="btn btn-small" onClick={() => update((d) => ({ reviews: d.reviews.filter((r) => r.id !== myReview.id) }))}>{t("Удалить", "Delete")}</button>
          </div>
        )}
        <form onSubmit={saveReview} className="space-y-3">
          <label className="block"><span className="label">{t("Оценка", "Score")}: {rating} / 10</span>
            <input type="range" min={1} max={10} value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full accent-accent" /></label>
          <textarea className="input" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Что вы думаете?", "What did you think?")} aria-label={t("Текст отзыва", "Review text")} required />
          <button type="submit" className="btn">{myReview ? t("Заменить отзыв", "Replace review") : t("Опубликовать", "Save review")}</button>
        </form>
      </section>

      <WorkRow title={t("Похожее по жанрам", "Similar genres")} works={similar} />

      <Modal open={reportOpen} onClose={() => { setReportOpen(false); setReported(false); }} title={t("Сообщить об ошибке", "Report an error")}>
        {reported ? <p>{t("Записано в локальный список жалоб (демо: никуда не отправляется).", "Saved to the local report list (demo: not sent anywhere).")}</p> : (
          <div className="flex flex-wrap gap-2">
            {[t("Неверные факты", "Wrong facts"), t("Неподходящий контент", "Inappropriate content"), t("Нерабочая ссылка", "Broken link")].map((reason) => (
              <button key={reason} type="button" className="btn btn-small" onClick={() => { report(work.id, reason); setReported(true); }}>{reason}</button>
            ))}
          </div>
        )}
      </Modal>
    </article>
  );
}
