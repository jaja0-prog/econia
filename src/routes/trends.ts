import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { getTrendsProvider } from '../lib/trends'
import { logActivity } from '../lib/db/logs'
import { generateId } from '../lib/utils/id'

const trends = new Hono<{ Bindings: Env; Variables: Variables }>()
trends.use('*', requireAuth)

const searchSchema = z.object({
  keyword: z.string().min(1, 'Informe a palavra-chave'),
  region: z.string().optional(),
})

trends.get('/search', async (c) => {
  const parsed = searchSchema.safeParse({ keyword: c.req.query('keyword'), region: c.req.query('region') })
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Parâmetros inválidos' }, 400)
  }

  const userId = c.get('userId')
  const provider = getTrendsProvider(c.env)

  try {
    const result = await provider.search(parsed.data.keyword, parsed.data.region || 'BR')

    const id = generateId()
    await c.env.DB
      .prepare(
        `INSERT INTO trend_searches (id, user_id, keyword, region, classification, growth_pct, seasonality, related_terms, series, provider, is_mock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        userId,
        result.keyword,
        result.region,
        result.classification,
        result.growthPct,
        result.seasonality,
        JSON.stringify(result.relatedTerms),
        JSON.stringify(result.series),
        result.provider,
        result.isMock ? 1 : 0
      )
      .run()

    await logActivity(c.env.DB, { userId, action: 'trends.search', entityType: 'trend_search', entityId: id, endpoint: '/api/trends/search' })

    return c.json({ ok: true, data: { id, ...result } })
  } catch (error) {
    await logActivity(c.env.DB, { userId, action: 'trends.search', status: 'error', errorMessage: String(error), endpoint: '/api/trends/search' })
    return c.json({ ok: false, error: 'Não foi possível consultar os dados de tendências neste momento.' }, 502)
  }
})

export default trends
