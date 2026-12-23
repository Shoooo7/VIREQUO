// Копия личных данных в Supabase (таблица user_state). RLS разрешает видеть только свою строку.
import { snapshot, subscribe, update } from "@/hooks/store";
import { supabase } from "@/services/supabase/client";

export async function startCloudSync(userId: string): Promise<() => void> {
  if (!supabase) return () => {};
  const { data, error } = await supabase.from("user_state").select("data").eq("user_id", userId).maybeSingle();
  if (error) {
    console.warn("Cloud sync is off:", error.message);
    return () => {};
  }
  if (data?.data) update(() => data.data); // облако важнее локальной копии

  let timer: ReturnType<typeof setTimeout>;
  const save = () => {
    clearTimeout(timer);
    // ждём секунду, чтобы не отправлять каждое нажатие отдельно
    timer = setTimeout(async () => {
      const result = await supabase!.from("user_state").upsert({ user_id: userId, data: snapshot(), updated_at: new Date().toISOString() });
      if (result.error) console.warn("Cloud save failed:", result.error.message);
    }, 1000);
  };
  if (!data) save();
  const unsubscribe = subscribe(save);
  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}
