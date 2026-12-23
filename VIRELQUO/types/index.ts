// Все основные типы данных проекта собраны здесь.

export type Locale = "ru" | "en";
export type WorkType = "movie" | "series" | "book";

/** Текст на двух языках */
export interface Localized {
  ru: string;
  en: string;
}

export interface Work {
  id: string;
  type: WorkType;
  title: Localized;
  year: number;
  /** Режиссёры, создатели или авторы */
  creators: string[];
  cast: string[];
  country: string; // код из data/taxonomy.ts
  genres: string[]; // коды из data/taxonomy.ts
  moods: string[]; // коды из data/taxonomy.ts
  /** Фильм: минуты. Сериал: минуты одной серии. Книга: примерные часы чтения. 0 = неизвестно */
  duration: number;
  description: Localized;
  /** Оценка по шкале 0–10. Заполняется только из внешнего источника */
  rating?: { value: number; source: string };
  image?: string;
  /** Дата добавления в наш каталог (ГГГГ-ММ-ДД) */
  addedAt: string;
  source: "demo" | "tmdb" | "openlibrary";
}

export interface RecommendationRequest {
  type: WorkType | "any";
  moods: string[];
  genres: string[];
  yearFrom?: number;
  yearTo?: number;
  country?: string;
  length?: "short" | "medium" | "long";
  minRating?: number;
  likes: string; // «мне нравится…»
  excludeGenres: string[];
  excludeIds: string[];
  text: string;
  locale: Locale;
}

export interface Recommendation {
  work: Work;
  score: number;
  reasons: string[];
}

export interface RecommendationResponse {
  mode: "ai" | "demo";
  items: Recommendation[];
  notice?: string;
}

export type Plan = "free" | "premium";

export interface Profile {
  name: string;
  nickname: string;
  bio: string;
  avatar: string; // data URL или пусто
  joinedAt: string;
}

export interface Review {
  id: string;
  workId: string;
  rating: number; // 1–10, личная оценка
  text: string;
  date: string;
}

export interface Collection {
  id: string;
  name: string;
  isPublic: boolean;
  workIds: string[];
}

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  date: string;
}

export interface Post {
  id: string;
  authorId: string;
  text: string;
  date: string;
  comments: Comment[];
}

export interface Message {
  id: string;
  withUserId: string;
  fromMe: boolean;
  text: string;
  date: string;
}

export interface Report {
  id: string;
  targetId: string;
  reason: string;
  date: string;
  status: "open" | "resolved";
}

export interface Settings {
  profileVisibility: "public" | "friends" | "private";
  showFavorites: boolean;
  allowMessages: boolean;
}

export interface Notification {
  id: string;
  text: Localized;
  date: string;
  read: boolean;
}

/** Всё, что принадлежит пользователю. В демо-режиме лежит в localStorage */
export interface UserData {
  profile: Profile;
  settings: Settings;
  /** Копии произведений, чтобы внешние (TMDB / Open Library) не терялись */
  cache: Record<string, Work>;
  favorites: string[];
  done: { workId: string; date: string }[]; // отмечено «посмотрел / прочитал»
  viewed: string[]; // недавно открытые страницы
  reviews: Review[];
  collections: Collection[];
  posts: Post[];
  comments: Record<string, Comment[]>; // мои комментарии по id публикации
  likes: string[];
  following: string[];
  messages: Message[];
  notifications: Notification[];
  reports: Report[];
  hidden: string[]; // скрытые мной публикации
  searches: string[];
  recRuns: { id: string; date: string; query: string; workIds: string[] }[];
  savedSets: { id: string; date: string; query: string; workIds: string[] }[];
  demoPremium: boolean;
}
