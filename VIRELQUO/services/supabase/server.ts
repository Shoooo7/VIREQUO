// Проверка пользователя и тарифа НА СЕРВЕРЕ. Браузеру в вопросах доступа не доверяем.
import { createClient } from "@supabase/supabase-js";
import type { Plan } from "@/types";

export const isSupabaseServerReady = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export async function getViewer(request: Request): Promise<{ userId: string | null; plan: Plan }> {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");
  if (!token || !isSupabaseServerReady()) return { userId: null, plan: "free" };

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data } = await admin.auth.getUser(token); // Supabase сам проверяет подпись токена
  if (!data.user) return { userId: null, plan: "free" };

  const { data: sub } = await admin.from("subscriptions").select("plan, expires_at").eq("user_id", data.user.id).maybeSingle();
  const active = sub?.plan === "premium" && (!sub.expires_at || new Date(sub.expires_at) > new Date());
  return { userId: data.user.id, plan: active ? "premium" : "free" };
}
