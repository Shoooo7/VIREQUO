// Тарифы и ограничения. Меняйте цифры здесь — они применятся и на сервере, и в интерфейсе.
import type { Plan } from "@/types";

export const LIMITS: Record<Plan, { results: number; collections: number; advancedFilters: boolean; advancedStats: boolean; aiPerDay: number }> = {
  free: { results: 4, collections: 3, advancedFilters: false, advancedStats: false, aiPerDay: 5 },
  premium: { results: 12, collections: 100, advancedFilters: true, advancedStats: true, aiPerDay: 50 },
};
