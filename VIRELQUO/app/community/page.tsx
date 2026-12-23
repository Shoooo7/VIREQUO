import type { Metadata } from "next";
import { CommunityView } from "@/features/community/CommunityView";

export const metadata: Metadata = { title: "Community" };

export default function CommunityPage() {
  return <CommunityView />;
}
