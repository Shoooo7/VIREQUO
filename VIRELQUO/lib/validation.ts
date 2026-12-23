// Проверка пользовательских данных. Используется и в формах, и на сервере.
import type { RecommendationRequest } from "@/types";

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const isNickname = (value: string) => /^[a-zA-Z0-9_]{3,20}$/.test(value);
export const isStrongPassword = (value: string) => value.length >= 8 && /\d/.test(value) && /\p{L}/u.test(value);

/** Убираем лишние пробелы и обрезаем слишком длинный текст */
export const cleanText = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const cleanList = (value: unknown) =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, 30).map((v) => v.slice(0, 60)) : [];

const cleanNumber = (value: unknown, min: number, max: number) => {
  const n = Number(value);
  return value !== "" && value != null && Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

/** Сервер не доверяет телу запроса: собираем новый объект только из разрешённых полей */
export function parseRecommendationRequest(body: unknown): RecommendationRequest {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const type = ["movie", "series", "book"].includes(b.type as string) ? (b.type as RecommendationRequest["type"]) : "any";
  const length = ["short", "medium", "long"].includes(b.length as string) ? (b.length as RecommendationRequest["length"]) : undefined;
  return {
    type,
    length,
    moods: cleanList(b.moods),
    genres: cleanList(b.genres),
    excludeGenres: cleanList(b.excludeGenres),
    excludeIds: cleanList(b.excludeIds),
    yearFrom: cleanNumber(b.yearFrom, 0, 2100),
    yearTo: cleanNumber(b.yearTo, 0, 2100),
    minRating: cleanNumber(b.minRating, 0, 10),
    country: cleanText(b.country, 4) || undefined,
    likes: cleanText(b.likes, 200),
    text: cleanText(b.text, 600),
    locale: b.locale === "en" ? "en" : "ru",
  };
}
