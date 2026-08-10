import type { TrendsProvider } from './types'
import type { TrendResult, TrendClassification, TrendPoint } from '../../types'

// ============================================================================
// MockTrendsProvider — Dados de demonstração (seção 34).
// Gera série temporal e classificação determinística a partir da keyword.
// ============================================================================

function seededRandom(seed: string): () => number {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (h << 5) - h + seed.charCodeAt(i)
    h |= 0
  }
  return () => {
    h = (h * 1103515245 + 12345) & 0x7fffffff
    return (h % 10000) / 10000
  }
}

const RELATED_SUFFIXES = ['barato', 'promoção', 'kit', 'original', 'atacado', 'para presente']

export class MockTrendsProvider implements TrendsProvider {
  readonly name = 'mock'
  readonly isMock = true

  async search(keyword: string, region = 'BR'): Promise<TrendResult> {
    const rand = seededRandom(keyword.toLowerCase().trim() + region)

    const weeks = 12
    const series: TrendPoint[] = []
    let value = 30 + rand() * 40
    const trendDirection = rand() > 0.66 ? 1 : rand() > 0.33 ? 0 : -1
    const now = new Date()

    for (let i = weeks - 1; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i * 7)
      value += trendDirection * (rand() * 4) + (rand() - 0.5) * 6
      value = Math.max(5, Math.min(100, value))
      series.push({ date: date.toISOString().slice(0, 10), value: Math.round(value) })
    }

    const first = series[0].value
    const last = series[series.length - 1].value
    const growthPct = first > 0 ? Math.round(((last - first) / first) * 1000) / 10 : 0

    let classification: TrendClassification = 'ESTAVEL'
    if (growthPct > 15) classification = 'EM_ALTA'
    else if (growthPct < -15) classification = 'EM_QUEDA'

    const seasonalityOptions = [
      'Sem sazonalidade clara identificada',
      'Maior busca no fim de ano (Black Friday / Natal)',
      'Maior busca no início do ano (Volta às aulas)',
      'Picos de busca em datas comemorativas específicas',
    ]

    const relatedTerms = RELATED_SUFFIXES.slice(0, 3 + Math.floor(rand() * 3)).map(
      (suffix) => `${keyword} ${suffix}`
    )

    return {
      keyword,
      region,
      classification,
      growthPct,
      seasonality: seasonalityOptions[Math.floor(rand() * seasonalityOptions.length)],
      relatedTerms,
      series,
      provider: 'mock',
      isMock: true,
    }
  }
}

export const mockTrendsProvider = new MockTrendsProvider()
