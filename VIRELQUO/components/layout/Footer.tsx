"use client";
import Link from "next/link";
import { useI18n } from "@/components/providers/LanguageProvider";
import { useAuth } from "@/features/auth/AuthProvider";
import { NAVIGATION, SITE } from "@/lib/site";

export function Footer() {
  const { t, locale } = useI18n();
  const { demo } = useAuth();
  return (
    <footer className="mt-20 border-t border-line bg-surface py-10 text-sm text-muted">
      <div className="container-page space-y-5">
        <p className="font-serif text-2xl text-ink">{SITE.name} <span className="text-accent italic">— {SITE.slogan}</span></p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          {NAVIGATION.map((i) => <Link key={i.href} href={i.href} className="hover:text-ink">{i[locale]}</Link>)}
          <Link href="/privacy" className="hover:text-ink">{t("Конфиденциальность", "Privacy")}</Link>
        </nav>
        <p>{t("VIRELQUO не показывает фильмы и не публикует книги: только информация, рекомендации и ссылки на легальные ресурсы.",
          "VIRELQUO does not stream films or host books: only information, recommendations and links to legal services.")}</p>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        {demo && <p className="badge-demo">{t("Демо-режим: данные хранятся только в этом браузере", "Demo mode: data stays in this browser only")}</p>}
      </div>
    </footer>
  );
}
