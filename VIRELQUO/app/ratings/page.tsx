import { RatingsView } from "@/features/catalog/ExtraViews";
import { getLocale } from "@/lib/locale";
import { isTmdbConfigured, trendingTmdb } from "@/services/movies/tmdb";

export default async function RatingsPage() {
  const locale = await getLocale();
  const trending = isTmdbConfigured()
    ? (await Promise.all([trendingTmdb("movie", locale), trendingTmdb("series", locale)]).catch(() => [])).flat()
    : [];
  return <RatingsView trending={trending} />;
}
