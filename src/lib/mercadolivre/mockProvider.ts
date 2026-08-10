import type { MarketplaceProvider, ProductSearchFilters } from './types'
import type { MarketplaceProduct, Seller } from '../../types'

// ============================================================================
// MockMarketplaceProvider — Dados de demonstração (seção 34).
// Todos os itens retornados possuem isMock: true e devem ser exibidos na UI
// com o rótulo "Dados de demonstração". Nunca deve ser confundido com dados reais.
// Gera resultados determinísticos a partir da query, para permitir testes
// consistentes, mas com variação suficiente para parecer plausível.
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

const SELLER_NAMES = [
  'Loja Prime Store',
  'Casa & Cia Distribuidora',
  'MegaSupply Comercial',
  'Ponto Certo Vendas',
  'Fast Shop Brasil',
  'Grupo Vitrine Online',
]

const MOCK_IMAGE_BASE = 'https://placehold.co/300x300/e8f0fe/1a56db?text='

export class MockMarketplaceProvider implements MarketplaceProvider {
  readonly name = 'mock'
  readonly isMock = true

  async searchProducts(query: string, filters: ProductSearchFilters = {}): Promise<MarketplaceProduct[]> {
    const rand = seededRandom(query.toLowerCase().trim())
    const limit = filters.limit ?? 12
    const results: MarketplaceProduct[] = []

    const basePrice = filters.priceMin && filters.priceMax
      ? (filters.priceMin + filters.priceMax) / 2
      : 50 + Math.floor(rand() * 400)

    for (let i = 0; i < limit; i++) {
      const variance = rand() * 0.6 + 0.7 // 0.7x a 1.3x
      let price = Math.round(basePrice * variance * 100) / 100
      if (filters.priceMin && price < filters.priceMin) price = filters.priceMin
      if (filters.priceMax && price > filters.priceMax) price = filters.priceMax

      const rating = Math.round((3.5 + rand() * 1.5) * 10) / 10
      const reviewsCount = Math.floor(rand() * 3000)
      const salesCount = Math.floor(rand() * 5000)
      const sellerName = SELLER_NAMES[Math.floor(rand() * SELLER_NAMES.length)]

      results.push({
        id: `mock_${query.replace(/\s+/g, '_').toLowerCase()}_${i}`,
        externalId: `MOCK${1000 + i}`,
        marketplace: 'mercadolivre',
        title: `${capitalizeWords(query)} - Modelo ${i + 1}${i % 3 === 0 ? ' Premium' : ''}`,
        price,
        originalPrice: rand() > 0.6 ? Math.round(price * 1.15 * 100) / 100 : undefined,
        currency: 'BRL',
        rating,
        reviewsCount,
        salesCount,
        sellerName,
        sellerId: `seller_${Math.floor(rand() * 1000)}`,
        category: filters.category || 'Geral',
        imageUrl: `${MOCK_IMAGE_BASE}${encodeURIComponent(query.slice(0, 12))}`,
        permalink: `https://exemplo-demo.com.br/produto/mock-${i}`,
        isMock: true,
      })
    }

    // Aplica ordenação conforme filtro solicitado
    switch (filters.sortBy) {
      case 'price_asc':
        results.sort((a, b) => a.price - b.price)
        break
      case 'price_desc':
        results.sort((a, b) => b.price - a.price)
        break
      case 'best_seller':
        results.sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0))
        break
      case 'best_rating':
        results.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
        break
    }

    return results
  }

  async getProduct(id: string): Promise<MarketplaceProduct | null> {
    const rand = seededRandom(id)
    return {
      id,
      externalId: id,
      marketplace: 'mercadolivre',
      title: `Produto de demonstração ${id}`,
      price: Math.round((50 + rand() * 400) * 100) / 100,
      currency: 'BRL',
      rating: Math.round((3.5 + rand() * 1.5) * 10) / 10,
      reviewsCount: Math.floor(rand() * 3000),
      salesCount: Math.floor(rand() * 5000),
      sellerName: SELLER_NAMES[Math.floor(rand() * SELLER_NAMES.length)],
      sellerId: `seller_${Math.floor(rand() * 1000)}`,
      category: 'Geral',
      imageUrl: `${MOCK_IMAGE_BASE}Produto`,
      permalink: `https://exemplo-demo.com.br/produto/${id}`,
      isMock: true,
    }
  }

  async getSeller(id: string): Promise<Seller | null> {
    const rand = seededRandom(id)
    return {
      id,
      name: SELLER_NAMES[Math.floor(rand() * SELLER_NAMES.length)],
      reputation: rand() > 0.3 ? 'MercadoLíder (demonstração)' : 'Vendedor regular (demonstração)',
      salesCount: Math.floor(rand() * 10000),
      isMock: true,
    }
  }
}

function capitalizeWords(text: string): string {
  return text
    .split(' ')
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')
}

export const mockMarketplaceProvider = new MockMarketplaceProvider()
