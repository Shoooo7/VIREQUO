"use client";
// Страница подбора: форма → POST /api/recommendations → карточки с объяснениями.
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { WorkCard } from "@/components/cards/WorkCard";
import { useI18n } from "@/components/providers/LanguageProvider";
import { DemoBadge, EmptyState, PageHeader } from "@/components/ui/Basics";
import { COUNTRIES, GENRES, MOODS, TYPES } from "@/data/taxonomy";
import { useAuth } from "@/features/auth/AuthProvider";
import { newId, today, update, useStore } from "@/hooks/store";
import { usePlan } from "@/hooks/usePlan";
import type { Localized, RecommendationRequest, RecommendationResponse } from "@/types";

const EXAMPLES = [
  { ru: "Хочу посмотреть что-то атмосферное и загадочное", en: "Something atmospheric and mysterious to watch" },
  { ru: "Посоветуй книгу, которая заставит задуматься", en: "A book that will make me think" },
  { ru: "Хочу лёгкий фильм на вечер", en: "A light film for the evening" },
  { ru: "Нужен сериал с неожиданными сюжетными поворотами", en: "A series with unexpected plot twists" },
];

export function RecommendationsView() {
  const { t, pick, locale } = useI18n();
  const { getToken } = useAuth();
  const { limits } = usePlan();
  const data = useStore();
  const [type, setType] = useState<RecommendationRequest["type"]>("any");
  const [moods, setMoods] = useState<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [skipDone, setSkipDone] = useState(true);
  const [fields, setFields] = useState({ yearFrom: "", yearTo: "", country: "", length: "", minRating: "", likes: "", text: "" });
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [saved, setSaved] = useState(false);

  const flip = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const change = (key: keyof typeof fields, value: string) => setFields((f) => ({ ...f, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setSaved(false);
    try {
      const token = await getToken();
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) },
        body: JSON.stringify({
          ...fields, type, moods, genres, locale,
          excludeGenres: limits.advancedFilters ? excluded : [],
          excludeIds: limits.advancedFilters && skipDone ? data.done.map((d) => d.workId) : [],
        }),
      });
      if (!response.ok) throw new Error();
      const answer: RecommendationResponse = await response.json();
      setResult(answer);
      setStatus("idle");
      const query = fields.text || moods.map((m) => pick(MOODS[m])).join(", ") || t("Подбор по фильтрам", "Filtered picks");
      update((d) => ({
        recRuns: [{ id: newId(), date: today(), query, workIds: answer.items.map((i) => i.work.id) }, ...d.recRuns].slice(0, 20),
        cache: { ...d.cache, ...Object.fromEntries(answer.items.map((i) => [i.work.id, i.work])) },
      }));
    } catch {
      setStatus("error");
    }
  }

  function saveResult() {
    const run = data.recRuns[0];
    if (!run) return;
    update((d) => ({ savedSets: [run, ...d.savedSets.filter((s) => s.id !== run.id)] }));
    setSaved(true);
  }

  const chips = (map: Record<string, Localized>, list: string[], set: (v: string[]) => void) => (
    <div className="flex flex-wrap gap-2">
      {Object.entries(map).map(([id, label]) => <button key={id} type="button" className="chip" aria-pressed={list.includes(id)} onClick={() => flip(list, set, id)}>{pick(label)}</button>)}
    </div>
  );
  const group = (label: string, content: React.ReactNode) => <fieldset className="space-y-2"><legend className="label">{label}</legend>{content}</fieldset>;

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={t("Интеллектуальный подбор", "Smart matching")} title={t("Что вам хочется сегодня?", "What are you in the mood for?")}>
        {t("Без ключа языковой модели работает локальный алгоритм по настроениям и жанрам — это демонстрационный режим, а не AI.",
          "Without a language-model key a local mood-and-genre algorithm is used. That is demo mode, not AI.")}
      </PageHeader>

      <form onSubmit={submit} className="panel space-y-6">
        <label className="block">
          <span className="label">{t("Опишите своими словами", "Describe it in your own words")}</span>
          <textarea className="input" rows={3} maxLength={600} value={fields.text} onChange={(e) => change("text", e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((e) => <button key={e.en} type="button" className="chip text-left" onClick={() => change("text", pick(e))}>{pick(e)}</button>)}
        </div>
        {group(t("Тип", "Type"), (
          <div className="flex flex-wrap gap-2">
            {(["any", "movie", "series", "book"] as const).map((id) => <button key={id} type="button" className="chip" aria-pressed={type === id} onClick={() => setType(id)}>{id === "any" ? t("Любой", "Any") : pick(TYPES[id])}</button>)}
          </div>
        ))}
        {group(t("Настроение", "Mood"), chips(MOODS, moods, setMoods))}
        {group(t("Жанры", "Genres"), chips(GENRES, genres, setGenres))}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {([["yearFrom", t("Год от", "Year from")], ["yearTo", t("Год до", "Year to")], ["minRating", t("Рейтинг от", "Min rating")]] as const).map(([key, label]) => (
            <label key={key} className="min-w-0"><span className="label">{label}</span>
              <input type="number" className="input" min={0} max={key === "minRating" ? 10 : 2100} value={fields[key]} onChange={(e) => change(key, e.target.value)} /></label>
          ))}
          <label className="min-w-0"><span className="label">{t("Страна", "Country")}</span>
            <select className="input" value={fields.country} onChange={(e) => change("country", e.target.value)}>
              <option value="">{t("Любая", "Any")}</option>
              {Object.entries(COUNTRIES).map(([id, label]) => <option key={id} value={id}>{pick(label)}</option>)}
            </select></label>
          <label className="min-w-0"><span className="label">{t("Продолжительность", "Length")}</span>
            <select className="input" value={fields.length} onChange={(e) => change("length", e.target.value)}>
              <option value="">{t("Любая", "Any")}</option>
              <option value="short">{t("Короткое", "Short")}</option>
              <option value="medium">{t("Среднее", "Medium")}</option>
              <option value="long">{t("Длинное", "Long")}</option>
            </select></label>
          <label className="col-span-2 min-w-0 md:col-span-1"><span className="label">{t("Что вам нравится (имя, название)", "Things you like (name, title)")}</span>
            <input className="input" maxLength={200} value={fields.likes} onChange={(e) => change("likes", e.target.value)} placeholder="Nolan, Christie" /></label>
        </div>
        {fields.minRating && <p className="text-xs text-accent">{t("В демо-каталоге нет рейтингов: с этим фильтром результатов не будет.", "The demo catalog has no ratings, so this filter returns nothing.")}</p>}

        <fieldset disabled={!limits.advancedFilters} className="space-y-3 rounded-xl border border-line p-4 disabled:opacity-60">
          <legend className="label px-1">{t("Дополнительные параметры · Premium", "Extra options · Premium")}</legend>
          {!limits.advancedFilters && <Link href="/premium" className="text-sm text-accent underline">{t("Открыть предпросмотр Premium", "Preview Premium")}</Link>}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-accent" checked={skipDone} onChange={(e) => setSkipDone(e.target.checked)} />{t("Не предлагать уже просмотренное и прочитанное", "Skip what I've watched or read")}</label>
          <p className="label">{t("Исключить жанры", "Exclude genres")}</p>
          {chips(GENRES, excluded, setExcluded)}
        </fieldset>

        <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status === "loading"}>
          <Sparkles size={16} /> {status === "loading" ? t("Подбираем…", "Matching…") : t("Подобрать", "Get recommendations")}
        </button>
        {status === "error" && <p role="alert" className="text-danger">{t("Не удалось получить подбор. Попробуйте ещё раз.", "Could not get recommendations. Try again.")}</p>}
      </form>

      {result && (
        <section className="space-y-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="h2">{t("Ваш подбор", "Your picks")}</h2>
            <DemoBadge>{result.mode === "ai" ? t("Составлено языковой моделью", "Generated by a language model") : t("Демо-режим: локальный алгоритм, не AI", "Demo mode: local algorithm, not AI")}</DemoBadge>
          </div>
          {result.notice && <p className="text-sm text-accent">{result.notice}</p>}
          {result.items.length ? (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {result.items.map((item) => (
                  <div key={item.work.id} className="panel grid grid-cols-[120px_1fr] gap-4 sm:grid-cols-[160px_1fr]">
                    <WorkCard work={item.work} />
                    <div className="space-y-2 text-sm">
                      <p className="eyebrow">{t("Почему подходит", "Why it fits")}</p>
                      <ul className="space-y-1 text-muted">{item.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="btn" onClick={saveResult} disabled={saved}>{saved ? t("Сохранено в профиле ✓", "Saved to profile ✓") : t("Сохранить подбор", "Save these picks")}</button>
            </>
          ) : <EmptyState title={t("Нет совпадений", "No matches")}>{t("Смягчите фильтры или выберите другое настроение.", "Loosen the filters or try another mood.")}</EmptyState>}
        </section>
      )}
    </div>
  );
}
