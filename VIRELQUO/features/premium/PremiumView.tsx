"use client";
// Тарифы. Платежей нет. Кнопка включает локальный предпросмотр, а не покупку.
import { useI18n } from "@/components/providers/LanguageProvider";
import { DemoBadge, PageHeader } from "@/components/ui/Basics";
import { update, useStore } from "@/hooks/store";
import { LIMITS } from "@/lib/plans";

export function PremiumView() {
  const { t } = useI18n();
  const { demoPremium } = useStore();
  const yes = "✓", no = "—";
  const rows: [string, string, string][] = [
    [t("Поиск и каталог", "Search and catalog"), yes, yes],
    [t("Избранное и профиль", "Favourites and profile"), yes, yes],
    [t("Базовые подборки", "Basic selections"), yes, yes],
    [t("Результатов в подборе", "Picks per request"), String(LIMITS.free.results), String(LIMITS.premium.results)],
    [t("AI-запросов в день (если AI подключён)", "AI requests a day (if connected)"), String(LIMITS.free.aiPerDay), String(LIMITS.premium.aiPerDay)],
    [t("Дополнительные фильтры", "Extra filters"), no, yes],
    [t("Расширенная статистика", "Advanced stats"), no, yes],
    [t("Коллекции", "Collections"), String(LIMITS.free.collections), String(LIMITS.premium.collections)],
  ];
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader eyebrow="Premium" title={t("Больше историй для вас", "More stories for you")}>
        {t("Оплата ещё не подключена: купить Premium сейчас нельзя.", "Payments are not connected yet: Premium cannot be bought.")}
      </PageHeader>
      <div className="panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-line text-left font-serif text-xl"><th className="py-2">{t("Возможность", "Feature")}</th><th className="px-2 text-center">Free</th><th className="px-2 text-center text-accent">Premium</th></tr></thead>
          <tbody>{rows.map(([name, free, premium]) => <tr key={name} className="border-b border-line/60"><th className="py-3 text-left font-normal">{name}</th><td className="text-center text-muted">{free}</td><td className="text-center text-accent">{premium}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="panel space-y-3">
        <DemoBadge>{t("Предпросмотр для разработчика, не подписка", "Developer preview, not a subscription")}</DemoBadge>
        <p className="text-sm text-muted">{t("Открывает фильтры, статистику и коллекции в этом браузере. Серверные лимиты (количество результатов и AI) не меняются: сервер проверяет настоящую подписку в базе.",
          "Unlocks filters, stats and collections in this browser. Server limits (result count and AI) stay: the server checks the real subscription in the database.")}</p>
        <button type="button" className="btn" onClick={() => update(() => ({ demoPremium: !demoPremium }))}>{demoPremium ? t("Выключить предпросмотр", "Turn preview off") : t("Включить предпросмотр", "Turn preview on")}</button>
      </div>
    </div>
  );
}
