import type { MarketplaceProduct, Seller } from '../../types'

// ============================================================================
// Interface de abstração de marketplace (seção 14).
// Qualquer provedor real (Mercado Livre, Shopee) deve implementar esta interface.
// ============================================================================

export interface ProductSearchFilters {
  category?: string
  priceMin?: number
  priceMax?: number
  sortBy?: 'relevance' | 'price_asc' | 'price_desc' | 'best_seller' | 'best_rating'
  limit?: number
}

export interface MarketplaceProvider {
  readonly name: string
  readonly isMock: boolean
  searchProducts(query: string, filters?: ProductSearchFilters): Promise<MarketplaceProduct[]>
  getProduct(id: string): Promise<MarketplaceProduct | null>
  getSeller(id: string): Promise<Seller | null>
}
