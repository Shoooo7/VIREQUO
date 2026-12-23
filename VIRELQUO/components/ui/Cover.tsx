"use client";
// Обложка. Если есть картинка из TMDB / Open Library — показываем её,
// иначе рисуем типографическую обложку VIRELQUO (без чужих изображений).
import { useState } from "react";
import { useI18n } from "@/components/providers/LanguageProvider";
import type { Work } from "@/types";

const PALETTES = [["#3a2f22", "#14120f"], ["#27302b", "#111412"], ["#33262a", "#141011"], ["#232a35", "#101216"], ["#3b2a20", "#16100d"]];

export function Cover({ work }: { work: Work }) {
  const { pick } = useI18n();
  const [failed, setFailed] = useState(false);
  const [from, to] = PALETTES[[...work.id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % PALETTES.length];

  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-card border border-line">
      {work.image && !failed ? (
        <img src={work.image} alt={pick(work.title)} loading="lazy" onError={() => setFailed(true)}
          className="size-full object-cover transition duration-500 group-hover:scale-105" />
      ) : (
        <div className="flex size-full flex-col justify-between p-3 transition duration-500 group-hover:scale-105 sm:p-4"
          style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}>
          <span className="text-[10px] font-semibold tracking-[0.3em] text-accent-deep">VIRELQUO</span>
          <span className="font-serif text-xl leading-tight break-words text-ink sm:text-2xl">{pick(work.title)}</span>
          <span className="border-t border-accent-deep/50 pt-2 text-xs text-accent">{work.year || "—"}</span>
        </div>
      )}
    </div>
  );
}
