import { notFound } from "next/navigation";
import { DEMO_USERS } from "@/data/community";
import { UserView } from "@/features/community/UserView";

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const person = DEMO_USERS.find((u) => u.id === id);
  if (!person) notFound();
  return <UserView person={person} />;
}
