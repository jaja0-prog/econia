import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { ProductCard } from '../../components/ProductCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { TableSkeleton } from '../../components/ui/Skeleton'
import { MockDataBadge } from '../../components/ui/Badge'
import type { MarketplaceProduct } from '../../../types'

export default function MarketProductsPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<MarketplaceProduct[]>([])
  const [isMock, setIsMock] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searched, setSearched] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setSearched(true)
    try {
      const data = await api.get<{ results: MarketplaceProduct[]; isMock: boolean }>(`/products/search?q=${encodeURIComponent(query)}`)
      setResults(data.results)
      setIsMock(data.isMock)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao pesquisar produtos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Pesquisa de Produtos</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Explore produtos similares no marketplace por termo de busca.</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex: fone de ouvido bluetooth"
          className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
        />
        <button type="submit" disabled={loading} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm px-5 flex items-center gap-2">
          {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-magnifying-glass" />}
          Buscar
        </button>
      </form>

      {isMock && !loading && searched && results.length > 0 && (
        <div><MockDataBadge /></div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-800 aspect-square skeleton-shimmer" />)}
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <EmptyState icon="fa-box-open" title="Nenhum produto encontrado" description="Tente outro termo de busca." />
      )}

      {!loading && !searched && (
        <EmptyState icon="fa-magnifying-glass" title="Pesquise um produto" description="Digite um termo de busca acima para ver resultados do marketplace." />
      )}

      {!loading && results.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  )
}
