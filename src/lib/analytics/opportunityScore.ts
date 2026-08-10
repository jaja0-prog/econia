import type { OpportunityScoreInput, OpportunityScoreResult } from '../../types'

// ============================================================================
// Product Opportunity Score (seção 17).
//
// Fórmula (documentada e transparente — nunca apresentada como verdade
// absoluta, sempre como estimativa baseada nos dados disponíveis):
//
//   opportunityScore = (demandScore * 0.30)
//                     + (trendScore * 0.20)
//                     + (competitionScore * 0.20)
//                     + (marginScore * 0.20)
//                     + (differentiationScore * 0.10)
//
// Pesos:
//  - Demanda (30%): quão procurado é o produto
//  - Tendência (20%): crescimento de interesse ao longo do tempo
//  - Concorrência (20%): quanto MENOS concorrência, maior a pontuação
//  - Margem (20%): potencial de lucro
//  - Diferenciação (10%): potencial de diferenciação frente à concorrência
// ============================================================================

const WEIGHTS = {
  demand: 0.3,
  trend: 0.2,
  competition: 0.2,
  margin: 0.2,
  differentiation: 0.1,
}

export function calculateOpportunityScore(input: OpportunityScoreInput): OpportunityScoreResult {
  const clamp = (v: number) => Math.max(0, Math.min(100, v))

  const demandScore = clamp(input.demandScore)
  const trendScore = clamp(input.trendScore)
  const competitionScore = clamp(input.competitionScore)
  const marginScore = clamp(input.marginScore)
  const differentiationScore = clamp(input.differentiationScore)

  const raw =
    demandScore * WEIGHTS.demand +
    trendScore * WEIGHTS.trend +
    competitionScore * WEIGHTS.competition +
    marginScore * WEIGHTS.margin +
    differentiationScore * WEIGHTS.differentiation

  return {
    demandScore,
    trendScore,
    competitionScore,
    marginScore,
    differentiationScore,
    opportunityScore: Math.round(raw),
    disclaimer:
      'Estimativa de oportunidade baseada nos dados disponíveis. Não é uma garantia de sucesso de vendas.',
  }
}
