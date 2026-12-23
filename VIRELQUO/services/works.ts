// Единая точка получения произведения по id (только сервер).
import { findDemoWork } from "@/data/works";
import { bookDetails } from "@/services/books/openLibrary";
import { isTmdbConfigured, tmdbDetails } from "@/services/movies/tmdb";
import type { Work } from "@/types";

export async function getWork(id: string, locale: string): Promise<Work | undefined> {
  const demo = findDemoWork(id);
  if (demo) return demo;

  // id внешних произведений имеют строгий формат — чужие строки в адрес API не попадают
  const tmdb = id.match(/^tmdb-(movie|series)-(\d+)$/);
  if (tmdb && isTmdbConfigured()) return tmdbDetails(tmdb[1] as "movie" | "series", tmdb[2], locale);

  const book = id.match(/^ol-(OL\d+W)$/);
  if (book) return bookDetails(book[1]);

  return undefined;
}
