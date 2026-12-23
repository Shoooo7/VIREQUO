// POST /api/recommendations — подбор. Настоящий AI, если он настроен; иначе локальный алгоритм.
import { WORKS } from "@/data/works";
import { LIMITS } from "@/lib/plans";
import { parseRecommendationRequest } from "@/lib/validation";
import { isAiConfigured, recommendWithModel } from "@/services/ai/llmProvider";
import { passesFilters, recommendLocally } from "@/services/ai/localEngine";
import { getViewer, isSupabaseServerReady } from "@/services/supabase/server";
import type { RecommendationResponse } from "@/types";

// Простой счётчик обращений к платной модели. Живёт в памяти одного сервера —
// для продакшена перенесите его в базу данных (см. DOCUMENTATION/API_GUIDE.md).
const usage = new Map<string, number>();

function takeAiSlot(key: string, limit: number): boolean {
  const today = `${new Date().toISOString().slice(0, 10)}:${key}`;
  const used = usage.get(today) ?? 0;
  if (used >= limit) return false;
  usage.set(today, used + 1);
  return true;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const input = parseRecommendationRequest(body);
  const { userId, plan } = await getViewer(request);
  const limit = LIMITS[plan].results;
  const ru = input.locale === "ru";
  let notice: string | undefined;

  if (isAiConfigured()) {
    // Если есть аккаунты, платная модель доступна только вошедшим пользователям
    const allowed = isSupabaseServerReady()
      ? userId !== null && takeAiSlot(userId, LIMITS[plan].aiPerDay)
      : takeAiSlot("everyone", LIMITS.premium.aiPerDay);
    const candidates = WORKS.filter((w) => passesFilters(w, input));

    if (allowed && candidates.length) {
      try {
        const items = await recommendWithModel(candidates, input, limit);
        if (items.length) return Response.json({ mode: "ai", items } satisfies RecommendationResponse);
      } catch (error) {
        console.error(error);
        notice = ru ? "AI-сервис не ответил, показан локальный подбор." : "The AI service failed, showing local results.";
      }
    } else if (!allowed) {
      notice = ru ? "AI доступен после входа и в пределах дневного лимита." : "AI requires sign-in and is limited per day.";
    }
  }

  return Response.json({ mode: "demo", items: recommendLocally(WORKS, input, limit), notice } satisfies RecommendationResponse);
}
