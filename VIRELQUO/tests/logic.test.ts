// Тесты логики. Запуск: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { COUNTRIES, GENRES, MOODS } from "../data/taxonomy.ts";
import { DEMO_USERS } from "../data/community.ts";
import { WORKS, findDemoWork } from "../data/works.ts";
import { EMPTY_FILTERS, filterWorks, workOfTheDay } from "../lib/catalog.ts";
import { isEmail, isNickname, isStrongPassword, parseRecommendationRequest } from "../lib/validation.ts";
import { parseModelAnswer } from "../services/ai/llmProvider.ts";
import { recommendLocally } from "../services/ai/localEngine.ts";

const ask = (extra: object) => recommendLocally(WORKS, parseRecommendationRequest(extra), 12);

test("данные каталога целостны", () => {
  assert.equal(new Set(WORKS.map((w) => w.id)).size, WORKS.length);
  for (const w of WORKS) {
    assert.ok(COUNTRIES[w.country], w.id);
    w.genres.forEach((g) => assert.ok(GENRES[g], `${w.id}: ${g}`));
    w.moods.forEach((m) => assert.ok(MOODS[m], `${w.id}: ${m}`));
    assert.equal(w.rating, undefined);
  }
  DEMO_USERS.flatMap((u) => u.favorites).forEach((id) => assert.ok(findDemoWork(id), id));
});

test("поиск по названию, режиссёру, актёру, автору", () => {
  const find = (query: string, field: typeof EMPTY_FILTERS.field = "all") => filterWorks(WORKS, { ...EMPTY_FILTERS, query, field }).map((w) => w.id);
  assert.deepEqual(find("прибытие"), ["arrival"]);
  assert.ok(find("Nolan", "director").includes("inception"));
  assert.ok(find("Cranston", "actor").includes("breaking-bad"));
  assert.ok(find("Достоевский", "author").includes("crime-punishment"));
  assert.equal(find("Nolan", "author").length, 0);
});

test("фильтры года, типа и рейтинга", () => {
  const result = filterWorks(WORKS, { ...EMPTY_FILTERS, type: "book", yearTo: "1900" });
  assert.ok(result.length > 0 && result.every((w) => w.type === "book" && w.year <= 1900));
  assert.equal(filterWorks(WORKS, { ...EMPTY_FILTERS, minRating: "1" }).length, 0);
});

test("четыре примера из задания дают осмысленный тип", () => {
  const cases: [string, string | undefined][] = [
    ["Хочу посмотреть что-то атмосферное и загадочное", undefined],
    ["Посоветуй книгу, которая заставит задуматься", "book"],
    ["Хочу лёгкий фильм на вечер", "movie"],
    ["Нужен сериал с неожиданными сюжетными поворотами", "series"],
  ];
  for (const [text, type] of cases) {
    const items = ask({ text });
    assert.ok(items.length > 0, text);
    if (type) assert.ok(items.every((i) => i.work.type === type), text);
    if (text.includes("посмотреть что-то")) assert.ok(items.every((i) => i.work.type !== "book"));
    assert.ok(items[0].reasons[0].length > 0);
  }
});

test("фильтры подбора соблюдаются", () => {
  const items = ask({ type: "movie", excludeGenres: ["scifi"], excludeIds: ["amelie"], yearFrom: 2000 });
  assert.ok(items.every((i) => i.work.type === "movie" && !i.work.genres.includes("scifi") && i.work.id !== "amelie" && i.work.year >= 2000));
});

test("произведение дня стабильно в течение суток", () => {
  assert.equal(workOfTheDay(WORKS, new Date("2026-12-22T01:00:00Z")).id, workOfTheDay(WORKS, new Date("2026-12-22T23:00:00Z")).id);
});

test("валидация", () => {
  assert.ok(isEmail("a@b.co") && !isEmail("a@b"));
  assert.ok(isNickname("reader_1") && !isNickname("a b"));
  assert.ok(isStrongPassword("пароль123") && !isStrongPassword("12345678"));
  const parsed = parseRecommendationRequest({ type: "hack", text: "x".repeat(5000), minRating: 99, moods: "no" });
  assert.equal(parsed.type, "any");
  assert.equal(parsed.text.length, 600);
  assert.equal(parsed.minRating, undefined);
  assert.deepEqual(parsed.moods, []);
});

test("ответ модели: выдуманные и повторные id отбрасываются", () => {
  const answer = 'ok [{"id":"arrival","reason":"a"},{"id":"invented","reason":"b"},{"id":"arrival","reason":"c"}]';
  assert.deepEqual(parseModelAnswer(answer, WORKS, 5).map((i) => i.work.id), ["arrival"]);
});
