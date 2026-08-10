import type { TrendsProvider } from './types'
import type { TrendResult } from '../../types'

// ============================================================================
// GoogleTrendsProvider — Placeholder para integração real futura.
//
// STATUS: O Google Trends não possui uma API pública e oficial estável.
// Esta classe está estruturada para receber uma implementação real (via
// provedor terceirizado com API REST oficial, ex: SerpApi, DataForSEO, etc.)
// quando GOOGLE_API_KEY (ou credencial equivalente do provedor escolhido)
// estiver configurada. Até então, lança erro explícito — nunca deve fabricar
// dados de tendência.
// ============================================================================

export interface GoogleTrendsConfig {
  apiKey?: string
}

export class GoogleTrendsProvider implements TrendsProvider {
  readonly name = 'google-trends'
  readonly isMock = false

  constructor(private config: GoogleTrendsConfig) {}

  async search(keyword: string, region = 'BR'): Promise<TrendResult> {
    if (!this.config.apiKey) {
      throw new Error(
        'Integração com Google Trends não configurada. Defina GOOGLE_API_KEY (ou a credencial do provedor de tendências escolhido).'
      )
    }
    // TODO: implementar chamada real ao provedor de tendências escolhido.
    throw new Error('Integração real com Google Trends ainda não implementada nesta fase do projeto.')
  }
}
