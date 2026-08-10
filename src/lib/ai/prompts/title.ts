import type { AiChatMessage } from '../client'
import type { TitleGenerationInput } from '../../../types'

const PLATFORM_RULES: Record<string, string> = {
  mercadolivre:
    'Mercado Livre: limite de 60 caracteres. Priorize palavras-chave de maior intenção de busca no início do título. Não use letras maiúsculas em excesso, não repita palavras, não use caracteres especiais decorativos.',
  shopee:
    'Shopee: limite de 100 caracteres. Pode incluir marca, características e diferenciais reais de forma mais descritiva, mas sempre natural e escaneável.',
  universal:
    'Formato universal (sem plataforma específica definida): limite de 60 caracteres para manter compatibilidade ampla. Priorize clareza e palavras-chave relevantes.',
}

export function buildTitleSystemPrompt(): string {
  return `Você é um especialista em SEO e copywriting para anúncios de e-commerce em marketplaces brasileiros (Mercado Livre e Shopee).

REGRAS OBRIGATÓRIAS:
1. NUNCA invente características, atributos, benefícios ou informações que não foram fornecidas pelo usuário. Use apenas os dados informados.
2. NUNCA adicione termos promocionais como "Original", "Promoção", "Frete Grátis", "Oferta", "Melhor do Brasil", "Imperdível" a menos que o usuário tenha fornecido essa informação explicitamente.
3. Considere: intenção de busca do comprador, relevância das palavras-chave, clareza, características reais do produto, limite de caracteres da plataforma, boas práticas de marketplace, termos comerciais legítimos e potencial de conversão.
4. Não crie títulos por simples concatenação de palavras — construa frases coerentes e naturais que um comprador buscaria e leria com confiança.
5. Gere exatamente 5 opções de título, todas diferentes entre si em estrutura ou ênfase.
6. Para cada título, calcule pontuações de 0 a 100 para: seoScore (uso de palavras-chave relevantes), keywordScore (cobertura das palavras-chave fornecidas), clarityScore (clareza e legibilidade) e conversionScore (potencial de conversão comercial).
7. Identifique as palavras-chave efetivamente usadas em cada título.
8. Indique qual título recomenda como o melhor (recommendedTitle), com base nas maiores pontuações combinadas.

Responda APENAS em JSON válido no formato:
{
  "titles": [
    { "text": "...", "seoScore": 0-100, "keywordScore": 0-100, "clarityScore": 0-100, "conversionScore": 0-100, "keywords": ["...", "..."] }
  ],
  "recommendedTitle": "texto do título recomendado, deve ser idêntico a um dos titles[].text"
}`
}

export function buildTitleUserPrompt(input: TitleGenerationInput): string {
  const rules = PLATFORM_RULES[input.platform] || PLATFORM_RULES.universal

  const fields: string[] = [`Produto: ${input.product}`]
  if (input.category) fields.push(`Categoria: ${input.category}`)
  if (input.brand) fields.push(`Marca: ${input.brand}`)
  if (input.model) fields.push(`Modelo: ${input.model}`)
  if (input.characteristics) fields.push(`Características: ${input.characteristics}`)
  if (input.material) fields.push(`Material: ${input.material}`)
  if (input.color) fields.push(`Cor: ${input.color}`)
  if (input.targetAudience) fields.push(`Público-alvo: ${input.targetAudience}`)
  if (input.keywords) fields.push(`Palavras-chave fornecidas pelo usuário: ${input.keywords}`)

  return `Gere 5 opções de título de anúncio com base EXCLUSIVAMENTE nas informações abaixo.

${fields.join('\n')}

Plataforma de destino: ${input.platform}
Regras da plataforma: ${rules}

Lembre-se: não invente nenhuma característica que não foi listada acima.`
}

export function buildTitleMessages(input: TitleGenerationInput): AiChatMessage[] {
  return [
    { role: 'system', content: buildTitleSystemPrompt() },
    { role: 'user', content: buildTitleUserPrompt(input) },
  ]
}
