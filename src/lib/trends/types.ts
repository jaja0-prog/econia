import type { TrendResult } from '../../types'

// ============================================================================
// Interface de abstração de tendências (seção 13).
// Permite trocar o provedor (Google Trends, terceiros) sem alterar a aplicação.
// ============================================================================

export interface TrendsProvider {
  readonly name: string
  readonly isMock: boolean
  search(keyword: string, region?: string): Promise<TrendResult>
}
