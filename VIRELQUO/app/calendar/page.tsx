import { CalendarView } from "@/features/catalog/ExtraViews";
import { getLocale } from "@/lib/locale";
import { isTmdbConfigured, upcomingTmdb } from "@/services/movies/tmdb";

export default async function CalendarPage() {
  const connected = isTmdbConfigured();
  const releases = connected ? await upcomingTmdb(await getLocale()).catch(() => []) : [];
  return <CalendarView releases={releases} connected={connected} />;
}
