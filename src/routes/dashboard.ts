import { Hono } from 'hono'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { listRecentActivity } from '../lib/db/logs'

const dashboard = new Hono<{ Bindings: Env; Variables: Variables }>()
dashboard.use('*', requireAuth)

dashboard.get('/summary', async (c) => {
  const userId = c.get('userId')
  const db = c.env.DB

  const [titlesCount, descriptionsCount, searchesCount, analysesCount, topOpportunities, recentActivity] =
    await Promise.all([
      db.prepare(`SELECT COUNT(*) as count FROM generated_titles WHERE user_id = ?`).bind(userId).first<{ count: number }>(),
      db.prepare(`SELECT COUNT(*) as count FROM generated_descriptions WHERE user_id = ?`).bind(userId).first<{ count: number }>(),
      db.prepare(`SELECT COUNT(*) as count FROM product_searches WHERE user_id = ?`).bind(userId).first<{ count: number }>(),
      db.prepare(`SELECT COUNT(*) as count FROM listing_analyses WHERE user_id = ?`).bind(userId).first<{ count: number }>(),
      db
        .prepare(`SELECT product_name, opportunity_score, marketplace, is_mock FROM opportunities WHERE user_id = ? ORDER BY opportunity_score DESC LIMIT 5`)
        .bind(userId)
        .all(),
      listRecentActivity(db, userId, 8),
    ])

  // Palavras-chave com maior "crescimento" — usamos trend_searches recentes classificadas EM_ALTA
  const { results: trendingKeywords } = await db
    .prepare(
      `SELECT keyword, growth_pct, classification, is_mock FROM trend_searches WHERE user_id = ? AND classification = 'EM_ALTA' ORDER BY created_at DESC LIMIT 5`
    )
    .bind(userId)
    .all()

  return c.json({
    ok: true,
    data: {
      metrics: {
        productsAnalyzed: (searchesCount?.count ?? 0) + (analysesCount?.count ?? 0),
        listingsCreated: titlesCount?.count ?? 0,
        titlesGenerated: titlesCount?.count ?? 0,
        descriptionsGenerated: descriptionsCount?.count ?? 0,
        searchesPerformed: searchesCount?.count ?? 0,
      },
      recentActivity,
      topOpportunities: topOpportunities.results ?? [],
      trendingKeywords: trendingKeywords ?? [],
    },
  })
})

export default dashboard
