import type { Metadata } from "next";
import { CatalogView } from "@/features/catalog/CatalogView";

export const metadata: Metadata = { title: "Catalog" };

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const initialType = ["movie", "series", "book"].includes(type ?? "") ? type! : "";
  return <CatalogView key={initialType} initialType={initialType} />;
}
