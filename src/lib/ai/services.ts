// ============================================================================
// Serviços de IA — combinam prompts especializados + client + validação Zod.
// Esta é a única camada que os endpoints da API devem chamar (seção 2, 37).
// ============================================================================
import { z } from 'zod'
import { completeJson, completeChat, type AiEnv } from './client'
import { buildTitleMessages } from './prompts/title'
import { buildDescriptionMessages } from './prompts/description'
import { buildAnalysisMessages } from './prompts/analysis'
import { buildPricingMessages, type PricingContextInput } from './prompts/pricing'
import { buildAssistantMessages, type AssistantContext } from './prompts/assistant'
import type {
  TitleGenerationInput,
  TitleGenerationResult,
  DescriptionGenerationInput,
  DescriptionGenerationResult,
  ListingAnalysisInput,
  ListingAnalysisResult,
} from '../../types'
import type { AiChatMessage } from './client'

const AI_MODEL = 'gpt-5-mini'

// -------------------- Schemas de validação da resposta da IA --------------------

const titleOptionSchema = z.object({
  text: z.string().min(1),
  seoScore: z.number().min(0).max(100),
  keywordScore: z.number().min(0).max(100),
  clarityScore: z.number().min(0).max(100),
  conversionScore: z.number().min(0).max(100),
  keywords: z.array(z.string()).default([]),
})

const titleResultSchema = z.object({
  titles: z.array(titleOptionSchema).min(1),
  recommendedTitle: z.string(),
})

const descriptionResultSchema = z.object({
  mainDescription: z.string(),
  benefits: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  specifications: z.array(z.string()).default([]),
  packageContents: z.array(z.string()).default([]),
  importantInfo: z.array(z.string()).default([]),
  faq: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
})

const analysisResultSchema = z.object({
  overallScore: z.number().min(0).max(100),
  titleScore: z.number().min(0).max(100),
  descriptionScore: z.number().min(0).max(100),
  seoScore: z.number().min(0).max(100),
  keywordScore: z.number().min(0).max(100),
  clarityScore: z.number().min(0).max(100),
  conversionScore: z.number().min(0).max(100),
  strengths: z.array(z.string()).default([]),
  issues: z.array(z.string()).default([]),
  opportunities: z.array(z.string()).default([]),
  recommendations: z.array(z.string()).default([]),
  optimizedTitle: z.string().optional(),
  optimizedDescription: z.string().optional(),
})

// -------------------- Serviço: Gerador de Títulos --------------------

export async function generateTitles(
  env: AiEnv,
  input: TitleGenerationInput
): Promise<TitleGenerationResult> {
  const messages = buildTitleMessages(input)
  const raw = await completeJson<unknown>(env, messages, { model: AI_MODEL, temperature: 0.7 })
  const parsed = titleResultSchema.parse(raw)

  const titles = parsed.titles.map((t) => ({
    text: t.text,
    characterCount: t.text.length,
    seoScore: Math.round(t.seoScore),
    keywordScore: Math.round(t.keywordScore),
    clarityScore: Math.round(t.clarityScore),
    conversionScore: Math.round(t.conversionScore),
    keywords: t.keywords,
  }))

  // Garante que o título recomendado existe na lista; caso contrário, escolhe o de maior média
  const exists = titles.some((t) => t.text === parsed.recommendedTitle)
  const recommendedTitle = exists
    ? parsed.recommendedTitle
    : titles.reduce((best, t) => {
        const scoreOf = (x: typeof t) => x.seoScore + x.keywordScore + x.clarityScore + x.conversionScore
        return scoreOf(t) > scoreOf(best) ? t : best
      }, titles[0]).text

  return { titles, recommendedTitle }
}

// -------------------- Serviço: Gerador de Descrições --------------------

export async function generateDescription(
  env: AiEnv,
  input: DescriptionGenerationInput
): Promise<DescriptionGenerationResult> {
  const messages = buildDescriptionMessages(input)
  const raw = await completeJson<unknown>(env, messages, { model: AI_MODEL, temperature: 0.6 })
  const parsed = descriptionResultSchema.parse(raw)
  return parsed
}

// -------------------- Serviço: Otimizador de Anúncios --------------------

export async function analyzeListing(
  env: AiEnv,
  input: ListingAnalysisInput
): Promise<ListingAnalysisResult> {
  const messages = buildAnalysisMessages(input)
  const raw = await completeJson<unknown>(env, messages, { model: AI_MODEL, temperature: 0.4 })
  const parsed = analysisResultSchema.parse(raw)
  return {
    overallScore: Math.round(parsed.overallScore),
    titleScore: Math.round(parsed.titleScore),
    descriptionScore: Math.round(parsed.descriptionScore),
    seoScore: Math.round(parsed.seoScore),
    keywordScore: Math.round(parsed.keywordScore),
    clarityScore: Math.round(parsed.clarityScore),
    conversionScore: Math.round(parsed.conversionScore),
    strengths: parsed.strengths,
    issues: parsed.issues,
    opportunities: parsed.opportunities,
    recommendations: parsed.recommendations,
    optimizedTitle: parsed.optimizedTitle,
    optimizedDescription: parsed.optimizedDescription,
  }
}

// -------------------- Serviço: Explicação de Preço (texto livre) --------------------

export async function explainPricing(env: AiEnv, input: PricingContextInput): Promise<string> {
  const messages = buildPricingMessages(input)
  return completeChat(env, messages, { model: AI_MODEL, temperature: 0.5, maxTokens: 300 })
}

// -------------------- Serviço: Assistente de IA (chat) --------------------

export async function assistantReply(
  env: AiEnv,
  context: AssistantContext,
  history: AiChatMessage[]
): Promise<string> {
  const messages = buildAssistantMessages(context, history)
  return completeChat(env, messages, { model: AI_MODEL, temperature: 0.6, maxTokens: 600 })
}
