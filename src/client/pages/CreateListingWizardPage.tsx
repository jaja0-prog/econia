import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { ScoreCard } from '../components/ScoreCard'
import { CopyButton } from '../components/ui/CopyButton'
import { useToast } from '../components/ui/Toast'
import type { GeneratedTitleOption, DescriptionGenerationResult, ListingAnalysisResult, Marketplace } from '../../types'

const STEPS = [
  { id: 1, label: 'Produto', icon: 'fa-box' },
  { id: 2, label: 'Título', icon: 'fa-heading' },
  { id: 3, label: 'Descrição', icon: 'fa-align-left' },
  { id: 4, label: 'Otimização', icon: 'fa-magnifying-glass-chart' },
  { id: 5, label: 'Margem', icon: 'fa-calculator' },
  { id: 6, label: 'Revisão final', icon: 'fa-circle-check' },
]

interface ProductInfo {
  product: string
  category: string
  brand: string
  characteristics: string
  material: string
  color: string
  platform: Marketplace
}

export default function CreateListingWizardPage() {
  const [step, setStep] = useState(1)
  const [productInfo, setProductInfo] = useState<ProductInfo>({
    product: '', category: '', brand: '', characteristics: '', material: '', color: '', platform: 'universal',
  })

  const [titles, setTitles] = useState<GeneratedTitleOption[]>([])
  const [selectedTitle, setSelectedTitle] = useState('')
  const [description, setDescription] = useState<DescriptionGenerationResult | null>(null)
  const [analysis, setAnalysis] = useState<ListingAnalysisResult | null>(null)

  const [costPrice, setCostPrice] = useState('')
  const [salePrice, setSalePrice] = useState('')
  const [profitResult, setProfitResult] = useState<any>(null)

  const [loading, setLoading] = useState(false)
  const toast = useToast()
  const navigate = useNavigate()

  const goNext = () => setStep((s) => Math.min(s + 1, STEPS.length))
  const goBack = () => setStep((s) => Math.max(s - 1, 1))

  const handleGenerateTitles = async () => {
    if (!productInfo.product.trim()) {
      toast.push('Informe o nome do produto.', 'error')
      return
    }
    setLoading(true)
    try {
      const cleaned = Object.fromEntries(Object.entries(productInfo).filter(([, v]) => v !== ''))
      const result = await api.post<{ titles: GeneratedTitleOption[]; recommendedTitle: string }>('/ai/title', cleaned)
      setTitles(result.titles)
      setSelectedTitle(result.recommendedTitle)
      goNext()
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Erro ao gerar títulos.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateDescription = async () => {
    setLoading(true)
    try {
      const data = await api.post<DescriptionGenerationResult>('/ai/description', {
        product: productInfo.product,
        characteristics: productInfo.characteristics || undefined,
        material: productInfo.material || undefined,
        color: productInfo.color || undefined,
        platform: productInfo.platform,
      })
      setDescription(data)
      goNext()
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Erro ao gerar descrição.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyze = async () => {
    setLoading(true)
    try {
      const data = await api.post<ListingAnalysisResult>('/ai/analyze-listing', {
        title: selectedTitle,
        description: description?.mainDescription,
        marketplace: productInfo.platform,
      })
      setAnalysis(data)
      goNext()
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Erro ao analisar anúncio.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleCalculateProfit = async () => {
    if (!costPrice || !salePrice) {
      toast.push('Informe custo e preço de venda.', 'error')
      return
    }
    setLoading(true)
    try {
      const data = await api.post('/pricing/calculate', {
        productName: productInfo.product,
        costPrice: Number(costPrice),
        salePrice: Number(salePrice),
        commissionPct: 12,
        shippingCost: 0,
        packagingCost: 0,
        taxPct: 0,
        otherCosts: 0,
      })
      setProfitResult(data)
      goNext()
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Erro ao calcular margem.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Criar Anúncio — Assistente Completo</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Percorra as etapas para gerar um anúncio otimizado do início ao fim.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.id}>
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold border-2 ${
                  step === s.id
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : step > s.id
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-gray-300 dark:border-gray-700 text-gray-400'
                }`}
              >
                {step > s.id ? <i className="fas fa-check" /> : <i className={`fas ${s.icon}`} />}
              </div>
              <span className="text-[11px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`h-0.5 w-8 flex-shrink-0 mx-1 ${step > s.id ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-gray-700'}`} />}
          </React.Fragment>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
        {/* Etapa 1: Produto */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Informações do produto</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Produto <span className="text-red-500">*</span></label>
              <input value={productInfo.product} onChange={(e) => setProductInfo((p) => ({ ...p, product: e.target.value }))} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoria</label>
                <input value={productInfo.category} onChange={(e) => setProductInfo((p) => ({ ...p, category: e.target.value }))} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marca</label>
                <input value={productInfo.brand} onChange={(e) => setProductInfo((p) => ({ ...p, brand: e.target.value }))} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Material</label>
                <input value={productInfo.material} onChange={(e) => setProductInfo((p) => ({ ...p, material: e.target.value }))} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cor</label>
                <input value={productInfo.color} onChange={(e) => setProductInfo((p) => ({ ...p, color: e.target.value }))} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Características</label>
              <textarea value={productInfo.characteristics} onChange={(e) => setProductInfo((p) => ({ ...p, characteristics: e.target.value }))} rows={2} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Plataforma</label>
              <select value={productInfo.platform} onChange={(e) => setProductInfo((p) => ({ ...p, platform: e.target.value as Marketplace }))} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none">
                <option value="universal">Universal</option>
                <option value="mercadolivre">Mercado Livre</option>
                <option value="shopee">Shopee</option>
              </select>
            </div>
          </div>
        )}

        {/* Etapa 2: Título */}
        {step === 2 && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Escolha o título</h2>
            {titles.map((t, i) => (
              <button
                key={i}
                onClick={() => setSelectedTitle(t.text)}
                className={`w-full text-left rounded-lg border p-3 transition-colors ${
                  selectedTitle === t.text ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/30' : 'border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40'
                }`}
              >
                <p className="text-sm text-gray-800 dark:text-gray-100">{t.text}</p>
                <p className="text-xs text-gray-400 mt-1">SEO {t.seoScore} · Conversão {t.conversionScore}</p>
              </button>
            ))}
          </div>
        )}

        {/* Etapa 3: Descrição */}
        {step === 3 && description && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Descrição gerada</h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{description.mainDescription}</p>
            {description.benefits.length > 0 && (
              <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300">
                {description.benefits.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            )}
          </div>
        )}

        {/* Etapa 4: Otimização */}
        {step === 4 && analysis && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Análise de otimização</h2>
            <div className="flex items-center gap-4">
              <ScoreCard label="Score geral" score={analysis.overallScore} size="lg" />
              <div className="grid grid-cols-2 gap-2 flex-1">
                <ScoreCard label="SEO" score={analysis.seoScore} size="sm" />
                <ScoreCard label="Clareza" score={analysis.clarityScore} size="sm" />
              </div>
            </div>
            <ul className="list-decimal list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
              {analysis.recommendations.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        )}

        {/* Etapa 5: Margem */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">Calcule sua margem</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Custo (R$)</label>
                <input type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Preço de venda (R$)</label>
                <input type="number" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
            </div>
          </div>
        )}

        {/* Etapa 6: Revisão */}
        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-gray-800 dark:text-gray-100">
              <i className="fas fa-circle-check text-emerald-500 mr-2" />Anúncio pronto!
            </h2>
            <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 p-4 space-y-3">
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Título</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-gray-800 dark:text-gray-100">{selectedTitle}</p>
                  <CopyButton text={selectedTitle} />
                </div>
              </div>
              {description && (
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">Descrição</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">{description.mainDescription}</p>
                </div>
              )}
              {profitResult && (
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">Margem estimada</p>
                  <p className="text-sm text-gray-800 dark:text-gray-100">{profitResult.marginPct}% de margem, lucro de R$ {profitResult.profit?.toFixed(2)}</p>
                </div>
              )}
            </div>
            <button onClick={() => navigate('/app/history')} className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2">
              Ver no histórico
            </button>
          </div>
        )}

        {/* Navegação */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
          <button onClick={goBack} disabled={step === 1} className="text-sm font-medium text-gray-500 dark:text-gray-400 disabled:opacity-40 hover:text-gray-700 dark:hover:text-gray-200">
            <i className="fas fa-arrow-left mr-1.5" /> Voltar
          </button>

          {step === 1 && (
            <button onClick={handleGenerateTitles} disabled={loading} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 flex items-center gap-2">
              {loading && <i className="fas fa-circle-notch fa-spin" />} Gerar títulos <i className="fas fa-arrow-right" />
            </button>
          )}
          {step === 2 && (
            <button onClick={handleGenerateDescription} disabled={loading || !selectedTitle} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 flex items-center gap-2">
              {loading && <i className="fas fa-circle-notch fa-spin" />} Gerar descrição <i className="fas fa-arrow-right" />
            </button>
          )}
          {step === 3 && (
            <button onClick={handleAnalyze} disabled={loading} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 flex items-center gap-2">
              {loading && <i className="fas fa-circle-notch fa-spin" />} Analisar <i className="fas fa-arrow-right" />
            </button>
          )}
          {step === 4 && (
            <button onClick={goNext} className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 flex items-center gap-2">
              Continuar <i className="fas fa-arrow-right" />
            </button>
          )}
          {step === 5 && (
            <button onClick={handleCalculateProfit} disabled={loading} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 flex items-center gap-2">
              {loading && <i className="fas fa-circle-notch fa-spin" />} Calcular e finalizar <i className="fas fa-arrow-right" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
