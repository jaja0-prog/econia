import type { AiChatMessage } from '../client'

export interface PricingContextInput {
  productName: string
  costPrice: number
  currentPrice?: number
  competitorPrices?: number[]
  marginPct?: number
}

export function buildPricingSystemPrompt(): string {
  return `Você é um analista de pricing para e-commerce. Sua função é interpretar dados matemáticos (Camada 2) já calculados e explicar de forma clara e objetiva ao vendedor, SEM inventar dados de mercado que não foram fornecidos.

REGRAS OBRIGATÓRIAS:
1. Use apenas os números fornecidos (custo, preço atual, preços de concorrentes se houver, margens calculadas).
2. Se não houver dados de concorrência disponíveis, deixe isso explícito na resposta.
3. Nunca garanta resultado de vendas. Sempre apresente como estimativa baseada nos dados disponíveis.
4. Seja direto e prático, em português do Brasil.

Responda em texto corrido curto (máximo 4 frases), sem formatação markdown.`
}

export function buildPricingUserPrompt(input: PricingContextInput): string {
  const lines = [
    `Produto: ${input.productName}`,
    `Custo do produto: R$ ${input.costPrice.toFixed(2)}`,
  ]
  if (input.currentPrice !== undefined) lines.push(`Preço atual: R$ ${input.currentPrice.toFixed(2)}`)
  if (input.marginPct !== undefined) lines.push(`Margem calculada: ${input.marginPct.toFixed(1)}%`)
  if (input.competitorPrices && input.competitorPrices.length > 0) {
    lines.push(`Preços de concorrentes encontrados: ${input.competitorPrices.map((p) => `R$ ${p.toFixed(2)}`).join(', ')}`)
  } else {
    lines.push('Nenhum dado de concorrência disponível nesta análise.')
  }
  lines.push('Explique de forma breve se o preço atual está saudável e o que o vendedor deve observar.')
  return lines.join('\n')
}

export function buildPricingMessages(input: PricingContextInput): AiChatMessage[] {
  return [
    { role: 'system', content: buildPricingSystemPrompt() },
    { role: 'user', content: buildPricingUserPrompt(input) },
  ]
}
