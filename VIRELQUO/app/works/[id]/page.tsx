import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkDetails } from "@/features/catalog/WorkDetails";
import { getLocale } from "@/lib/locale";
import { getWork } from "@/services/works";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const work = await getWork((await params).id, locale).catch(() => undefined);
  return { title: work ? work.title[locale] : "Not found" };
}

export default async function WorkPage({ params }: Props) {
  // Если внешний сервис недоступен, ошибку покажет app/error.tsx
  const work = await getWork((await params).id, await getLocale());
  if (!work) notFound();
  return <WorkDetails key={work.id} work={work} />;
}
