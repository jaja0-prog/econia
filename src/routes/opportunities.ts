import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { calculateOpportunityScore } from '../lib/analytics/opportunityScore'
import { getMarketplaceProvider } from '../lib/mercadolivre'
import { getTrendsProvider } from '../lib/trends'
import { logActivity } from '../lib/db/logs'
import { generateId } from '../lib/utils/id'

const opportunities = new Hono<{ Bindings: Env; Variables: Variables }>()
opportunities.use('*', requireAuth)

// POST /api/opportunities/analyze — calcula o Opportunity Score para um produto
// combinando dados do marketplace (mock/real) + trends (mock/real) — nunca IA fabricando números.
const analyzeSchema = z.object({
  productName: z.string().min(1, 'Informe o nome do produto'),
  category: z.string().optional(),
  marketplace: z.enum(['mercadolivre', 'shopee']).default('mercadolivre'),
  costPrice: z.coerce.number().min(0).optional(),
  differentiationScore: z.coerce.number().min(0).max(100).optional(),
})

opportunities.post('/analyze', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = analyzeSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const userId = c.get('userId')
  const marketplaceProvider = getMarketplaceProvider(c.env)
  const trendsProvider = getTrendsProvider(c.env)

  try {
    const [products, trend] = await Promise.all([
      marketplaceProvider.searchProducts(parsed.data.productName, { category: parsed.data.category, limit: 12 }),
      trendsProvider.search(parsed.data.productName, 'BR'),
    ])

    const avgPrice = products.length > 0 ? products.reduce((s, p) => s + p.price, 0) / products.length : 0
    const avgSales = products.length > 0 ? products.reduce((s, p) => s + (p.salesCount ?? 0), 0) / products.length : 0
    const competitorCount = products.length

    // Demand score: baseado no volume médio de vendas observado nos resultados (0-100, normalizado)
    const demandScore = Math.min(100, Math.round((avgSales / 3000) * 100))

    // Trend score: direto da classificação de tendência
    const trendScore = trend.classification === 'EM_ALTA' ? 80 : trend.classification === 'ESTAVEL' ? 50 : 20

    // Competition score: quanto MENOS concorrentes encontrados, maior a pontuação
    const competitionScore = Math.max(0, 100 - competitorCount * 6)

    // Margin score: se custo foi informado, calcula margem potencial vs preço médio de mercado
    let marginScore = 50
    let estimatedMarginPct: number | null = null
    if (parsed.data.costPrice && avgPrice > 0) {
      estimatedMarginPct = Math.round(((avgPrice - parsed.data.costPrice) / avgPrice) * 1000) / 10
      marginScore = Math.max(0, Math.min(100, Math.round(estimatedMarginPct * 2)))
    }

    const differentiationScore = parsed.data.differentiationScore ?? 50

    const score = calculateOpportunityScore({
      demandScore,
      trendScore,
      competitionScore,
      marginScore,
      differentiationScore,
    })

    const id = generateId()
    await c.env.DB
      .prepare(
        `INSERT INTO opportunities (id, user_id, product_name, category, marketplace, avg_price, demand_score, trend_score, competition_score, margin_score, differentiation_score, opportunity_score, estimated_margin_pct, filters, is_mock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        userId,
        parsed.data.productName,
        parsed.data.category ?? null,
        parsed.data.marketplace,
        avgPrice,
        score.demandScore,
        score.trendScore,
        score.competitionScore,
        score.marginScore,
        score.differentiationScore,
        score.opportunityScore,
        estimatedMarginPct,
        JSON.stringify(parsed.data),
        marketplaceProvider.isMock ? 1 : 0
      )
      .run()

    await logActivity(c.env.DB, { userId, action: 'opportunities.analyze', entityType: 'opportunity', entityId: id, endpoint: '/api/opportunities/analyze' })

    return c.json({
      ok: true,
      data: {
        id,
        productName: parsed.data.productName,
        avgPrice: Math.round(avgPrice * 100) / 100,
        competitorCount,
        estimatedMarginPct,
        ...score,
        isMock: marketplaceProvider.isMock || trend.isMock,
      },
    })
  } catch (error) {
    await logActivity(c.env.DB, { userId, action: 'opportunities.analyze', status: 'error', errorMessage: String(error), endpoint: '/api/opportunities/analyze' })
    return c.json({ ok: false, error: 'Não foi possível calcular a oportunidade neste momento.' }, 502)
  }
})

opportunities.get('/', async (c) => {
  const { results } = await c.env.DB
    .prepare(`SELECT * FROM opportunities WHERE user_id = ? ORDER BY opportunity_score DESC LIMIT 50`)
    .bind(c.get('userId'))
    .all()
  return c.json({ ok: true, data: results ?? [] })
})

export default opportunities
