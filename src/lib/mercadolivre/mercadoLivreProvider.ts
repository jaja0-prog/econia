import type { MarketplaceProvider, ProductSearchFilters } from './types'
import type { MarketplaceProduct, Seller } from '../../types'

// ============================================================================
// MercadoLivreProvider — Integração real com a API oficial do Mercado Livre.
// https://developers.mercadolivre.com.br/
//
// STATUS: Estrutura pronta, mas requer MERCADOLIVRE_CLIENT_ID e
// MERCADOLIVRE_CLIENT_SECRET configurados (ver .env.example) para funcionar.
// Enquanto não configurado, o factory em index.ts usa o MockMarketplaceProvider.
//
// Nunca fazer scraping ou contornar proteções — apenas endpoints oficiais.
// ============================================================================

export interface MercadoLivreConfig {
  clientId?: string
  clientSecret?: string
  siteId?: string // MLB = Brasil
}

export class MercadoLivreProvider implements MarketplaceProvider {
  readonly name = 'mercadolivre'
  readonly isMock = false

  constructor(private config: MercadoLivreConfig) {}

  private assertConfigured() {
    if (!this.config.clientId || !this.config.clientSecret) {
      throw new Error(
        'Integração com Mercado Livre não configurada. Defina MERCADOLIVRE_CLIENT_ID e MERCADOLIVRE_CLIENT_SECRET.'
      )
    }
  }

  async searchProducts(query: string, filters: ProductSearchFilters = {}): Promise<MarketplaceProduct[]> {
    this.assertConfigured()
    const siteId = this.config.siteId || 'MLB'
    const params = new URLSearchParams({ q: query })
    if (filters.limit) params.set('limit', String(filters.limit))

    const res = await fetch(`https://api.mercadolibre.com/sites/${siteId}/search?${params.toString()}`)
    if (!res.ok) {
      throw new Error(`Falha ao consultar API do Mercado Livre: ${res.status}`)
    }
    const json = (await res.json()) as {
      results: Array<{
        id: string
        title: string
        price: number
        original_price?: number
        currency_id: string
        seller?: { id: number; nickname?: string }
        category_id?: string
        thumbnail?: string
        permalink?: string
        sold_quantity?: number
      }>
    }

    return json.results.map((item) => ({
      id: item.id,
      externalId: item.id,
      marketplace: 'mercadolivre' as const,
      title: item.title,
      price: item.price,
      originalPrice: item.original_price,
      currency: item.currency_id,
      salesCount: item.sold_quantity,
      sellerName: item.seller?.nickname,
      sellerId: item.seller ? String(item.seller.id) : undefined,
      category: item.category_id,
      imageUrl: item.thumbnail,
      permalink: item.permalink,
      isMock: false,
    }))
  }

  async getProduct(id: string): Promise<MarketplaceProduct | null> {
    this.assertConfigured()
    const res = await fetch(`https://api.mercadolibre.com/items/${id}`)
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`Falha ao consultar produto no Mercado Livre: ${res.status}`)
    const item = (await res.json()) as any
    return {
      id: item.id,
      externalId: item.id,
      marketplace: 'mercadolivre',
      title: item.title,
      price: item.price,
      currency: item.currency_id,
      category: item.category_id,
      imageUrl: item.thumbnail,
      permalink: item.permalink,
      isMock: false,
    }
  }

  async getSeller(id: string): Promise<Seller | null> {
    this.assertConfigured()
    const res = await fetch(`https://api.mercadolibre.com/users/${id}`)
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`Falha ao consultar vendedor no Mercado Livre: ${res.status}`)
    const item = (await res.json()) as any
    return {
      id: String(item.id),
      name: item.nickname,
      reputation: item.seller_reputation?.level_id,
      salesCount: item.seller_reputation?.transactions?.completed,
      isMock: false,
    }
  }
}
