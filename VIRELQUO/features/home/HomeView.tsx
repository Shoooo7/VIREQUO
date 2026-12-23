"use client";
// Главная страница. Порядок блоков на сайте = порядок блоков в этом файле.
import Link from "next/link";
import { useState } from "react";
import { BookOpen, Compass, ShieldCheck, Shuffle, Sparkles } from "lucide-react";
import { WorkRow } from "@/components/cards/WorkCard";
import { useI18n } from "@/components/providers/LanguageProvider";
import { Cover } from "@/components/ui/Cover";
import { MOODS } from "@/data/taxonomy";
import { WORKS } from "@/data/works";
import { useStore } from "@/hooks/store";
import { workOfTheDay } from "@/lib/catalog";
import { SITE } from "@/lib/site";
import { recommendLocally } from "@/services/ai/localEngine";
import type { Work, WorkType } from "@/types";

const byType = (type: WorkType) => WORKS.filter((w) => w.type === type);
// Ручные редакционные списки: меняйте id, чтобы менять состав блоков
const pickIds = (ids: string[]) => ids.map((id) => WORKS.find((w) => w.id === id)!).filter(Boolean);
const WEEK = ["severance", "master-margarita", "knives-out", "solaris", "ted-lasso", "arrival"];

export function HomeView({ movies, series }: { movies: Work[]; series: Work[] }) {
  const { t, pick, locale } = useI18n();
  const data = useStore();
  const [mood, setMood] = useState("mysterious");
  const daily = workOfTheDay(WORKS);
  const hero = SITE.hero[locale];
  const demoNote = t("Редакционная подборка (демо)", "Editorial selection (demo)");
  const tmdbNote = t("Тренды недели по данным TMDB", "This week's trends from TMDB");

  // Персональные рекомендации: по настроениям и жанрам вашего избранного
  const favorites = data.favorites.map((id) => data.cache[id]).filter(Boolean);
  const personal = favorites.length
    ? recommendLocally(WORKS, {
        type: "any", moods: [...new Set(favorites.flatMap((w) => w.moods))].slice(0, 4),
        genres: [...new Set(favorites.flatMap((w) => w.genres))].slice(0, 4),
        excludeIds: data.favorites, excludeGenres: [], likes: "", text: "", locale,
      }, 8).map((r) => r.work)
    : [];

  const features = [
    { icon: Sparkles, title: t("Подбор под настроение", "Mood matching"), text: t("С объяснением, почему произведение подходит.", "Every pick comes with a reason.") },
    { icon: BookOpen, title: t("Кино и книги вместе", "Screen and page"), text: t("Фильмы, сериалы и книги в одном месте.", "Films, series and books in one place.") },
    { icon: ShieldCheck, title: t("Без выдуманных оценок", "No made-up scores"), text: t("Рейтинг виден только из настоящего источника.", "Ratings only from a real source.") },
    { icon: Compass, title: t("Легальные источники", "Legal sources"), text: t("Ссылки на официальные сервисы и библиотеки.", "Links to official services and libraries.") },
  ];

  return (
    <div className="space-y-16">
      <section className="fade-up grid items-center gap-10 py-12 lg:grid-cols-[1.3fr_1fr] lg:py-24">
        <div className="space-y-6">
          <p className="eyebrow">{SITE.slogan}</p>
          <h1 className="font-serif text-5xl leading-[1.05] font-semibold sm:text-7xl">{hero.title}</h1>
          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">{hero.text}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/recommendations" className="btn btn-primary"><Sparkles size={16} /> {t("Начать подбор", "Start matching")}</Link>
            <Link href="/random" className="btn"><Shuffle size={16} /> {t("Случайный выбор", "Surprise me")}</Link>
          </div>
        </div>
        <Link href={`/works/${daily.id}`} className="group panel grid grid-cols-[40%_1fr] items-center gap-4">
          <Cover work={daily} />
          <div className="space-y-2">
            <p className="eyebrow">{t("Произведение дня", "Pick of the day")}</p>
            <p className="font-serif text-2xl sm:text-3xl">{pick(daily.title)}</p>
            <p className="text-sm text-muted">{pick(daily.description)}</p>
          </div>
        </Link>
      </section>

      <WorkRow title={t("Популярные фильмы", "Popular films")} works={movies.length ? movies : byType("movie")} note={movies.length ? tmdbNote : demoNote} href="/catalog?type=movie" />
      <WorkRow title={t("Популярные сериалы", "Popular series")} works={series.length ? series : byType("series")} note={series.length ? tmdbNote : demoNote} href="/catalog?type=series" />
      <WorkRow title={t("Популярные книги", "Popular books")} works={byType("book")} note={demoNote} href="/catalog?type=book" />

      {personal.length ? (
        <WorkRow title={t("Для вас", "For you")} works={personal} note={t("По вашему избранному (локальный алгоритм)", "Based on your favourites (local algorithm)")} />
      ) : (
        <section className="panel space-y-3">
          <h2 className="h2">{t("Персональные рекомендации", "Personal picks")}</h2>
          <p className="text-sm text-muted">{t("Отметьте сердечком несколько произведений — здесь появится подборка для вас.", "Heart a few titles and your picks will appear here.")}</p>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="h2">{t("Подборки по настроению", "Browse by mood")}</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(MOODS).map(([id, label]) => (
            <button key={id} type="button" className="chip" aria-pressed={mood === id} onClick={() => setMood(id)}>{pick(label)}</button>
          ))}
        </div>
        <WorkRow title={pick(MOODS[mood])} works={WORKS.filter((w) => w.moods.includes(mood))} />
      </section>

      <WorkRow title={t("Выбор недели", "This week")} works={pickIds(WEEK)} note={demoNote} />
      <WorkRow title={t("Недавно добавленные", "Recently added")} works={[...WORKS].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 8)} />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="panel space-y-2">
            <Icon className="text-accent" size={22} />
            <h3 className="text-xl">{title}</h3>
            <p className="text-sm text-muted">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
