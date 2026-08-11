import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { EmptyState } from '../../components/ui/EmptyState'
import { MockDataBadge } from '../../components/ui/Badge'
import { formatCurrency } from '../../lib/format'
import type { MarketplaceProduct } from '../../../types'

interface CompetitorRow extends MarketplaceProduct {
  seoScore: number
  offerScore: number
  contentScore: number
  priceScore: number
  potentialScore: number
}

function ScorePill({ value }: { value: number }) {
  const color = value >= 75 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400' : value >= 50 ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400' : 'text-red-500 bg-red-50 dark:bg-red-950/40 dark:text-red-400'
  return <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold tabular-nums ${color}`}>{Math.round(value)}</span>
}

export default function MarketCompetitionPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<CompetitorRow[]>([])
  const [avgPrice, setAvgPrice] = useState(0)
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
      const data = await api.get<{ results: CompetitorRow[]; avgPrice: number; isMock: boolean }>(`/competitors/search?query=${encodeURIComponent(query)}`)
      setResults(data.results.sort((a, b) => b.potentialScore - a.potentialScore))
      setAvgPrice(data.avgPrice)
      setIsMock(data.isMock)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao analisar concorrência.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Análise de Concorrência</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Ranking de concorrentes por SEO, Oferta, Conteúdo, Preço e Potencial.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex: carregador portátil 20000mah"
          className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
        />
        <button type="submit" disabled={loading} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm px-5 flex items-center gap-2">
          {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-people-arrows" />}
          Analisar
        </button>
      </form>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {loading && <TableLoading />}

      {!loading && searched && results.length === 0 && (
        <EmptyState icon="fa-people-arrows" title="Nenhum concorrente encontrado" description="Tente outro termo de busca." />
      )}

      {!loading && !searched && (
        <EmptyState icon="fa-magnifying-glass-chart" title="Pesquise para analisar concorrentes" description="Digite uma palavra-chave, URL ou ID de produto." />
      )}

      {!loading && results.length > 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
            <span>Preço médio: <strong>{formatCurrency(avgPrice)}</strong></span>
            {isMock && <MockDataBadge />}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-xs text-gray-400 uppercase">
                  <th className="text-left px-4 py-2 font-medium">Produto</th>
                  <th className="text-right px-3 py-2 font-medium">Preço</th>
                  <th className="text-center px-2 py-2 font-medium">SEO</th>
                  <th className="text-center px-2 py-2 font-medium">Oferta</th>
                  <th className="text-center px-2 py-2 font-medium">Conteúdo</th>
                  <th className="text-center px-2 py-2 font-medium">Preço</th>
                  <th className="text-center px-3 py-2 font-medium">Potencial</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} className="border-b border-gray-50 dark:border-gray-800/60 last:border-0 hover:bg-gray-50/60 dark:hover:bg-gray-800/30">
                    <td className="px-4 py-2.5 max-w-xs truncate" title={r.title}>{r.title}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">{formatCurrency(r.price)}</td>
                    <td className="px-2 py-2.5 text-center"><ScorePill value={r.seoScore} /></td>
                    <td className="px-2 py-2.5 text-center"><ScorePill value={r.offerScore} /></td>
                    <td className="px-2 py-2.5 text-center"><ScorePill value={r.contentScore} /></td>
                    <td className="px-2 py-2.5 text-center"><ScorePill value={r.priceScore} /></td>
                    <td className="px-3 py-2.5 text-center"><ScorePill value={r.potentialScore} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function TableLoading() {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2">
      {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-10 skeleton-shimmer rounded-md" />)}
    </div>
  )
}
