"use client";
// Три небольшие страницы: случайный выбор, рейтинги, календарь релизов.
import Link from "next/link";
import { useState } from "react";
import { Shuffle } from "lucide-react";
import { WorkCard, WorkGrid } from "@/components/cards/WorkCard";
import { useI18n } from "@/components/providers/LanguageProvider";
import { EmptyState, PageHeader } from "@/components/ui/Basics";
import { TYPES } from "@/data/taxonomy";
import { WORKS } from "@/data/works";
import { useStore } from "@/hooks/store";
import type { Work } from "@/types";

export function RandomView() {
  const { t, pick } = useI18n();
  const [type, setType] = useState("");
  const [work, setWork] = useState<Work | null>(null);

  function roll() {
    const pool = WORKS.filter((w) => (!type || w.type === type) && w.id !== work?.id);
    setWork(pool[Math.floor(Math.random() * pool.length)]);
  }

  return (
    <div className="mx-auto max-w-xs space-y-5 text-center">
      <PageHeader title={t("Случайный выбор", "Surprise me")} />
      <div className="flex flex-wrap justify-center gap-2">
        {["", "movie", "series", "book"].map((id) => <button key={id} type="button" className="chip" aria-pressed={type === id} onClick={() => setType(id)}>{id ? pick(TYPES[id]) : t("Всё", "All")}</button>)}
      </div>
      <button type="button" className="btn btn-primary" onClick={roll}><Shuffle size={16} /> {t("Выбрать", "Pick one")}</button>
      {work && <div key={work.id} className="fade-up text-left"><WorkCard work={work} /></div>}
    </div>
  );
}

export function RatingsView({ trending }: { trending: Work[] }) {
  const { t, pick } = useI18n();
  const data = useStore();
  const rated = [...trending].filter((w) => w.rating).sort((a, b) => b.rating!.value - a.rating!.value);
  const mine = [...data.reviews].sort((a, b) => b.rating - a.rating);
  return (
    <div className="space-y-8">
      <PageHeader title={t("Рейтинги", "Ratings")}>{t("Мы не придумываем оценки: только TMDB и ваши собственные.", "No invented scores: only TMDB and your own.")}</PageHeader>
      <section className="space-y-4">
        <h2 className="h2">TMDB</h2>
        {rated.length ? <WorkGrid works={rated} /> : <EmptyState title={t("TMDB не подключён или недоступен", "TMDB is not connected or unavailable")}>{t("Добавьте TMDB_ACCESS_TOKEN в .env.local.", "Add TMDB_ACCESS_TOKEN to .env.local.")}</EmptyState>}
      </section>
      <section className="space-y-3">
        <h2 className="h2">{t("Ваши оценки", "Your scores")}</h2>
        {mine.map((r, i) => <Link key={r.id} href={`/works/${r.workId}`} className="panel flex gap-4"><span className="text-muted">{i + 1}</span><span className="flex-1">{data.cache[r.workId] && pick(data.cache[r.workId].title)}</span><span className="text-accent">{r.rating}/10</span></Link>)}
        {!mine.length && <p className="text-sm text-muted">{t("Напишите отзыв на странице произведения.", "Write a review on any title page.")}</p>}
      </section>
    </div>
  );
}

export function CalendarView({ releases, connected }: { releases: Work[]; connected: boolean }) {
  const { t, pick } = useI18n();
  return (
    <div className="space-y-4">
      <PageHeader title={t("Календарь релизов", "Release calendar")}>{t("Ближайшие кинопремьеры по данным TMDB. Даты зависят от региона.", "Upcoming films from TMDB. Dates vary by region.")}</PageHeader>
      {releases.map((w) => (
        <Link key={w.id} href={`/works/${w.id}`} className="panel flex flex-wrap items-center gap-x-5">
          <time className="font-serif text-2xl text-accent" dateTime={w.addedAt}>{w.addedAt}</time>
          <span>{pick(w.title)}</span>
        </Link>
      ))}
      {!releases.length && <EmptyState title={connected ? t("Нет данных о релизах", "No release data") : t("Календарь не подключён", "Calendar not connected")}>{!connected && t("Нужен TMDB_ACCESS_TOKEN. Выдуманные даты мы не показываем.", "Needs TMDB_ACCESS_TOKEN. We don't show made-up dates.")}</EmptyState>}
    </div>
  );
}
