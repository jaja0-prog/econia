import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { ScoreCard } from '../../components/ScoreCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { MockDataBadge } from '../../components/ui/Badge'
import { formatCurrency, formatPercent } from '../../lib/format'
import type { OpportunityScoreResult } from '../../../types'

interface AnalyzeResult extends OpportunityScoreResult {
  id: string
  productName: string
  avgPrice: number
  competitorCount: number
  estimatedMarginPct: number | null
  isMock: boolean
}

export default function MarketOpportunitiesPage() {
  const [productName, setProductName] = useState('')
  const [category, setCategory] = useState('')
  const [costPrice, setCostPrice] = useState('')
  const [marketplace, setMarketplace] = useState<'mercadolivre' | 'shopee'>('mercadolivre')
  const [result, setResult] = useState<AnalyzeResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productName.trim()) {
      setError('Informe o nome do produto.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await api.post<AnalyzeResult>('/opportunities/analyze', {
        productName,
        category: category || undefined,
        marketplace,
        costPrice: costPrice ? Number(costPrice) : undefined,
      })
      setResult(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao calcular oportunidade.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Encontrar Oportunidades</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Product Opportunity Score — uma estimativa combinando demanda, tendência, concorrência, margem e diferenciação. Nunca uma garantia de venda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do produto <span className="text-red-500">*</span></label>
            <input value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoria (opcional)</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Seu custo estimado (R$, opcional)</label>
            <input type="number" step="0.01" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marketplace</label>
            <select value={marketplace} onChange={(e) => setMarketplace(e.target.value as any)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none">
              <option value="mercadolivre">Mercado Livre</option>
              <option value="shopee">Shopee</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button type="submit" disabled={loading} className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm py-2.5 transition-colors flex items-center justify-center gap-2">
            {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-bullseye" />}
            {loading ? 'Calculando...' : 'Calcular oportunidade'}
          </button>
        </form>

        <div className="space-y-4">
          {!result && !loading && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <EmptyState icon="fa-bullseye" title="Nenhuma análise ainda" description="Informe um produto para calcular o score de oportunidade." />
            </div>
          )}
          {loading && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 flex items-center justify-center">
              <i className="fas fa-circle-notch fa-spin text-brand-600 text-xl" />
            </div>
          )}
          {result && (
            <>
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-gray-50">{result.productName}</h2>
                  {result.isMock && <MockDataBadge />}
                </div>
                <div className="flex items-center gap-6">
                  <ScoreCard label="Score final" score={result.opportunityScore} size="lg" />
                  <div className="grid grid-cols-3 gap-3 flex-1">
                    <ScoreCard label="Demanda" score={result.demandScore} size="sm" />
                    <ScoreCard label="Tendência" score={result.trendScore} size="sm" />
                    <ScoreCard label="Concorrência" score={result.competitionScore} size="sm" />
                    <ScoreCard label="Margem" score={result.marginScore} size="sm" />
                    <ScoreCard label="Diferenciação" score={result.differentiationScore} size="sm" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Preço médio</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">{formatCurrency(result.avgPrice)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Concorrentes encontrados</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">{result.competitorCount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Margem estimada</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">{formatPercent(result.estimatedMarginPct)}</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400 italic px-1">{result.disclaimer}</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
