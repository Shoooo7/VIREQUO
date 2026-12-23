"use client";
import { WorkGrid } from "@/components/cards/WorkCard";
import { useI18n } from "@/components/providers/LanguageProvider";
import { DemoBadge, PageHeader } from "@/components/ui/Basics";
import type { DemoUser } from "@/data/community";
import { findDemoWork } from "@/data/works";
import { useAuth } from "@/features/auth/AuthProvider";
import { followUser } from "@/features/community/CommunityView";
import { useStore } from "@/hooks/store";

export function UserView({ person }: { person: DemoUser }) {
  const { t, pick } = useI18n();
  const { user } = useAuth();
  const followed = useStore().following.includes(person.id);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow={`@${person.nickname}`} title={person.name}>
        <p>{pick(person.bio)}</p>
        <DemoBadge>{t("Вымышленный демо-профиль", "Fictional demo profile")}</DemoBadge>
      </PageHeader>
      <button type="button" className="btn" disabled={!user} onClick={() => followUser(person.id, followed)}>{followed ? t("Отписаться", "Unfollow") : t("Подписаться", "Follow")}</button>
      <h2 className="h2">{t("Избранное", "Favourites")}</h2>
      <WorkGrid works={person.favorites.map((id) => findDemoWork(id)!)} />
    </div>
  );
}
