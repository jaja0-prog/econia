import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { ScoreCard } from '../../components/ScoreCard'
import { CopyButton } from '../../components/ui/CopyButton'
import { EmptyState } from '../../components/ui/EmptyState'
import { useToast } from '../../components/ui/Toast'
import type { ListingAnalysisResult, Marketplace } from '../../../types'

export default function ListingOptimizerPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [characteristics, setCharacteristics] = useState('')
  const [url, setUrl] = useState('')
  const [marketplace, setMarketplace] = useState<Marketplace>('universal')
  const [result, setResult] = useState<ListingAnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const toast = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() && !description.trim() && !characteristics.trim() && !url.trim()) {
      setError('Informe ao menos um campo (título, descrição, características ou URL).')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await api.post<ListingAnalysisResult>('/ai/analyze-listing', {
        title: title || undefined,
        description: description || undefined,
        characteristics: characteristics || undefined,
        url: url || undefined,
        marketplace,
      })
      setResult(data)
      toast.push('Análise concluída!', 'success')
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Erro inesperado ao analisar o anúncio.'
      setError(msg)
      toast.push(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Otimizador de Anúncio</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Receba um score geral e recomendações práticas de melhoria para o seu anúncio atual.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Título atual do anúncio</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição atual</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Características (opcional)</label>
            <textarea value={characteristics} onChange={(e) => setCharacteristics(e.target.value)} rows={2} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL do anúncio (opcional)</label>
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marketplace</label>
            <select value={marketplace} onChange={(e) => setMarketplace(e.target.value as Marketplace)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none">
              <option value="universal">Universal</option>
              <option value="mercadolivre">Mercado Livre</option>
              <option value="shopee">Shopee</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button type="submit" disabled={loading} className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm py-2.5 transition-colors flex items-center justify-center gap-2">
            {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-magnifying-glass-chart" />}
            {loading ? 'Analisando...' : 'Analisar anúncio'}
          </button>
        </form>

        <div className="space-y-4">
          {!result && !loading && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <EmptyState icon="fa-clipboard-check" title="Nenhuma análise ainda" description="Preencha os dados do anúncio e clique em analisar." />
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
                <div className="flex items-center gap-5">
                  <ScoreCard label="Score geral" score={result.overallScore} size="lg" />
                  <div className="grid grid-cols-3 gap-3 flex-1">
                    <ScoreCard label="Título" score={result.titleScore} size="sm" />
                    <ScoreCard label="Descrição" score={result.descriptionScore} size="sm" />
                    <ScoreCard label="SEO" score={result.seoScore} size="sm" />
                    <ScoreCard label="Keywords" score={result.keywordScore} size="sm" />
                    <ScoreCard label="Clareza" score={result.clarityScore} size="sm" />
                    <ScoreCard label="Conversão" score={result.conversionScore} size="sm" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-4">
                  <h3 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-2 flex items-center gap-1.5"><i className="fas fa-circle-check" /> Pontos fortes</h3>
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1 list-disc list-inside">
                    {result.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20 p-4">
                  <h3 className="text-xs font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-1.5"><i className="fas fa-triangle-exclamation" /> Problemas</h3>
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1 list-disc list-inside">
                    {result.issues.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div className="rounded-xl border border-brand-200 dark:border-brand-900 bg-brand-50/50 dark:bg-brand-950/20 p-4">
                  <h3 className="text-xs font-semibold text-brand-700 dark:text-brand-400 mb-2 flex items-center gap-1.5"><i className="fas fa-lightbulb" /> Oportunidades</h3>
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1 list-disc list-inside">
                    {result.opportunities.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                <h3 className="text-xs font-semibold uppercase text-gray-400 mb-2">Recomendações</h3>
                <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1.5 list-decimal list-inside">
                  {result.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>

              {result.optimizedTitle && (
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-xs font-semibold uppercase text-gray-400">Título otimizado sugerido</h3>
                    <CopyButton text={result.optimizedTitle} />
                  </div>
                  <p className="text-sm text-gray-800 dark:text-gray-100">{result.optimizedTitle}</p>
                </div>
              )}

              {result.optimizedDescription && (
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-xs font-semibold uppercase text-gray-400">Descrição otimizada sugerida</h3>
                    <CopyButton text={result.optimizedDescription} />
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{result.optimizedDescription}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
