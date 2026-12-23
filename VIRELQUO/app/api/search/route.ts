// GET /api/search?q=...&locale=ru — поиск во внешних базах (TMDB и Open Library).
import { cleanText } from "@/lib/validation";
import { searchBooks } from "@/services/books/openLibrary";
import { isTmdbConfigured, searchTmdb } from "@/services/movies/tmdb";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = cleanText(params.get("q"), 100);
  if (query.length < 2) return Response.json({ items: [], failed: [] });

  const sources = [
    { name: "Open Library", run: () => searchBooks(query) },
    ...(isTmdbConfigured() ? [{ name: "TMDB", run: () => searchTmdb(query, params.get("locale") ?? "ru") }] : []),
  ];
  // Если один источник упал, остальные всё равно покажутся
  const results = await Promise.allSettled(sources.map((s) => s.run()));
  return Response.json({
    items: results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
    failed: sources.filter((_, i) => results[i].status === "rejected").map((s) => s.name),
    tmdb: isTmdbConfigured(),
  });
}
