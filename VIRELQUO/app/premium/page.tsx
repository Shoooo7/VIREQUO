import type { Metadata } from "next";
import { PremiumView } from "@/features/premium/PremiumView";

export const metadata: Metadata = { title: "Premium" };

export default function PremiumPage() {
  return <PremiumView />;
}
