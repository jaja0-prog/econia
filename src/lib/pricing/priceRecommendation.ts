import type { PriceRecommendation } from '../../types'

// ============================================================================
// Motor de recomendação de preço (seção 19).
// Usa dados de concorrência quando disponíveis; caso contrário, baseia-se
// apenas no custo do produto e em uma margem mínima saudável configurável.
// Nunca apresenta a recomendação como garantia de vendas.
// ============================================================================

export interface PriceRecommendationInput {
  costPrice: number
  commissionPct: number
  shippingCost?: number
  minMarginPct?: number // margem mínima desejada, padrão 15%
  competitorPrices?: number[] // preços reais coletados de concorrentes (se houver)
}

export function calculatePriceRecommendation(input: PriceRecommendationInput): PriceRecommendation {
  const minMargin = input.minMarginPct ?? 15
  const shipping = input.shippingCost ?? 0

  // Preço mínimo: cobre custo + frete + comissão, sem lucro
  // salePrice = (cost + shipping) / (1 - commissionPct/100)
  const minPrice = Math.round(((input.costPrice + shipping) / (1 - input.commissionPct / 100)) * 100) / 100

  // Preço para margem mínima desejada
  const priceForMinMargin =
    Math.round(((input.costPrice + shipping) / (1 - input.commissionPct / 100 - minMargin / 100)) * 100) / 100

  const hasCompetitors = !!input.competitorPrices && input.competitorPrices.length > 0

  let competitivePrice = priceForMinMargin
  let recommendedPrice = Math.round(priceForMinMargin * 1.1 * 100) / 100
  let premiumPrice = Math.round(priceForMinMargin * 1.25 * 100) / 100

  if (hasCompetitors) {
    const sorted = [...input.competitorPrices!].sort((a, b) => a - b)
    const median = sorted[Math.floor(sorted.length / 2)]
    const min = sorted[0]
    const max = sorted[sorted.length - 1]

    // Preço competitivo nunca abaixo do mínimo viável
    competitivePrice = Math.max(minPrice, Math.round(Math.min(median, min * 1.05) * 100) / 100)
    recommendedPrice = Math.max(priceForMinMargin, Math.round(median * 100) / 100)
    premiumPrice = Math.max(recommendedPrice, Math.round(max * 100) / 100)
  }

  return {
    minPrice,
    competitivePrice,
    recommendedPrice,
    premiumPrice,
    basedOnCompetitors: hasCompetitors,
    disclaimer: hasCompetitors
      ? 'Preço recomendado baseado nos dados de concorrência disponíveis. Não representa garantia de vendas.'
      : 'Preço recomendado baseado apenas em custo e margem mínima desejada — nenhum dado de concorrência foi utilizado nesta estimativa. Não representa garantia de vendas.',
  }
}
