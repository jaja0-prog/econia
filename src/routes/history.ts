import { Hono } from 'hono'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'

const history = new Hono<{ Bindings: Env; Variables: Variables }>()
history.use('*', requireAuth)

// GET /api/history — histórico unificado (seção 23) com filtros por tipo/data/marketplace
history.get('/', async (c) => {
  const userId = c.get('userId')
  const type = c.req.query('type') // title | description | analysis | search | trend | competition | profit
  const limit = Math.min(Number(c.req.query('limit') ?? 50), 100)

  const queries: Promise<any>[] = []
  const wantsAll = !type

  if (wantsAll || type === 'title') {
    queries.push(
      c.env.DB.prepare(
        `SELECT id, 'title' as type, recommended_title as summary, platform as marketplace, created_at FROM generated_titles WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
      )
        .bind(userId, limit)
        .all()
        .then((r) => r.results ?? [])
    )
  }
  if (wantsAll || type === 'description') {
    queries.push(
      c.env.DB.prepare(
        `SELECT id, 'description' as type, substr(main_description, 1, 80) as summary, platform as marketplace, created_at FROM generated_descriptions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
      )
        .bind(userId, limit)
        .all()
        .then((r) => r.results ?? [])
    )
  }
  if (wantsAll || type === 'analysis') {
    queries.push(
      c.env.DB.prepare(
        `SELECT id, 'analysis' as type, input_title as summary, marketplace, created_at FROM listing_analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
      )
        .bind(userId, limit)
        .all()
        .then((r) => r.results ?? [])
    )
  }
  if (wantsAll || type === 'search') {
    queries.push(
      c.env.DB.prepare(
        `SELECT id, 'search' as type, query as summary, marketplace, created_at FROM product_searches WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
      )
        .bind(userId, limit)
        .all()
        .then((r) => r.results ?? [])
    )
  }
  if (wantsAll || type === 'trend') {
    queries.push(
      c.env.DB.prepare(
        `SELECT id, 'trend' as type, keyword as summary, region as marketplace, created_at FROM trend_searches WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
      )
        .bind(userId, limit)
        .all()
        .then((r) => r.results ?? [])
    )
  }
  if (wantsAll || type === 'competition') {
    queries.push(
      c.env.DB.prepare(
        `SELECT id, 'competition' as type, source_query as summary, 'mercadolivre' as marketplace, created_at FROM competitors WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
      )
        .bind(userId, limit)
        .all()
        .then((r) => r.results ?? [])
    )
  }
  if (wantsAll || type === 'profit') {
    queries.push(
      c.env.DB.prepare(
        `SELECT id, 'profit' as type, product_name as summary, 'universal' as marketplace, created_at FROM profit_calculations WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`
      )
        .bind(userId, limit)
        .all()
        .then((r) => r.results ?? [])
    )
  }

  const resultsArrays = await Promise.all(queries)
  const combined = resultsArrays.flat().sort((a, b) => (a.created_at < b.created_at ? 1 : -1))

  return c.json({ ok: true, data: combined.slice(0, limit) })
})

history.delete('/:type/:id', async (c) => {
  const userId = c.get('userId')
  const type = c.req.param('type')
  const id = c.req.param('id')

  const tableMap: Record<string, string> = {
    title: 'generated_titles',
    description: 'generated_descriptions',
    analysis: 'listing_analyses',
    search: 'product_searches',
    trend: 'trend_searches',
    competition: 'competitors',
    profit: 'profit_calculations',
  }
  const table = tableMap[type]
  if (!table) return c.json({ ok: false, error: 'Tipo inválido' }, 400)

  await c.env.DB.prepare(`DELETE FROM ${table} WHERE id = ? AND user_id = ?`).bind(id, userId).run()
  return c.json({ ok: true, data: { success: true } })
})

export default history
