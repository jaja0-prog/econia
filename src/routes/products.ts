import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { getMarketplaceProvider } from '../lib/mercadolivre'
import { logActivity } from '../lib/db/logs'
import { generateId } from '../lib/utils/id'
import { checkAndIncrementUsage } from '../lib/utils/rateLimit'

const products = new Hono<{ Bindings: Env; Variables: Variables }>()
products.use('*', requireAuth)

const searchSchema = z.object({
  q: z.string().min(1, 'Informe o termo de busca'),
  category: z.string().optional(),
  priceMin: z.coerce.number().optional(),
  priceMax: z.coerce.number().optional(),
  sortBy: z.enum(['relevance', 'price_asc', 'price_desc', 'best_seller', 'best_rating']).optional(),
})

products.get('/search', async (c) => {
  const parsed = searchSchema.safeParse({
    q: c.req.query('q'),
    category: c.req.query('category'),
    priceMin: c.req.query('priceMin'),
    priceMax: c.req.query('priceMax'),
    sortBy: c.req.query('sortBy'),
  })
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Parâmetros inválidos' }, 400)
  }

  const userId = c.get('userId')
  const limitResult = await checkAndIncrementUsage(c.env.DB, userId, 'search', c.get('userPlan'))
  if (!limitResult.allowed) {
    return c.json({ ok: false, error: `Limite diário de pesquisas atingido (${limitResult.limit}/dia).`, code: 'RATE_LIMIT_EXCEEDED' }, 429)
  }

  const provider = getMarketplaceProvider(c.env)

  try {
    const results = await provider.searchProducts(parsed.data.q, {
      category: parsed.data.category,
      priceMin: parsed.data.priceMin,
      priceMax: parsed.data.priceMax,
      sortBy: parsed.data.sortBy,
      limit: 12,
    })

    const searchId = generateId()
    await c.env.DB
      .prepare(
        `INSERT INTO product_searches (id, user_id, query, category, price_min, price_max, marketplace, filters, result_count, is_mock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        searchId,
        userId,
        parsed.data.q,
        parsed.data.category ?? null,
        parsed.data.priceMin ?? null,
        parsed.data.priceMax ?? null,
        provider.name,
        JSON.stringify(parsed.data),
        results.length,
        provider.isMock ? 1 : 0
      )
      .run()

    await logActivity(c.env.DB, { userId, action: 'products.search', entityType: 'product_search', entityId: searchId, endpoint: '/api/products/search' })

    return c.json({ ok: true, data: { searchId, results, isMock: provider.isMock, provider: provider.name } })
  } catch (error) {
    await logActivity(c.env.DB, { userId, action: 'products.search', status: 'error', errorMessage: String(error), endpoint: '/api/products/search' })
    return c.json({ ok: false, error: 'Não foi possível consultar os dados neste momento.' }, 502)
  }
})

products.get('/:id', async (c) => {
  const provider = getMarketplaceProvider(c.env)
  try {
    const product = await provider.getProduct(c.req.param('id'))
    if (!product) return c.json({ ok: false, error: 'Produto não encontrado' }, 404)
    return c.json({ ok: true, data: product })
  } catch {
    return c.json({ ok: false, error: 'Não foi possível consultar os dados neste momento.' }, 502)
  }
})

export default products
