import type { KeywordResult, TrendClassification } from '../../types'
import { getTrendsProvider, type TrendsEnv } from '../trends'

// ============================================================================
// Módulo de palavras-chave (seção 12).
// REGRA CRÍTICA: nunca fabricar volume de pesquisa. Quando não há provedor
// real de volume configurado, o campo `volume` deve ser null e a interface
// deve exibir "Volume de pesquisa não disponível".
//
// A classificação de tendência (trend) e a estimativa de concorrência podem
// vir do provedor de trends (mock ou real) — sempre respeitando o flag isMock.
// ============================================================================

export interface KeywordSearchInput {
  product: string
  category?: string
  country?: string
  marketplace?: string
}

// Gera variações plausíveis de palavras-chave a partir do produto informado.
// Isso NÃO é "volume de busca" — é apenas expansão de termos relacionados,
// uma tarefa determinística de composição textual, sem fabricar métricas.
function buildKeywordCandidates(product: string, category?: string): string[] {
  const base = product.trim().toLowerCase()
  const modifiers = ['comprar', 'barato', 'promoção', 'kit', 'original', 'atacado', 'para presente', 'preço']
  const candidates = new Set<string>()
  candidates.add(base)
  if (category) candidates.add(`${base} ${category.toLowerCase()}`)
  for (const mod of modifiers) {
    candidates.add(`${base} ${mod}`)
  }
  return Array.from(candidates).slice(0, 8)
}

function classificationToCompetition(classification: TrendClassification): 'baixa' | 'media' | 'alta' {
  if (classification === 'EM_ALTA') return 'alta'
  if (classification === 'EM_QUEDA') return 'baixa'
  return 'media'
}

export async function searchKeywords(
  env: TrendsEnv,
  input: KeywordSearchInput
): Promise<KeywordResult[]> {
  const trendsProvider = getTrendsProvider(env)
  const candidates = buildKeywordCandidates(input.product, input.category)

  const results: KeywordResult[] = []
  for (const keyword of candidates) {
    try {
      const trend = await trendsProvider.search(keyword, input.country || 'BR')
      results.push({
        keyword,
        // Volume de busca real não está disponível sem uma API paga de keyword
        // research (ex: Google Keyword Planner, Ubersuggest API). Nunca fabricamos esse número.
        volume: null,
        trend: trend.classification,
        competition: classificationToCompetition(trend.classification),
        opportunityScore: trend.classification === 'EM_ALTA' ? 70 : trend.classification === 'ESTAVEL' ? 50 : 30,
        isMock: trend.isMock,
      })
    } catch {
      results.push({
        keyword,
        volume: null,
        trend: null,
        competition: null,
        opportunityScore: null,
        isMock: true,
      })
    }
  }

  return results
}
