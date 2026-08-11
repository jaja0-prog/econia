import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { EmptyState } from '../../components/ui/EmptyState'
import { MockDataBadge, Badge } from '../../components/ui/Badge'
import type { TrendResult } from '../../../types'

const CLASSIFICATION_LABEL: Record<string, { label: string; variant: 'success' | 'default' | 'danger' }> = {
  EM_ALTA: { label: 'Em alta', variant: 'success' },
  ESTAVEL: { label: 'Estável', variant: 'default' },
  EM_QUEDA: { label: 'Em queda', variant: 'danger' },
}

function MiniChart({ series }: { series: { date: string; value: number }[] }) {
  if (series.length === 0) return null
  const max = Math.max(...series.map((p) => p.value), 1)
  const width = 100
  const height = 36
  const step = width / (series.length - 1 || 1)
  const points = series.map((p, i) => `${i * step},${height - (p.value / max) * height}`).join(' ')

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-12" preserveAspectRatio="none">
      <polyline points={points} fill="none" strokeWidth="2" className="stroke-brand-500" />
    </svg>
  )
}

export default function MarketTrendsPage() {
  const [keyword, setKeyword] = useState('')
  const [result, setResult] = useState<TrendResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!keyword.trim()) return
    setLoading(true)
    setError(null)
    try {
      const data = await api.get<TrendResult>(`/trends/search?keyword=${encodeURIComponent(keyword)}`)
      setResult(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao pesquisar tendência.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Tendências de Mercado</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Classificação de tendência, sazonalidade e termos relacionados para uma palavra-chave.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Ex: fone bluetooth"
          className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
        />
        <button type="submit" disabled={loading} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm px-5 flex items-center gap-2">
          {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-arrow-trend-up" />}
          Pesquisar
        </button>
      </form>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {loading && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 flex items-center justify-center">
          <i className="fas fa-circle-notch fa-spin text-brand-600 text-xl" />
        </div>
      )}

      {!loading && !result && (
        <EmptyState icon="fa-arrow-trend-up" title="Pesquise uma palavra-chave" description="Veja a tendência de busca ao longo do tempo." />
      )}

      {!loading && result && (
        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-gray-50">{result.keyword}</h2>
                <p className="text-xs text-gray-400">Região: {result.region} · Fonte: {result.provider}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={CLASSIFICATION_LABEL[result.classification]?.variant || 'default'}>
                  {CLASSIFICATION_LABEL[result.classification]?.label || result.classification}
                </Badge>
                {result.isMock && <MockDataBadge />}
              </div>
            </div>
            <MiniChart series={result.series} />
            <div className="flex items-center justify-between mt-2 text-sm">
              <span className="text-gray-500 dark:text-gray-400">Crescimento no período</span>
              <span className={`font-semibold ${result.growthPct >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {result.growthPct > 0 ? '+' : ''}{result.growthPct}%
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Sazonalidade: {result.seasonality}</p>
          </div>

          {result.relatedTerms.length > 0 && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
              <h3 className="text-xs font-semibold uppercase text-gray-400 mb-2">Termos relacionados</h3>
              <div className="flex flex-wrap gap-2">
                {result.relatedTerms.map((t, i) => (
                  <span key={i} className="text-sm px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
