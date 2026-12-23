// Общая рамка всех страниц: шрифты, шапка, подвал.
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { getLocale } from "@/lib/locale";
import "@/styles/globals.css";

// Чтобы сменить шрифт, замените названия здесь (любой шрифт Google Fonts)
const serif = Cormorant_Garamond({ subsets: ["latin", "cyrillic"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-cormorant" });
const sans = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: { default: "VIRELQUO — Find your next story", template: "%s · VIRELQUO" },
  description: "Films, series and books picked for your mood. Фильмы, сериалы и книги под настроение.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#10100f" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${serif.variable} ${sans.variable}`}>
      <body>
        <LanguageProvider initialLocale={locale}>
          <AuthProvider>
            <Header />
            <main className="container-page min-h-[70vh]">{children}</main>
            <Footer />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
