import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { searchKeywords } from '../lib/seo/keywords'
import { logActivity } from '../lib/db/logs'
import { generateId } from '../lib/utils/id'

const keywords = new Hono<{ Bindings: Env; Variables: Variables }>()
keywords.use('*', requireAuth)

const searchSchema = z.object({
  product: z.string().min(1, 'Informe o produto'),
  category: z.string().optional(),
  country: z.string().optional(),
  marketplace: z.string().optional(),
})

keywords.get('/search', async (c) => {
  const parsed = searchSchema.safeParse({
    product: c.req.query('product'),
    category: c.req.query('category'),
    country: c.req.query('country'),
    marketplace: c.req.query('marketplace'),
  })
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Parâmetros inválidos' }, 400)
  }

  const userId = c.get('userId')
  try {
    const results = await searchKeywords(c.env, parsed.data)

    for (const kw of results) {
      await c.env.DB
        .prepare(
          `INSERT INTO keywords (id, user_id, product_query, category, country, marketplace, keyword, volume, trend, competition, opportunity_score, is_mock)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          generateId(),
          userId,
          parsed.data.product,
          parsed.data.category ?? null,
          parsed.data.country ?? 'BR',
          parsed.data.marketplace ?? 'mercadolivre',
          kw.keyword,
          kw.volume,
          kw.trend,
          kw.competition,
          kw.opportunityScore,
          kw.isMock ? 1 : 0
        )
        .run()
    }

    await logActivity(c.env.DB, { userId, action: 'keywords.search', endpoint: '/api/keywords/search' })

    return c.json({ ok: true, data: results })
  } catch (error) {
    await logActivity(c.env.DB, { userId, action: 'keywords.search', status: 'error', errorMessage: String(error), endpoint: '/api/keywords/search' })
    return c.json({ ok: false, error: 'Não foi possível consultar palavras-chave neste momento.' }, 502)
  }
})

export default keywords
