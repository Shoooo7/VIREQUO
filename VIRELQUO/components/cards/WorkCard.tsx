"use client";
// Карточка произведения.
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { useI18n } from "@/components/providers/LanguageProvider";
import { Cover } from "@/components/ui/Cover";
import { GENRES, TYPES } from "@/data/taxonomy";
import { toggleFavorite, useStore } from "@/hooks/store";
import type { Work } from "@/types";

export function WorkCard({ work }: { work: Work }) {
  const { t, pick } = useI18n();
  const liked = useStore().favorites.includes(work.id);

  return (
    <article className="group relative min-w-0 transition duration-300 hover:-translate-y-1">
      <Link href={`/works/${work.id}`} className="block space-y-2">
        <Cover work={work} />
        <h3 className="line-clamp-2 text-lg leading-snug group-hover:text-accent">{pick(work.title)}</h3>
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
          <span>{pick(TYPES[work.type])}</span>
          <span>{work.year || "—"}</span>
          {work.rating && (
            <span className="flex items-center gap-1 text-accent" title={work.rating.source}>
              <Star size={12} fill="currentColor" /> {work.rating.value} {work.rating.source}
            </span>
          )}
        </p>
        {work.genres.length > 0 && <p className="truncate text-xs text-accent-deep">{work.genres.map((g) => pick(GENRES[g])).join(" · ")}</p>}
        <p className="line-clamp-2 text-xs leading-relaxed text-muted">{pick(work.description)}</p>
      </Link>
      <button type="button" onClick={() => toggleFavorite(work)} aria-pressed={liked}
        aria-label={liked ? t("Убрать из избранного", "Remove from favourites") : t("В избранное", "Add to favourites")}
        className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-bg/80 text-ink backdrop-blur transition hover:text-accent aria-pressed:text-accent">
        <Heart size={18} fill={liked ? "currentColor" : "none"} />
      </button>
    </article>
  );
}

export function WorkGrid({ works }: { works: Work[] }) {
  return <div className="card-grid">{works.map((w) => <WorkCard key={w.id} work={w} />)}</div>;
}

/** Горизонтальная лента карточек для главной страницы */
export function WorkRow({ title, works, href, note }: { title: string; works: Work[]; href?: string; note?: string }) {
  const { t } = useI18n();
  if (!works.length) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="h2">{title}</h2>
          {note && <p className="text-xs text-muted">{note}</p>}
        </div>
        {href && <Link href={href} className="shrink-0 text-sm text-accent hover:underline">{t("Все", "See all")} →</Link>}
      </div>
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pt-1 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
        {works.map((w) => <div key={w.id} className="w-40 shrink-0 snap-start sm:w-48"><WorkCard work={w} /></div>)}
      </div>
    </section>
  );
}
