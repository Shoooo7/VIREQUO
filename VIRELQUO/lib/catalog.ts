// Поиск, фильтрация и сортировка. Чистые функции: получают данные и возвращают новые.
import { GENRES } from "@/data/taxonomy";
import type { Work } from "@/types";

export interface CatalogFilters {
  query: string;
  field: "all" | "title" | "author" | "director" | "actor" | "genre";
  type: string;
  genre: string;
  country: string;
  yearFrom: string;
  yearTo: string;
  minRating: string;
  sort: "newest" | "oldest" | "title" | "rating" | "added";
}

export const EMPTY_FILTERS: CatalogFilters = {
  query: "", field: "all", type: "", genre: "", country: "",
  yearFrom: "", yearTo: "", minRating: "", sort: "added",
};

/** Приводим текст к одному виду: строчные буквы, «ё» = «е» */
export function normalize(text: string): string {
  return text.toLowerCase().replaceAll("ё", "е").trim();
}

function searchableText(work: Work, field: CatalogFilters["field"]): string {
  const title = `${work.title.ru} ${work.title.en}`;
  const genres = work.genres.map((g) => `${GENRES[g]?.ru} ${GENRES[g]?.en}`).join(" ");
  const creators = work.creators.join(" ");
  const cast = work.cast.join(" ");
  switch (field) {
    case "title": return title;
    case "author": return work.type === "book" ? creators : "";
    case "director": return work.type === "book" ? "" : creators;
    case "actor": return cast;
    case "genre": return genres;
    default: return `${title} ${creators} ${cast} ${genres}`;
  }
}

export function filterWorks(works: Work[], f: CatalogFilters): Work[] {
  const query = normalize(f.query);
  const result = works.filter((work) =>
    (!query || normalize(searchableText(work, f.field)).includes(query)) &&
    (!f.type || work.type === f.type) &&
    (!f.genre || work.genres.includes(f.genre)) &&
    (!f.country || work.country === f.country) &&
    (!f.yearFrom || work.year >= Number(f.yearFrom)) &&
    (!f.yearTo || work.year <= Number(f.yearTo)) &&
    (!f.minRating || (work.rating?.value ?? 0) >= Number(f.minRating)),
  );
  const sorters: Record<CatalogFilters["sort"], (a: Work, b: Work) => number> = {
    newest: (a, b) => b.year - a.year,
    oldest: (a, b) => a.year - b.year,
    title: (a, b) => a.title.en.localeCompare(b.title.en),
    rating: (a, b) => (b.rating?.value ?? 0) - (a.rating?.value ?? 0),
    added: (a, b) => b.addedAt.localeCompare(a.addedAt),
  };
  return result.sort(sorters[f.sort]);
}

/** Одно и то же произведение для всех в течение суток */
export function workOfTheDay(works: Work[], date = new Date()): Work {
  const dayNumber = Math.floor(date.getTime() / 86_400_000);
  return works[dayNumber % works.length];
}
