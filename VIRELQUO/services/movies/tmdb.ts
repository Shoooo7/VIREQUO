// TMDB: фильмы и сериалы. ТОЛЬКО ДЛЯ СЕРВЕРА (используется секретный токен).
import type { Work } from "@/types";

export const isTmdbConfigured = () => Boolean(process.env.TMDB_ACCESS_TOKEN);

// Номера жанров TMDB → наши коды жанров
const GENRE_MAP: Record<number, string> = {
  18: "drama", 35: "comedy", 878: "scifi", 10765: "scifi", 14: "fantasy", 9648: "detective", 53: "thriller",
  80: "crime", 10749: "romance", 12: "adventure", 10759: "adventure", 16: "animation", 27: "horror", 10751: "family", 36: "history",
};

interface TmdbItem {
  id: number; title?: string; name?: string; original_title?: string; original_name?: string;
  overview?: string; release_date?: string; first_air_date?: string; poster_path?: string | null;
  vote_average?: number; vote_count?: number; genre_ids?: number[]; genres?: { id: number }[];
  runtime?: number; episode_run_time?: number[]; origin_country?: string[];
  production_countries?: { iso_3166_1: string }[];
  credits?: { cast?: { name: string }[]; crew?: { name: string; job: string }[] };
  created_by?: { name: string }[];
}

async function request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = `https://api.themoviedb.org/3${path}?${new URLSearchParams(params)}`;
  const response = await fetch(url, {
    headers: { authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}` },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 3600 }, // Next.js хранит ответ 1 час
  } as RequestInit);
  if (!response.ok) throw new Error(`TMDB error ${response.status}`);
  return response.json() as Promise<T>;
}

export function toWork(item: TmdbItem, type: "movie" | "series", locale: string): Work {
  const title = item.title ?? item.name ?? "—";
  const original = item.original_title ?? item.original_name ?? title;
  const date = item.release_date || item.first_air_date || "";
  const description = item.overview ?? "";
  const country = item.origin_country?.[0] ?? item.production_countries?.[0]?.iso_3166_1 ?? "";
  return {
    id: `tmdb-${type}-${item.id}`,
    type,
    title: { ru: title, en: locale === "en" ? title : original },
    year: Number(date.slice(0, 4)) || 0,
    creators: item.created_by?.map((p) => p.name) ?? item.credits?.crew?.filter((p) => p.job === "Director").map((p) => p.name) ?? [],
    cast: item.credits?.cast?.slice(0, 5).map((p) => p.name) ?? [],
    country: country.toLowerCase(),
    genres: (item.genre_ids ?? item.genres?.map((g) => g.id) ?? []).map((id) => GENRE_MAP[id]).filter(Boolean),
    moods: [],
    duration: item.runtime ?? item.episode_run_time?.[0] ?? 0,
    description: { ru: description, en: description },
    // рейтинг показываем только если голосов достаточно
    rating: item.vote_average && (item.vote_count ?? 0) >= 50 ? { value: Math.round(item.vote_average * 10) / 10, source: "TMDB" } : undefined,
    image: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : undefined,
    addedAt: date,
    source: "tmdb",
  };
}

const language = (locale: string) => (locale === "en" ? "en-US" : "ru-RU");

async function list(path: string, type: "movie" | "series", locale: string, params: Record<string, string> = {}) {
  const data = await request<{ results: TmdbItem[] }>(path, { language: language(locale), ...params });
  return data.results.map((item) => toWork(item, type, locale));
}

export const searchTmdb = async (query: string, locale: string) =>
  (await Promise.all([
    list("/search/movie", "movie", locale, { query }),
    list("/search/tv", "series", locale, { query }),
  ])).flat();

export const trendingTmdb = (type: "movie" | "series", locale: string) =>
  list(`/trending/${type === "movie" ? "movie" : "tv"}/week`, type, locale);

export const upcomingTmdb = async (locale: string) =>
  (await list("/movie/upcoming", "movie", locale)).filter((w) => w.addedAt >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.addedAt.localeCompare(b.addedAt));

export async function tmdbDetails(type: "movie" | "series", id: string, locale: string) {
  const path = `/${type === "movie" ? "movie" : "tv"}/${id}`;
  const item = await request<TmdbItem>(path, { language: language(locale), append_to_response: "credits" });
  return toWork(item, type, locale);
}
