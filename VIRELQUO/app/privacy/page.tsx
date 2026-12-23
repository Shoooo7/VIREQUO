import { getLocale } from "@/lib/locale";

export default async function PrivacyPage() {
  const ru = (await getLocale()) === "ru";
  return (
    <div className="mx-auto max-w-2xl space-y-4 pt-12 leading-relaxed">
      <h1 className="h1">{ru ? "Конфиденциальность" : "Privacy"}</h1>
      <p className="text-accent">{ru ? "Черновик: перед публикацией замените его настоящей политикой." : "Draft: replace with a real policy before launch."}</p>
      <p>{ru ? "Без Supabase все данные остаются в вашем браузере. С Supabase они хранятся в вашем проекте Supabase. Тексты запросов подбора отправляются провайдеру языковой модели, только если он настроен. Поисковые запросы передаются в Open Library и TMDB."
        : "Without Supabase all data stays in your browser. With Supabase it is stored in your Supabase project. Recommendation texts go to a language-model provider only if one is configured. Search queries are sent to Open Library and TMDB."}</p>
    </div>
  );
}
