// Язык на сервере: читаем из cookie.
import { cookies } from "next/headers";
import type { Locale } from "@/types";

export async function getLocale(): Promise<Locale> {
  return (await cookies()).get("locale")?.value === "en" ? "en" : "ru";
}
