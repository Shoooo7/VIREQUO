// Open Library: книги. Ключ не нужен.
import type { Work } from "@/types";

const headers = () => ({ "user-agent": `VIRELQUO (${process.env.OPENLIBRARY_CONTACT || "local development"})` });
const cover = (id?: number) => (id && id > 0 ? `https://covers.openlibrary.org/b/id/${id}-L.jpg` : undefined);

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`https://openlibrary.org${path}`, { headers: headers(), signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Open Library error ${response.status}`);
  return response.json() as Promise<T>;
}

function makeBook(key: string, title: string, year: number, authors: string[], description: string, coverId?: number): Work {
  return {
    id: `ol-${key.replace("/works/", "")}`, type: "book", title: { ru: title, en: title }, year, creators: authors,
    cast: [], country: "", genres: [], moods: [], duration: 0,
    description: { ru: description, en: description }, image: cover(coverId), addedAt: "", source: "openlibrary",
  };
}

export async function searchBooks(query: string): Promise<Work[]> {
  const params = new URLSearchParams({ q: query, limit: "12", fields: "key,title,author_name,first_publish_year,cover_i" });
  const data = await request<{ docs: { key: string; title: string; author_name?: string[]; first_publish_year?: number; cover_i?: number }[] }>(`/search.json?${params}`);
  return data.docs.map((d) => makeBook(d.key, d.title, d.first_publish_year ?? 0, d.author_name ?? [], "", d.cover_i));
}

export async function bookDetails(id: string): Promise<Work> {
  const d = await request<{ key: string; title: string; description?: string | { value: string }; covers?: number[]; first_publish_date?: string; authors?: { author: { key: string } }[] }>(`/works/${id}.json`);
  const authors = await Promise.all((d.authors ?? []).slice(0, 3).map((a) => request<{ name: string }>(`${a.author.key}.json`).then((x) => x.name)));
  const description = typeof d.description === "string" ? d.description : d.description?.value ?? "";
  const year = Number(d.first_publish_date?.match(/\d{4}/)?.[0]) || 0;
  return makeBook(d.key, d.title, year, authors, description.slice(0, 1200), d.covers?.[0]);
}
