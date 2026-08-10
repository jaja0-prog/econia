import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { getMarketplaceProvider } from '../lib/mercadolivre'
import { logActivity } from '../lib/db/logs'
import { generateId } from '../lib/utils/id'

const competitors = new Hono<{ Bindings: Env; Variables: Variables }>()
competitors.use('*', requireAuth)

// GET /api/competitors/search — analisa concorrentes a partir de uma palavra-chave, URL ou ID.
// Seção 16: cria ranking de SEO, Oferta, Conteúdo, Preço e Potencial por concorrente.
const searchSchema = z.object({
  query: z.string().min(1, 'Informe uma URL, ID ou palavra-chave'),
  projectId: z.string().optional(),
})

function computeCompetitorScores(product: { price: number; rating?: number; reviewsCount?: number; title: string }, avgPrice: number) {
  // SEO score: heurística simples baseada no comprimento e presença de palavras-chave no título
  const titleLength = product.title.length
  const seoScore = Math.max(0, Math.min(100, Math.round((titleLength / 60) * 100)))

  // Offer score: baseado em avaliação e quantidade de reviews (prova social)
  const rating = product.rating ?? 0
  const reviews = product.reviewsCount ?? 0
  const offerScore = Math.max(0, Math.min(100, Math.round((rating / 5) * 60 + Math.min(reviews / 50, 1) * 40)))

  // Content score: aproximação — presença de detalhes no título (proxy de conteúdo)
  const contentScore = Math.max(0, Math.min(100, Math.round((titleLength / 80) * 100)))

  // Price score: quanto mais próximo (levemente abaixo) da média, melhor posicionado
  const priceScore = avgPrice > 0
    ? Math.max(0, Math.min(100, Math.round(100 - Math.abs(product.price - avgPrice) / avgPrice * 100)))
    : 50

  const potentialScore = Math.round((seoScore + offerScore + contentScore + priceScore) / 4)

  return { seoScore, offerScore, contentScore, priceScore, potentialScore }
}

competitors.get('/search', async (c) => {
  const parsed = searchSchema.safeParse({ query: c.req.query('query'), projectId: c.req.query('projectId') })
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Parâmetros inválidos' }, 400)
  }

  const userId = c.get('userId')
  const provider = getMarketplaceProvider(c.env)

  try {
    const products = await provider.searchProducts(parsed.data.query, { limit: 8 })
    const avgPrice = products.length > 0 ? products.reduce((s, p) => s + p.price, 0) / products.length : 0

    const analyzed = []
    for (const product of products) {
      const scores = computeCompetitorScores(product, avgPrice)
      const id = generateId()

      await c.env.DB
        .prepare(
          `INSERT INTO competitors (id, user_id, project_id, source_query, external_id, title, price, rating, reviews_count, seo_score, offer_score, content_score, price_score, potential_score, is_mock)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          userId,
          parsed.data.projectId ?? null,
          parsed.data.query,
          product.externalId ?? null,
          product.title,
          product.price,
          product.rating ?? null,
          product.reviewsCount ?? null,
          scores.seoScore,
          scores.offerScore,
          scores.contentScore,
          scores.priceScore,
          scores.potentialScore,
          provider.isMock ? 1 : 0
        )
        .run()

      analyzed.push({ id, ...product, ...scores })
    }

    await logActivity(c.env.DB, { userId, action: 'competitors.search', endpoint: '/api/competitors/search' })

    return c.json({ ok: true, data: { results: analyzed, avgPrice: Math.round(avgPrice * 100) / 100, isMock: provider.isMock } })
  } catch (error) {
    await logActivity(c.env.DB, { userId, action: 'competitors.search', status: 'error', errorMessage: String(error), endpoint: '/api/competitors/search' })
    return c.json({ ok: false, error: 'Não foi possível analisar a concorrência neste momento.' }, 502)
  }
})

export default competitors
