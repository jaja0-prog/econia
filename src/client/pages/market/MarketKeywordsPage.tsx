import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { EmptyState } from '../../components/ui/EmptyState'
import { MockDataBadge, Badge } from '../../components/ui/Badge'
import type { KeywordResult } from '../../../types'

const TREND_VARIANT: Record<string, 'success' | 'default' | 'danger'> = { EM_ALTA: 'success', ESTAVEL: 'default', EM_QUEDA: 'danger' }
const COMPETITION_VARIANT: Record<string, 'success' | 'warning' | 'danger'> = { baixa: 'success', media: 'warning', alta: 'danger' }

export default function MarketKeywordsPage() {
  const [product, setProduct] = useState('')
  const [results, setResults] = useState<KeywordResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searched, setSearched] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!product.trim()) return
    setLoading(true)
    setError(null)
    setSearched(true)
    try {
      const data = await api.get<KeywordResult[]>(`/keywords/search?product=${encodeURIComponent(product)}`)
      setResults(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao pesquisar palavras-chave.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Pesquisa de Palavras-chave</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Variações de palavras-chave com tendência e concorrência. O volume de busca só aparece quando uma fonte real estiver configurada.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={product}
          onChange={(e) => setProduct(e.target.value)}
          placeholder="Ex: tênis de corrida"
          className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
        />
        <button type="submit" disabled={loading} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm px-5 flex items-center gap-2">
          {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-hashtag" />}
          Pesquisar
        </button>
      </form>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {loading && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-10 skeleton-shimmer rounded-md" />)}
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <EmptyState icon="fa-hashtag" title="Nenhuma palavra-chave encontrada" description="Tente outro termo." />
      )}

      {!loading && !searched && (
        <EmptyState icon="fa-hashtag" title="Pesquise um produto" description="Digite um termo para gerar variações de palavras-chave." />
      )}

      {!loading && results.length > 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-xs text-gray-400 uppercase">
                  <th className="text-left px-4 py-2 font-medium">Palavra-chave</th>
                  <th className="text-center px-3 py-2 font-medium">Volume</th>
                  <th className="text-center px-3 py-2 font-medium">Tendência</th>
                  <th className="text-center px-3 py-2 font-medium">Concorrência</th>
                  <th className="text-center px-3 py-2 font-medium">Score de oportunidade</th>
                </tr>
              </thead>
              <tbody>
                {results.map((kw, i) => (
                  <tr key={i} className="border-b border-gray-50 dark:border-gray-800/60 last:border-0 hover:bg-gray-50/60 dark:hover:bg-gray-800/30">
                    <td className="px-4 py-2.5 flex items-center gap-2">
                      {kw.keyword}
                      {kw.isMock && <MockDataBadge />}
                    </td>
                    <td className="px-3 py-2.5 text-center text-gray-400" title="Volume de pesquisa não disponível sem integração real configurada">
                      {kw.volume === null ? 'Não disponível' : kw.volume}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {kw.trend ? <Badge variant={TREND_VARIANT[kw.trend] || 'default'}>{kw.trend.replace('_', ' ')}</Badge> : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {kw.competition ? <Badge variant={COMPETITION_VARIANT[kw.competition] || 'default'}>{kw.competition}</Badge> : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-center font-semibold text-brand-600 dark:text-brand-400">
                      {kw.opportunityScore !== null ? Math.round(kw.opportunityScore) : '—'}
                    </td>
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
