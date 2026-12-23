import { HomeView } from "@/features/home/HomeView";
import { getLocale } from "@/lib/locale";
import { isTmdbConfigured, trendingTmdb } from "@/services/movies/tmdb";

export default async function HomePage() {
  const locale = await getLocale();
  const load = (type: "movie" | "series") => (isTmdbConfigured() ? trendingTmdb(type, locale).catch(() => []) : Promise.resolve([]));
  const [movies, series] = await Promise.all([load("movie"), load("series")]);
  return <HomeView movies={movies} series={series} />;
}
