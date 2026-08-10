import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { updateUserProfile, getUserPreferences, updateUserPreferences } from '../lib/db/users'
import { logActivity } from '../lib/db/logs'

const settings = new Hono<{ Bindings: Env; Variables: Variables }>()
settings.use('*', requireAuth)

settings.get('/', async (c) => {
  const user = c.get('user') as any
  const prefs = await getUserPreferences(c.env.DB, c.get('userId'))
  return c.json({
    ok: true,
    data: {
      profile: { name: user.name, email: user.email, avatarUrl: user.avatar_url, plan: user.plan },
      preferences: prefs
        ? {
            marketplaces: JSON.parse(prefs.marketplaces),
            goals: JSON.parse(prefs.goals),
            aiModel: prefs.ai_model,
            aiTemperature: prefs.ai_temperature,
            defaultCommissionPct: prefs.default_commission_pct,
            defaultPackagingCost: prefs.default_packaging_cost,
            defaultTaxPct: prefs.default_tax_pct,
            theme: prefs.theme,
          }
        : null,
    },
  })
})

const profileSchema = z.object({ name: z.string().min(2).optional(), avatarUrl: z.string().url().optional() })

settings.put('/profile', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = profileSchema.safeParse(body)
  if (!parsed.success) return c.json({ ok: false, error: 'Dados inválidos' }, 400)

  await updateUserProfile(c.env.DB, c.get('userId'), parsed.data)
  await logActivity(c.env.DB, { userId: c.get('userId'), action: 'settings.profile.update' })
  return c.json({ ok: true, data: { success: true } })
})

const preferencesSchema = z.object({
  marketplaces: z.array(z.enum(['mercadolivre', 'shopee', 'universal'])).optional(),
  goals: z.array(z.string()).optional(),
  aiModel: z.string().optional(),
  aiTemperature: z.coerce.number().min(0).max(2).optional(),
  defaultCommissionPct: z.coerce.number().min(0).max(100).optional(),
  defaultPackagingCost: z.coerce.number().min(0).optional(),
  defaultTaxPct: z.coerce.number().min(0).max(100).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
})

settings.put('/preferences', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = preferencesSchema.safeParse(body)
  if (!parsed.success) return c.json({ ok: false, error: 'Dados inválidos' }, 400)

  await updateUserPreferences(c.env.DB, c.get('userId'), parsed.data)
  await logActivity(c.env.DB, { userId: c.get('userId'), action: 'settings.preferences.update' })
  return c.json({ ok: true, data: { success: true } })
})

export default settings
