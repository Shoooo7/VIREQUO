// Жанры, настроения и страны. Чтобы добавить новый пункт — добавьте строку.
import type { Localized } from "@/types";

export const GENRES: Record<string, Localized> = {
  drama: { ru: "Драма", en: "Drama" },
  comedy: { ru: "Комедия", en: "Comedy" },
  scifi: { ru: "Фантастика", en: "Sci-Fi" },
  fantasy: { ru: "Фэнтези", en: "Fantasy" },
  detective: { ru: "Детектив", en: "Mystery" },
  thriller: { ru: "Триллер", en: "Thriller" },
  crime: { ru: "Криминал", en: "Crime" },
  romance: { ru: "Мелодрама", en: "Romance" },
  adventure: { ru: "Приключения", en: "Adventure" },
  animation: { ru: "Анимация", en: "Animation" },
  classic: { ru: "Классика", en: "Classic" },
  horror: { ru: "Ужасы", en: "Horror" },
  family: { ru: "Семейное", en: "Family" },
  history: { ru: "История", en: "History" },
};

/**
 * keywords — начала слов, по которым локальный подбор узнаёт настроение в свободном тексте.
 * Это НЕ искусственный интеллект, а простой поиск совпадений.
 */
export const MOODS: Record<string, Localized & { keywords: string[] }> = {
  atmospheric: { ru: "Атмосферное", en: "Atmospheric", keywords: ["атмосфер", "atmospher", "красив", "beautiful"] },
  mysterious: { ru: "Загадочное", en: "Mysterious", keywords: ["загад", "тайн", "мистич", "myster", "enigm"] },
  thoughtful: { ru: "Заставляет думать", en: "Thought-provoking", keywords: ["задумат", "думать", "философ", "глубок", "умн", "think", "thought", "deep", "philosoph"] },
  light: { ru: "Лёгкое", en: "Light", keywords: ["легк", "лёгк", "отдохн", "расслаб", "light", "easy", "relax"] },
  funny: { ru: "Смешное", en: "Funny", keywords: ["смешн", "весел", "юмор", "посмея", "funny", "laugh", "humor"] },
  cozy: { ru: "Уютное", en: "Cozy", keywords: ["уют", "тепл", "тёпл", "добр", "cozy", "cosy", "warm", "comfort"] },
  tense: { ru: "Напряжённое", en: "Tense", keywords: ["напряж", "остросюж", "держит", "tense", "suspense", "gripping"] },
  twisty: { ru: "Неожиданные повороты", en: "Plot twists", keywords: ["неожидан", "поворот", "непредсказ", "twist", "unpredictab"] },
  melancholic: { ru: "Меланхоличное", en: "Melancholic", keywords: ["груст", "печал", "меланхол", "трогат", "sad", "melanchol", "moving"] },
  inspiring: { ru: "Вдохновляющее", en: "Inspiring", keywords: ["вдохнов", "мотивир", "надежд", "inspir", "uplift", "hope"] },
  epic: { ru: "Масштабное", en: "Epic", keywords: ["масштаб", "эпич", "epic", "grand"] },
};

export const COUNTRIES: Record<string, Localized> = {
  us: { ru: "США", en: "USA" },
  gb: { ru: "Великобритания", en: "United Kingdom" },
  fr: { ru: "Франция", en: "France" },
  de: { ru: "Германия", en: "Germany" },
  jp: { ru: "Япония", en: "Japan" },
  kr: { ru: "Южная Корея", en: "South Korea" },
  ru: { ru: "Россия / СССР", en: "Russia / USSR" },
  pl: { ru: "Польша", en: "Poland" },
  it: { ru: "Италия", en: "Italy" },
  co: { ru: "Колумбия", en: "Colombia" },
};

export const TYPES: Record<string, Localized> = {
  movie: { ru: "Фильм", en: "Film" },
  series: { ru: "Сериал", en: "Series" },
  book: { ru: "Книга", en: "Book" },
};
