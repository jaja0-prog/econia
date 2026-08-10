import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { completeOnboarding, getUserPreferences } from '../lib/db/users'
import { logActivity } from '../lib/db/logs'

const onboarding = new Hono<{ Bindings: Env; Variables: Variables }>()

const schema = z.object({
  marketplaces: z.array(z.enum(['mercadolivre', 'shopee', 'universal'])).min(1),
  goals: z.array(z.string()).min(1),
})

onboarding.post('/', requireAuth, async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const userId = c.get('userId')
  await completeOnboarding(c.env.DB, userId, parsed.data)
  await logActivity(c.env.DB, { userId, action: 'onboarding.complete', status: 'success' })

  return c.json({ ok: true, data: { success: true } })
})

onboarding.get('/status', requireAuth, async (c) => {
  const user = c.get('user') as any
  const prefs = await getUserPreferences(c.env.DB, c.get('userId'))
  return c.json({
    ok: true,
    data: {
      onboardingCompleted: !!user.onboarding_completed,
      marketplaces: prefs ? JSON.parse(prefs.marketplaces) : [],
      goals: prefs ? JSON.parse(prefs.goals) : [],
    },
  })
})

export default onboarding
