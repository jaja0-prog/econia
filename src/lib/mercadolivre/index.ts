import { mockMarketplaceProvider } from './mockProvider'
import { MercadoLivreProvider } from './mercadoLivreProvider'
import type { MarketplaceProvider } from './types'

export type { MarketplaceProvider, ProductSearchFilters } from './types'
export { MockMarketplaceProvider, mockMarketplaceProvider } from './mockProvider'
export { MercadoLivreProvider } from './mercadoLivreProvider'

export interface MarketplaceEnv {
  MERCADOLIVRE_CLIENT_ID?: string
  MERCADOLIVRE_CLIENT_SECRET?: string
}

/**
 * Factory — escolhe automaticamente o provider real quando as credenciais
 * estiverem configuradas, caindo para o mock caso contrário (seção 1 e 14).
 */
export function getMarketplaceProvider(env: MarketplaceEnv): MarketplaceProvider {
  if (env.MERCADOLIVRE_CLIENT_ID && env.MERCADOLIVRE_CLIENT_SECRET) {
    return new MercadoLivreProvider({
      clientId: env.MERCADOLIVRE_CLIENT_ID,
      clientSecret: env.MERCADOLIVRE_CLIENT_SECRET,
    })
  }
  return mockMarketplaceProvider
}
