import { Hono } from 'hono'
import { z } from 'zod'
import type { Env, Variables } from '../env'
import { requireAuth } from '../middleware/auth'
import { generateTitles, generateDescription, analyzeListing, assistantReply } from '../lib/ai/services'
import { AiConfigError, AiRequestError } from '../lib/ai/client'
import { logActivity } from '../lib/db/logs'
import { generateId } from '../lib/utils/id'
import { checkAndIncrementUsage } from '../lib/utils/rateLimit'

const ai = new Hono<{ Bindings: Env; Variables: Variables }>()
ai.use('*', requireAuth)

function handleAiError(c: any, error: unknown, endpoint: string) {
  console.error(`Erro em ${endpoint}:`, error)
  if (error instanceof AiConfigError) {
    return c.json(
      { ok: false, error: 'A geração por IA ainda não está configurada neste ambiente. Configure OPENAI_API_KEY para habilitar esta funcionalidade.', code: 'AI_NOT_CONFIGURED' },
      503
    )
  }
  if (error instanceof AiRequestError) {
    return c.json({ ok: false, error: 'Não foi possível processar a solicitação de IA neste momento. Tente novamente.', code: 'AI_REQUEST_FAILED' }, 502)
  }
  if (error instanceof z.ZodError) {
    return c.json({ ok: false, error: 'A resposta da IA veio em formato inesperado. Tente novamente.', code: 'AI_INVALID_RESPONSE' }, 502)
  }
  return c.json({ ok: false, error: 'Erro inesperado ao processar a solicitação.' }, 500)
}

async function enforceRateLimit(c: any, action: string) {
  const userId = c.get('userId')
  const plan = c.get('userPlan')
  const result = await checkAndIncrementUsage(c.env.DB, userId, action, plan)
  if (!result.allowed) {
    return c.json(
      { ok: false, error: `Limite diário do plano atingido (${result.limit}/dia). Faça upgrade do plano para continuar.`, code: 'RATE_LIMIT_EXCEEDED' },
      429
    )
  }
  return null
}

// -------------------- POST /api/ai/title --------------------

const titleInputSchema = z.object({
  product: z.string().min(2, 'Informe o nome do produto'),
  category: z.string().optional(),
  brand: z.string().optional(),
  model: z.string().optional(),
  characteristics: z.string().optional(),
  material: z.string().optional(),
  color: z.string().optional(),
  targetAudience: z.string().optional(),
  platform: z.enum(['mercadolivre', 'shopee', 'universal']).default('universal'),
  keywords: z.string().optional(),
  projectId: z.string().optional(),
})

ai.post('/title', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = titleInputSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const limitResponse = await enforceRateLimit(c, 'ai_generation')
  if (limitResponse) return limitResponse

  try {
    const result = await generateTitles(c.env, parsed.data)

    const id = generateId()
    await c.env.DB
      .prepare(
        `INSERT INTO generated_titles (id, user_id, project_id, product_input, platform, titles, recommended_title, ai_model)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        c.get('userId'),
        parsed.data.projectId ?? null,
        JSON.stringify(parsed.data),
        parsed.data.platform,
        JSON.stringify(result.titles),
        result.recommendedTitle,
        'gpt-5-mini'
      )
      .run()

    await logActivity(c.env.DB, { userId: c.get('userId'), action: 'ai.title.generate', entityType: 'generated_title', entityId: id, endpoint: '/api/ai/title' })

    return c.json({ ok: true, data: { id, ...result } })
  } catch (error) {
    await logActivity(c.env.DB, { userId: c.get('userId'), action: 'ai.title.generate', status: 'error', errorMessage: String(error), endpoint: '/api/ai/title' })
    return handleAiError(c, error, '/api/ai/title')
  }
})

// -------------------- POST /api/ai/description --------------------

const descriptionInputSchema = z.object({
  product: z.string().min(2, 'Informe o nome do produto'),
  characteristics: z.string().optional(),
  material: z.string().optional(),
  dimensions: z.string().optional(),
  color: z.string().optional(),
  model: z.string().optional(),
  packageContents: z.string().optional(),
  compatibility: z.string().optional(),
  differentiators: z.string().optional(),
  platform: z.enum(['mercadolivre', 'shopee', 'universal']).default('universal'),
  projectId: z.string().optional(),
})

ai.post('/description', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = descriptionInputSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const limitResponse = await enforceRateLimit(c, 'ai_generation')
  if (limitResponse) return limitResponse

  try {
    const result = await generateDescription(c.env, parsed.data)

    const id = generateId()
    await c.env.DB
      .prepare(
        `INSERT INTO generated_descriptions (id, user_id, project_id, product_input, platform, main_description, benefits, features, specifications, package_contents, important_info, faq, ai_model)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        c.get('userId'),
        parsed.data.projectId ?? null,
        JSON.stringify(parsed.data),
        parsed.data.platform,
        result.mainDescription,
        JSON.stringify(result.benefits),
        JSON.stringify(result.features),
        JSON.stringify(result.specifications),
        JSON.stringify(result.packageContents),
        JSON.stringify(result.importantInfo),
        JSON.stringify(result.faq),
        'gpt-5-mini'
      )
      .run()

    await logActivity(c.env.DB, { userId: c.get('userId'), action: 'ai.description.generate', entityType: 'generated_description', entityId: id, endpoint: '/api/ai/description' })

    return c.json({ ok: true, data: { id, ...result } })
  } catch (error) {
    await logActivity(c.env.DB, { userId: c.get('userId'), action: 'ai.description.generate', status: 'error', errorMessage: String(error), endpoint: '/api/ai/description' })
    return handleAiError(c, error, '/api/ai/description')
  }
})

