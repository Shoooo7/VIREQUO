"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, User, X } from "lucide-react";
import { useI18n } from "@/components/providers/LanguageProvider";
import { useAuth } from "@/features/auth/AuthProvider";
import { NAVIGATION, SITE } from "@/lib/site";

export function Header() {
  const { t, locale, setLocale } = useI18n();
  const { user } = useAuth();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]); // после перехода закрываем мобильное меню

  const links = NAVIGATION.map((item) => (
    <Link key={item.href} href={item.href} aria-current={path.startsWith(item.href) ? "page" : undefined}
      className="rounded-lg py-3 text-sm text-muted transition hover:text-ink aria-[current=page]:text-accent lg:py-1">
      {item[locale]}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-2">
        <Link href="/" className="font-serif text-xl font-bold tracking-[0.2em] sm:text-2xl">{SITE.name}</Link>
        <nav className="hidden gap-6 lg:flex">{links}</nav>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-small" onClick={() => setLocale(locale === "ru" ? "en" : "ru")}
            aria-label={t("Switch to English", "Переключить на русский")}>
            {locale === "ru" ? "EN" : "RU"}
          </button>
          <Link href={user ? "/profile" : "/login"} className="btn btn-small" aria-label={user ? t("Профиль", "Profile") : t("Войти", "Sign in")}>
            <User size={15} /> <span className="hidden sm:inline">{user ? t("Профиль", "Profile") : t("Войти", "Sign in")}</span>
          </Link>
          <button type="button" className="btn btn-small lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t("Меню", "Menu")}>
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
      {open && <nav className="container-page flex flex-col border-t border-line pb-3 lg:hidden">{links}</nav>}
    </header>
  );
}
