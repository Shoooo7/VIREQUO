// ЛОКАЛЬНЫЙ АЛГОРИТМ РЕКОМЕНДАЦИЙ (не искусственный интеллект).
// 1) жёсткие фильтры отсекают неподходящее; 2) за совпадения начисляются баллы; 3) сортировка по баллам.
import { GENRES, MOODS } from "@/data/taxonomy";
import { normalize } from "@/lib/catalog";
import type { Recommendation, RecommendationRequest, Work } from "@/types";

// Веса: увеличьте число, чтобы признак влиял сильнее
export const WEIGHTS = { mood: 3, textMood: 3, genre: 2, textGenre: 2, likes: 1, textType: 0 };

/** Какой тип произведения назван в тексте: «книгу», «фильм», «series»… */
export function detectType(text: string): Work["type"] | undefined {
  const t = normalize(text);
  if (/(книг|почита|роман(?!т)|\bbook|\bnovel|\bread\b)/.test(t)) return "book";
  if (/(сериал|\bseries\b|tv show)/.test(t)) return "series";
  if (/(фильм|кино|movie|film)/.test(t)) return "movie";
  return undefined;
}

/** «Хочу посмотреть…» — значит книги не предлагаем */
const wantsToWatch = (text: string) => /(посмотр|глянуть|\bwatch)/.test(normalize(text));

export function detectMoods(text: string): string[] {
  const t = normalize(text);
  return Object.keys(MOODS).filter((key) => MOODS[key].keywords.some((word) => t.includes(normalize(word))));
}

export function detectGenres(text: string): string[] {
  const t = normalize(text);
  return Object.keys(GENRES).filter((key) => {
    // берём начало слова, чтобы «детектив», «детективы», «детективное» совпадали
    const stems = [GENRES[key].ru, GENRES[key].en].map((name) => normalize(name).slice(0, 6));
    return stems.some((stem) => t.includes(stem));
  });
}

export function lengthOf(work: Work): "short" | "medium" | "long" | undefined {
  if (!work.duration) return undefined;
  const [short, long] = work.type === "movie" ? [105, 140] : work.type === "series" ? [35, 55] : [7, 13];
  return work.duration <= short ? "short" : work.duration >= long ? "long" : "medium";
}

export function passesFilters(work: Work, r: RecommendationRequest): boolean {
  const type = r.type === "any" ? detectType(r.text) : r.type;
  return (
    (!type || work.type === type) &&
    (type || r.type !== "any" || work.type !== "book" || !wantsToWatch(r.text)) &&
    (!r.yearFrom || work.year >= r.yearFrom) &&
    (!r.yearTo || work.year <= r.yearTo) &&
    (!r.country || work.country === r.country) &&
    (!r.length || lengthOf(work) === r.length) &&
    (!r.minRating || (work.rating?.value ?? 0) >= r.minRating) &&
    !r.excludeIds.includes(work.id) &&
    !work.genres.some((g) => r.excludeGenres.includes(g))
  );
}

export function recommendLocally(works: Work[], r: RecommendationRequest, limit: number): Recommendation[] {
  const ru = r.locale === "ru";
  const textMoods = detectMoods(r.text);
  const textGenres = detectGenres(r.text);
  const likes = normalize(r.likes);
  const askedSomething = r.moods.length + r.genres.length + textMoods.length + textGenres.length > 0 || likes !== "";

  const scored = works.filter((w) => passesFilters(w, r)).map((work) => {
    let score = 0;
    const reasons: string[] = [];
    const moods = work.moods.filter((m) => r.moods.includes(m) || textMoods.includes(m));
    const genres = work.genres.filter((g) => r.genres.includes(g) || textGenres.includes(g));

    if (moods.length) {
      score += moods.reduce((sum, m) => sum + (r.moods.includes(m) ? WEIGHTS.mood : WEIGHTS.textMood), 0);
      reasons.push((ru ? "Настроение: " : "Mood: ") + moods.map((m) => MOODS[m][r.locale].toLowerCase()).join(", "));
    }
    if (genres.length) {
      score += genres.length * WEIGHTS.genre;
      reasons.push((ru ? "Жанр: " : "Genre: ") + genres.map((g) => GENRES[g][r.locale].toLowerCase()).join(", "));
    }
    if (likes) {
      const haystack = normalize([work.title.ru, work.title.en, ...work.creators, ...work.cast].join(" "));
      const hit = likes.split(/[,;]+/).map((s) => s.trim()).find((part) => part.length > 2 && haystack.includes(part));
      if (hit) {
        score += WEIGHTS.likes * 4;
        reasons.push(ru ? `Совпадает с вашим предпочтением «${hit}»` : `Matches your preference “${hit}”`);
      }
    }
    if (!reasons.length) reasons.push(ru ? "Проходит по выбранным фильтрам" : "Passes your selected filters");
    return { work, score, reasons };
  });

  return scored
    .filter((item) => !askedSomething || item.score > 0)
    .sort((a, b) => b.score - a.score || a.work.id.localeCompare(b.work.id))
    .slice(0, limit);
}
