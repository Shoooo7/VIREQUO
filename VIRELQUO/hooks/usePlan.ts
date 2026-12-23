"use client";
// Тариф для ИНТЕРФЕЙСА. Платные серверные функции проверяются отдельно в services/supabase/server.ts.
import { useStore } from "@/hooks/store";
import { LIMITS } from "@/lib/plans";
import type { Plan } from "@/types";

export function usePlan() {
  const { demoPremium } = useStore();
  const plan: Plan = demoPremium ? "premium" : "free";
  return { plan, limits: LIMITS[plan] };
}
