import { mockTrendsProvider } from './mockProvider'
import { GoogleTrendsProvider } from './googleTrendsProvider'
import type { TrendsProvider } from './types'

export type { TrendsProvider } from './types'
export { MockTrendsProvider, mockTrendsProvider } from './mockProvider'
export { GoogleTrendsProvider } from './googleTrendsProvider'

export interface TrendsEnv {
  GOOGLE_API_KEY?: string
}

/**
 * Factory — escolhe automaticamente o provedor real quando configurado,
 * caindo para o mock caso contrário (seção 1 e 13).
 */
export function getTrendsProvider(env: TrendsEnv): TrendsProvider {
  if (env.GOOGLE_API_KEY) {
    return new GoogleTrendsProvider({ apiKey: env.GOOGLE_API_KEY })
  }
  return mockTrendsProvider
}
