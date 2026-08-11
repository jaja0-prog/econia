import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { ScoreCard } from '../../components/ScoreCard'
import { CopyButton } from '../../components/ui/CopyButton'
import { ErrorState } from '../../components/ui/ErrorState'
import { EmptyState } from '../../components/ui/EmptyState'
import { useToast } from '../../components/ui/Toast'
import type { GeneratedTitleOption, Marketplace } from '../../../types'

interface FormState {
  product: string
  category: string
  brand: string
  model: string
  characteristics: string
  material: string
  color: string
  targetAudience: string
  platform: Marketplace
  keywords: string
}

const INITIAL: FormState = {
  product: '',
  category: '',
  brand: '',
  model: '',
  characteristics: '',
  material: '',
  color: '',
  targetAudience: '',
  platform: 'universal',
  keywords: '',
}

export default function TitleGeneratorPage() {
  const [form, setForm] = useState<FormState>(INITIAL)
  const [titles, setTitles] = useState<GeneratedTitleOption[]>([])
  const [recommended, setRecommended] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const toast = useToast()

  const update = (key: keyof FormState, value: string) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.product.trim()) {
      setError('Informe o nome do produto.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const cleaned = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== '' ))
      const result = await api.post<{ titles: GeneratedTitleOption[]; recommendedTitle: string }>('/ai/title', cleaned)
      setTitles(result.titles)
      setRecommended(result.recommendedTitle)
      toast.push('5 opções de título geradas com sucesso!', 'success')
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Erro inesperado ao gerar títulos.'
      setError(msg)
      toast.push(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Gerador de Títulos</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          A IA cria 5 opções de título otimizadas com base nas informações reais do seu produto — nunca inventa características.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulário */}
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Produto <span className="text-red-500">*</span>
            </label>
            <input
              value={form.product}
              onChange={(e) => update('product', e.target.value)}
              placeholder="Ex: Fone de ouvido bluetooth com cancelamento de ruído"
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoria</label>
              <input value={form.category} onChange={(e) => update('category', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marca</label>
              <input value={form.brand} onChange={(e) => update('brand', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Modelo</label>
              <input value={form.model} onChange={(e) => update('model', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cor</label>
              <input value={form.color} onChange={(e) => update('color', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Material</label>
              <input value={form.material} onChange={(e) => update('material', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Público-alvo</label>
              <input value={form.targetAudience} onChange={(e) => update('targetAudience', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Características</label>
            <textarea value={form.characteristics} onChange={(e) => update('characteristics', e.target.value)} rows={2} placeholder="Especificações reais do produto, separadas por vírgula" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none resize-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Palavras-chave desejadas</label>
            <input value={form.keywords} onChange={(e) => update('keywords', e.target.value)} placeholder="Separadas por vírgula" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Plataforma</label>
            <select value={form.platform} onChange={(e) => update('platform', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none">
              <option value="universal">Universal (até 60 caracteres)</option>
              <option value="mercadolivre">Mercado Livre (até 60 caracteres)</option>
              <option value="shopee">Shopee (até 100 caracteres)</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm py-2.5 transition-colors flex items-center justify-center gap-2"
          >
            {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-wand-magic-sparkles" />}
            {loading ? 'Gerando com IA...' : 'Gerar 5 títulos'}
          </button>
        </form>

        {/* Resultados */}
        <div className="space-y-3">
          {titles.length === 0 && !loading && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <EmptyState icon="fa-heading" title="Nenhum título gerado ainda" description="Preencha o formulário e clique em gerar." />
            </div>
          )}
          {loading && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 flex items-center justify-center">
              <i className="fas fa-circle-notch fa-spin text-brand-600 text-xl" />
            </div>
          )}
          {titles.map((t, i) => (
            <div
              key={i}
              className={`rounded-xl border p-4 bg-white dark:bg-gray-900 ${
                t.text === recommended ? 'border-brand-400 dark:border-brand-600 ring-1 ring-brand-200 dark:ring-brand-900' : 'border-gray-200 dark:border-gray-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100 leading-relaxed flex-1">{t.text}</p>
                {t.text === recommended && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 whitespace-nowrap">
                    <i className="fas fa-star mr-1" />Recomendado
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-1">{t.characterCount} caracteres</p>
              <div className="flex items-center gap-3 mt-3">
                <ScoreCard label="SEO" score={t.seoScore} size="sm" />
                <ScoreCard label="Keywords" score={t.keywordScore} size="sm" />
                <ScoreCard label="Clareza" score={t.clarityScore} size="sm" />
                <ScoreCard label="Conversão" score={t.conversionScore} size="sm" />
              </div>
              <div className="mt-3">
                <CopyButton text={t.text} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
