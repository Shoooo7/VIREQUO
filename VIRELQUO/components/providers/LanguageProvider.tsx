"use client";
// Язык интерфейса. В компонентах: const { t } = useI18n(); t("Привет", "Hello")
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Locale, Localized } from "@/types";

interface I18n {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (ru: string, en: string) => string;
  pick: (text: Localized) => string;
}

const Context = createContext<I18n | null>(null);

export function LanguageProvider({ initialLocale, children }: { initialLocale: Locale; children: ReactNode }) {
  const [locale, setState] = useState<Locale>(initialLocale);

  function setLocale(next: Locale) {
    setState(next);
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`; // сервер прочитает при следующем запросе
    document.documentElement.lang = next;
  }

  const value: I18n = { locale, setLocale, t: (ru, en) => (locale === "ru" ? ru : en), pick: (text) => text[locale] };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useI18n() {
  const value = useContext(Context);
  if (!value) throw new Error("useI18n must be used inside LanguageProvider");
  return value;
}
