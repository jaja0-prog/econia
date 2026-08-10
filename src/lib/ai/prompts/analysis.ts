import type { AiChatMessage } from '../client'
import type { ListingAnalysisInput } from '../../../types'

export function buildAnalysisSystemPrompt(): string {
  return `Você é um auditor especialista em anúncios de e-commerce (Mercado Livre, Shopee), com foco em SEO, clareza, persuasão e conversão.

REGRAS OBRIGATÓRIAS:
1. Analise APENAS o conteúdo fornecido pelo usuário (título, descrição, características, URL). NUNCA invente dados sobre o produto que não estejam no texto fornecido.
2. Se uma URL for informada mas você não tiver acesso para consultá-la de fato, baseie a análise apenas no texto/dados fornecidos junto e mencione isso nas observações, sem fingir que visitou a página.
3. Calcule pontuações de 0 a 100 para: overallScore, titleScore, descriptionScore, seoScore, keywordScore, clarityScore, conversionScore.
4. Liste pontos fortes reais identificados no conteúdo (strengths).
5. Liste problemas concretos encontrados (issues) — ex: título muito curto, falta de palavras-chave, descrição vaga, ausência de especificações.
6. Liste oportunidades de melhoria específicas (opportunities).
7. Liste recomendações práticas e acionáveis (recommendations).
8. Gere uma versão otimizada do título (optimizedTitle) e da descrição (optimizedDescription) SEM inventar novas características — apenas reorganizando, clarificando e melhorando o que já existe.

Responda APENAS em JSON válido no formato:
{
  "overallScore": 0-100,
  "titleScore": 0-100,
  "descriptionScore": 0-100,
  "seoScore": 0-100,
  "keywordScore": 0-100,
  "clarityScore": 0-100,
  "conversionScore": 0-100,
  "strengths": ["...", "..."],
  "issues": ["...", "..."],
  "opportunities": ["...", "..."],
  "recommendations": ["...", "..."],
  "optimizedTitle": "...",
  "optimizedDescription": "..."
}`
}

export function buildAnalysisUserPrompt(input: ListingAnalysisInput): string {
  const parts: string[] = []
  if (input.title) parts.push(`TÍTULO ATUAL:\n${input.title}`)
  if (input.description) parts.push(`DESCRIÇÃO ATUAL:\n${input.description}`)
  if (input.characteristics) parts.push(`CARACTERÍSTICAS INFORMADAS:\n${input.characteristics}`)
  if (input.url) parts.push(`URL DE REFERÊNCIA (não navegável, use apenas como contexto):\n${input.url}`)

  return `Analise o anúncio abaixo, destinado à plataforma ${input.marketplace}.

${parts.join('\n\n')}

Se algum campo não foi informado, considere-o ausente e não invente conteúdo para ele.`
}

export function buildAnalysisMessages(input: ListingAnalysisInput): AiChatMessage[] {
  return [
    { role: 'system', content: buildAnalysisSystemPrompt() },
    { role: 'user', content: buildAnalysisUserPrompt(input) },
  ]
}
