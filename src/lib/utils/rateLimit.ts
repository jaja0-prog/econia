import type { D1Database } from '@cloudflare/workers-types'
import type { Plan } from '../../types'

// Limites diários por plano — arquitetura preparada para cobrança futura (seção 27)
export const PLAN_LIMITS: Record<Plan, Record<string, number>> = {
  free: {
    ai_generation: 20,
    search: 30,
    analysis: 10,
  },
  pro: {
    ai_generation: 300,
    search: 500,
    analysis: 200,
  },
  business: {
    ai_generation: 2000,
    search: 5000,
    analysis: 2000,
  },
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10) // YYYY-MM-DD
}

export interface RateLimitCheckResult {
  allowed: boolean
  remaining: number
  limit: number
}

export async function checkAndIncrementUsage(
  db: D1Database,
  userId: string,
  action: string,
  plan: Plan
): Promise<RateLimitCheckResult> {
  const limit = PLAN_LIMITS[plan]?.[action] ?? PLAN_LIMITS.free[action] ?? 20
  const period = todayKey()

  const row = await db
    .prepare(`SELECT count FROM usage_counters WHERE user_id = ? AND action = ? AND period = ?`)
    .bind(userId, action, period)
    .first<{ count: number }>()

  const currentCount = row?.count ?? 0

  if (currentCount >= limit) {
    return { allowed: false, remaining: 0, limit }
  }

  await db
    .prepare(
      `INSERT INTO usage_counters (user_id, action, period, count) VALUES (?, ?, ?, 1)
       ON CONFLICT (user_id, action, period) DO UPDATE SET count = count + 1`
    )
    .bind(userId, action, period)
    .run()

  return { allowed: true, remaining: limit - currentCount - 1, limit }
}
