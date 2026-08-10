import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { calculateProfit } from '../lib/pricing/profitCalculator'
import { calculatePriceRecommendation } from '../lib/pricing/priceRecommendation'
import { logActivity } from '../lib/db/logs'
import { generateId } from '../lib/utils/id'

const pricing = new Hono<{ Bindings: Env; Variables: Variables }>()
pricing.use('*', requireAuth)

const calculateSchema = z.object({
  productName: z.string().optional(),
  costPrice: z.coerce.number().min(0),
  salePrice: z.coerce.number().min(0),
  commissionPct: z.coerce.number().min(0).max(100).default(0),
  shippingCost: z.coerce.number().min(0).default(0),
  packagingCost: z.coerce.number().min(0).default(0),
  taxPct: z.coerce.number().min(0).max(100).default(0),
  otherCosts: z.coerce.number().min(0).default(0),
  projectId: z.string().optional(),
})

pricing.post('/calculate', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = calculateSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const result = calculateProfit(parsed.data)
  const userId = c.get('userId')
  const id = generateId()

  await c.env.DB
    .prepare(
      `INSERT INTO profit_calculations (id, user_id, project_id, product_name, cost_price, sale_price, commission_pct, shipping_cost, packaging_cost, tax_pct, other_costs, revenue, total_costs, profit, margin_pct, roi_pct, break_even_units, scenarios)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      userId,
      parsed.data.projectId ?? null,
      parsed.data.productName ?? null,
      parsed.data.costPrice,
      parsed.data.salePrice,
      parsed.data.commissionPct,
      parsed.data.shippingCost,
      parsed.data.packagingCost,
      parsed.data.taxPct,
      parsed.data.otherCosts,
      result.revenue,
      result.totalCosts,
      result.profit,
      result.marginPct,
      result.roiPct,
      result.breakEvenUnits,
      JSON.stringify(result.scenarios)
    )
    .run()

  await logActivity(c.env.DB, { userId, action: 'pricing.calculate', entityType: 'profit_calculation', entityId: id, endpoint: '/api/pricing/calculate' })

  return c.json({ ok: true, data: { id, ...result } })
})

const recommendSchema = z.object({
  costPrice: z.coerce.number().min(0),
  commissionPct: z.coerce.number().min(0).max(100),
  shippingCost: z.coerce.number().min(0).optional(),
  minMarginPct: z.coerce.number().min(0).max(100).optional(),
  competitorPrices: z.array(z.coerce.number()).optional(),
})

pricing.post('/recommend', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = recommendSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }
  const result = calculatePriceRecommendation(parsed.data)
  return c.json({ ok: true, data: result })
})

export default pricing
