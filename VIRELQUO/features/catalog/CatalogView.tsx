"use client";
import { useState, type FormEvent } from "react";
import { WorkGrid } from "@/components/cards/WorkCard";
import { useI18n } from "@/components/providers/LanguageProvider";
import { EmptyState, PageHeader } from "@/components/ui/Basics";
import { COUNTRIES, GENRES, TYPES } from "@/data/taxonomy";
import { WORKS } from "@/data/works";
import { addSearch, update, useStore } from "@/hooks/store";
import { EMPTY_FILTERS, filterWorks, type CatalogFilters } from "@/lib/catalog";
import type { Work } from "@/types";

const POPULAR = ["Nolan", "Christie", "Достоевский", "Villeneuve"];

export function CatalogView({ initialType }: { initialType: string }) {
  const { t, pick, locale } = useI18n();
  const { searches } = useStore();
  const [f, setF] = useState<CatalogFilters>({ ...EMPTY_FILTERS, type: initialType });
  const [external, setExternal] = useState<{ status: "idle" | "loading" | "done" | "error"; items: Work[]; note?: string }>({ status: "idle", items: [] });
  const results = filterWorks(WORKS, f);
  const set = (patch: Partial<CatalogFilters>) => setF((old) => ({ ...old, ...patch }));

  async function searchOnline(query: string) {
    if (query.trim().length < 2) return;
    setExternal({ status: "loading", items: [] });
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&locale=${locale}`);
      if (!response.ok) throw new Error();
      const data = await response.json();
      const notes = [
        !data.tmdb && t("Фильмы и сериалы из TMDB не подключены: нужен ключ.", "TMDB films and series need an API key."),
        data.failed?.length && `${t("Не ответили", "Failed")}: ${data.failed.join(", ")}`,
      ].filter(Boolean).join(" ");
      setExternal({ status: "done", items: data.items, note: notes });
    } catch {
      setExternal({ status: "error", items: [] });
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (f.query.trim()) addSearch(f.query.trim());
    searchOnline(f.query);
  }

  /** Выпадающий список */
  const select = (label: string, key: keyof CatalogFilters, options: [string, string][], anyLabel?: string) => (
    <label className="min-w-0">
      <span className="label">{label}</span>
      <select className="input" value={f[key]} onChange={(e) => set({ [key]: e.target.value })}>
        {anyLabel && <option value="">{anyLabel}</option>}
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
  const number = (label: string, key: "yearFrom" | "yearTo" | "minRating", placeholder: string) => (
    <label className="min-w-0">
      <span className="label">{label}</span>
      <input className="input" inputMode="numeric" placeholder={placeholder} value={f[key]}
        onChange={(e) => set({ [key]: e.target.value.replace(/\D/g, "").slice(0, key === "minRating" ? 2 : 4) })} />
    </label>
  );
  const entries = (map: Record<string, { ru: string; en: string }>) => Object.entries(map).map(([k, v]) => [k, pick(v)] as [string, string]);
  const any = t("Любой", "Any");

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="VIRELQUO" title={t("Каталог", "Catalog")}>
        {t("Фильтры работают по демо-каталогу. Кнопка «Найти» дополнительно ищет во внешних базах.", "Filters work on the demo catalog. “Search” also queries external databases.")}
      </PageHeader>

      <form onSubmit={submit} className="panel space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input type="search" className="input" value={f.query} onChange={(e) => set({ query: e.target.value })}
            placeholder={t("Название, автор, режиссёр, актёр, жанр", "Title, author, director, actor, genre")} aria-label={t("Поиск", "Search")} />
          <button type="submit" className="btn btn-primary">{t("Найти", "Search")}</button>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {select(t("Искать по", "Search in"), "field", [["all", t("Всему", "Everything")], ["title", t("Названию", "Title")], ["author", t("Автору", "Author")], ["director", t("Режиссёру", "Director")], ["actor", t("Актёрам", "Actors")], ["genre", t("Жанру", "Genre")]])}
          {select(t("Тип", "Type"), "type", entries(TYPES), any)}
          {select(t("Жанр", "Genre"), "genre", entries(GENRES), any)}
          {select(t("Страна", "Country"), "country", entries(COUNTRIES), any)}
          {number(t("Год от", "Year from"), "yearFrom", "1900")}
          {number(t("Год до", "Year to"), "yearTo", "2026")}
          {number(t("Рейтинг от", "Min rating"), "minRating", "0–10")}
          {select(t("Сортировка", "Sort"), "sort", [["added", t("Недавно добавленные", "Recently added")], ["newest", t("Сначала новые", "Newest")], ["oldest", t("Сначала старые", "Oldest")], ["title", t("По названию", "Title")], ["rating", t("По рейтингу", "Rating")]])}
        </div>
        {f.minRating && <p className="text-xs text-accent">{t("В демо-каталоге нет рейтингов, поэтому этот фильтр скроет все локальные карточки.", "The demo catalog has no ratings, so this filter hides all local items.")}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">{t("Примеры:", "Try:")}</span>
          {POPULAR.map((q) => <button key={q} type="button" className="chip" onClick={() => set({ query: q })}>{q}</button>)}
          <button type="button" className="chip" onClick={() => { setF(EMPTY_FILTERS); setExternal({ status: "idle", items: [] }); }}>{t("Сбросить", "Reset")}</button>
        </div>
        {searches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">{t("История:", "History:")}</span>
            {searches.map((q) => <button key={q} type="button" className="chip" onClick={() => set({ query: q })}>{q}</button>)}
            <button type="button" className="chip" onClick={() => update(() => ({ searches: [] }))}>{t("Очистить", "Clear")}</button>
          </div>
        )}
      </form>

      <p className="text-sm text-muted" aria-live="polite">{t("Найдено в каталоге", "In catalog")}: {results.length}</p>
      {results.length ? <WorkGrid works={results} /> : <EmptyState title={t("Ничего не найдено", "Nothing found")}>{t("Измените запрос или сбросьте фильтры.", "Change the query or reset filters.")}</EmptyState>}

      {external.status !== "idle" && (
        <section className="space-y-4 border-t border-line pt-6">
          <h2 className="h2">{t("Во внешних базах", "From external databases")}</h2>
          {external.note && <p className="text-xs text-muted">{external.note}</p>}
          {external.status === "loading" && <p role="status" className="animate-pulse text-muted">{t("Ищем…", "Searching…")}</p>}
          {external.status === "error" && <p role="alert" className="text-danger">{t("Не удалось выполнить поиск. Проверьте сеть.", "Search failed. Check your connection.")}</p>}
          {external.status === "done" && (external.items.length ? <WorkGrid works={external.items} /> : <p className="text-muted">{t("Пусто.", "No results.")}</p>)}
        </section>
      )}
    </div>
  );
}
