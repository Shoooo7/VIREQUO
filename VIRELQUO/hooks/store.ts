"use client";
// ХРАНИЛИЩЕ ПОЛЬЗОВАТЕЛЬСКИХ ДАННЫХ.
// Все изменения идут через update(). Данные сохраняются в localStorage этого браузера,
// а при подключённом Supabase дополнительно копируются в облако (services/supabase/sync.ts).
import { useSyncExternalStore } from "react";
import type { UserData, Work } from "@/types";

export function emptyData(): UserData {
  return {
    profile: { name: "", nickname: "", bio: "", avatar: "", joinedAt: new Date().toISOString().slice(0, 10) },
    settings: { profileVisibility: "public", showFavorites: true, allowMessages: true },
    cache: {}, favorites: [], done: [], viewed: [], reviews: [], collections: [], posts: [], comments: {},
    likes: [], following: [], messages: [], notifications: [], reports: [], hidden: [], searches: [],
    recRuns: [], savedSets: [], demoPremium: false,
  };
}

const SERVER_DATA = emptyData(); // то, что видит сервер при первой отрисовке
let owner = "guest";
let data: UserData | null = null;
const listeners = new Set<() => void>();
const key = () => `virelquo:v1:${owner}`;

function read(): UserData {
  if (!data) {
    try {
      data = { ...emptyData(), ...JSON.parse(localStorage.getItem(key()) || "{}") };
    } catch {
      data = emptyData(); // повреждённые или недоступные данные не должны ломать сайт
    }
  }
  return data!;
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function update(change: (current: UserData) => Partial<UserData>) {
  data = { ...read(), ...change(read()) };
  try {
    localStorage.setItem(key(), JSON.stringify(data));
  } catch {
    console.warn("localStorage is full or unavailable");
  }
  emit();
}

/** У каждого пользователя свой набор данных */
export function switchOwner(next: string) {
  if (next === owner) return;
  owner = next;
  data = null;
  emit();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const snapshot = read;

export function useStore(): UserData {
  return useSyncExternalStore(subscribe, read, () => SERVER_DATA);
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
export const today = () => new Date().toISOString().slice(0, 10);
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]);
const remember = (d: UserData, work: Work) => ({ ...d.cache, [work.id]: work });

// ───── Действия (логика кнопок) ─────
export const toggleFavorite = (work: Work) =>
  update((d) => ({ favorites: toggle(d.favorites, work.id), cache: remember(d, work) }));

export const toggleDone = (work: Work) =>
  update((d) => ({
    cache: remember(d, work),
    done: d.done.some((x) => x.workId === work.id)
      ? d.done.filter((x) => x.workId !== work.id)
      : [{ workId: work.id, date: today() }, ...d.done],
  }));

export const markViewed = (work: Work) =>
  update((d) => ({ cache: remember(d, work), viewed: [work.id, ...d.viewed.filter((id) => id !== work.id)].slice(0, 24) }));

export const toggleInCollection = (collectionId: string, work: Work) =>
  update((d) => ({
    cache: remember(d, work),
    collections: d.collections.map((c) => (c.id === collectionId ? { ...c, workIds: toggle(c.workIds, work.id) } : c)),
  }));

export const toggleLike = (postId: string) => update((d) => ({ likes: toggle(d.likes, postId) }));

export const toggleFollow = (userId: string) => update((d) => ({ following: toggle(d.following, userId) }));

export const addSearch = (query: string) =>
  update((d) => ({ searches: [query, ...d.searches.filter((s) => s !== query)].slice(0, 8) }));

export const report = (targetId: string, reason: string) =>
  update((d) => ({ reports: [{ id: newId(), targetId, reason, date: today(), status: "open" }, ...d.reports] }));
