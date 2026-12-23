// Вымышленные пользователи для демонстрации сообщества. Это не настоящие люди.
import type { Post } from "@/types";

export interface DemoUser {
  id: string;
  name: string;
  nickname: string;
  bio: { ru: string; en: string };
  followsYou: boolean;
  followers: number;
  favorites: string[];
}

export const DEMO_USERS: DemoUser[] = [
  { id: "demo-mira", name: "Demo · Мира", nickname: "mira_demo", followsYou: true, followers: 3, favorites: ["solaris", "arrival", "dark"],
    bio: { ru: "Вымышленный профиль: медленная фантастика.", en: "Fictional profile: slow sci-fi." } },
  { id: "demo-leo", name: "Demo · Leo", nickname: "leo_demo", followsYou: false, followers: 2, favorites: ["paddington-2", "ted-lasso", "three-men"],
    bio: { ru: "Вымышленный профиль: всё уютное.", en: "Fictional profile: all things cozy." } },
  { id: "demo-ada", name: "Demo · Ада", nickname: "ada_demo", followsYou: true, followers: 5, favorites: ["and-then-none", "knives-out", "sherlock"],
    bio: { ru: "Вымышленный профиль: детективы.", en: "Fictional profile: mysteries." } },
];

export const DEMO_POSTS: Post[] = [
  { id: "post-1", authorId: "demo-mira", date: "2026-12-20", comments: [{ id: "c1", authorId: "demo-leo", text: "Добавил в список!", date: "2026-12-20" }],
    text: "Перечитываю «Солярис». Что взять после него?" },
  { id: "post-2", authorId: "demo-ada", date: "2026-12-18", comments: [], text: "Looking for a mystery with a fair-play solution. Ideas?" },
];