// -------------------- POST /api/ai/analyze-listing --------------------

const analysisInputSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  characteristics: z.string().optional(),
  url: z.string().optional(),
  marketplace: z.enum(['mercadolivre', 'shopee', 'universal']).default('universal'),
  projectId: z.string().optional(),
}).refine((data) => data.title || data.description || data.characteristics || data.url, {
  message: 'Informe ao menos um campo (título, descrição, características ou URL)',
})

ai.post('/analyze-listing', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = analysisInputSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const limitResponse = await enforceRateLimit(c, 'analysis')
  if (limitResponse) return limitResponse

  try {
    const result = await analyzeListing(c.env, parsed.data)

    const id = generateId()
    await c.env.DB
      .prepare(
        `INSERT INTO listing_analyses (id, user_id, project_id, input_title, input_description, input_url, marketplace, overall_score, title_score, description_score, seo_score, keyword_score, clarity_score, conversion_score, strengths, issues, opportunities, recommendations, optimized_title, optimized_description, ai_model)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        c.get('userId'),
        parsed.data.projectId ?? null,
        parsed.data.title ?? null,
        parsed.data.description ?? null,
        parsed.data.url ?? null,
        parsed.data.marketplace,
        result.overallScore,
        result.titleScore,
        result.descriptionScore,
        result.seoScore,
        result.keywordScore,
        result.clarityScore,
        result.conversionScore,
        JSON.stringify(result.strengths),
        JSON.stringify(result.issues),
        JSON.stringify(result.opportunities),
        JSON.stringify(result.recommendations),
        result.optimizedTitle ?? null,
        result.optimizedDescription ?? null,
        'gpt-5-mini'
      )
      .run()

    await logActivity(c.env.DB, { userId: c.get('userId'), action: 'ai.listing.analyze', entityType: 'listing_analysis', entityId: id, endpoint: '/api/ai/analyze-listing' })

    return c.json({ ok: true, data: { id, ...result } })
  } catch (error) {
    await logActivity(c.env.DB, { userId: c.get('userId'), action: 'ai.listing.analyze', status: 'error', errorMessage: String(error), endpoint: '/api/ai/analyze-listing' })
    return handleAiError(c, error, '/api/ai/analyze-listing')
  }
})

// -------------------- Assistente de IA (chat) --------------------

const assistantSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1),
  context: z
    .object({
      activeProject: z.object({ name: z.string(), marketplace: z.string() }).nullable().optional(),
      recentProduct: z.record(z.string(), z.unknown()).nullable().optional(),
      recentAnalysis: z.record(z.string(), z.unknown()).nullable().optional(),
    })
    .optional(),
})

ai.post('/assistant', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = assistantSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' }, 400)
  }

  const limitResponse = await enforceRateLimit(c, 'ai_generation')
  if (limitResponse) return limitResponse

  const userId = c.get('userId')
  let conversationId = parsed.data.conversationId

  try {
    if (!conversationId) {
      conversationId = generateId()
      await c.env.DB
        .prepare(`INSERT INTO ai_conversations (id, user_id, title) VALUES (?, ?, ?)`)
        .bind(conversationId, userId, parsed.data.message.slice(0, 60))
        .run()
    }

    // Carrega histórico da conversa (máx. últimas 20 mensagens para contexto)
    const { results: historyRows } = await c.env.DB
      .prepare(`SELECT role, content FROM ai_messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT 20`)
      .bind(conversationId)
      .all<{ role: 'user' | 'assistant'; content: string }>()

    const history = [...(historyRows ?? []), { role: 'user' as const, content: parsed.data.message }]

    await c.env.DB
      .prepare(`INSERT INTO ai_messages (id, conversation_id, role, content, context_snapshot) VALUES (?, ?, 'user', ?, ?)`)
      .bind(generateId(), conversationId, parsed.data.message, JSON.stringify(parsed.data.context ?? {}))
      .run()

    const reply = await assistantReply(c.env, parsed.data.context ?? {}, history)

    await c.env.DB
      .prepare(`INSERT INTO ai_messages (id, conversation_id, role, content) VALUES (?, ?, 'assistant', ?)`)
      .bind(generateId(), conversationId, reply)
      .run()

    await c.env.DB
      .prepare(`UPDATE ai_conversations SET updated_at = datetime('now') WHERE id = ?`)
      .bind(conversationId)
      .run()

    await logActivity(c.env.DB, { userId, action: 'ai.assistant.message', entityType: 'ai_conversation', entityId: conversationId, endpoint: '/api/ai/assistant' })

    return c.json({ ok: true, data: { conversationId, reply } })
  } catch (error) {
    await logActivity(c.env.DB, { userId, action: 'ai.assistant.message', status: 'error', errorMessage: String(error), endpoint: '/api/ai/assistant' })
    return handleAiError(c, error, '/api/ai/assistant')
  }
})

ai.get('/assistant/conversations', async (c) => {
  const { results } = await c.env.DB
    .prepare(`SELECT id, title, created_at, updated_at FROM ai_conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 30`)
    .bind(c.get('userId'))
    .all()
  return c.json({ ok: true, data: results ?? [] })
})

ai.get('/assistant/conversations/:id/messages', async (c) => {
  const { results } = await c.env.DB
    .prepare(
      `SELECT m.id, m.role, m.content, m.created_at FROM ai_messages m
       INNER JOIN ai_conversations conv ON conv.id = m.conversation_id
       WHERE m.conversation_id = ? AND conv.user_id = ?
       ORDER BY m.created_at ASC`
    )
    .bind(c.req.param('id'), c.get('userId'))
    .all()
  return c.json({ ok: true, data: results ?? [] })
})

export default ai
