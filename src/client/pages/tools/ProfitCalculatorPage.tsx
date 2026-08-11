import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { EmptyState } from '../../components/ui/EmptyState'
import { useToast } from '../../components/ui/Toast'
import { formatCurrency, formatPercent } from '../../lib/format'
import type { ProfitCalculationResult } from '../../../types'

interface FormState {
  productName: string
  costPrice: string
  salePrice: string
  commissionPct: string
  shippingCost: string
  packagingCost: string
  taxPct: string
  otherCosts: string
}

const INITIAL: FormState = {
  productName: '',
  costPrice: '',
  salePrice: '',
  commissionPct: '12',
  shippingCost: '0',
  packagingCost: '0',
  taxPct: '0',
  otherCosts: '0',
}

function ScenarioCard({ label, salePrice, profit, marginPct, accent }: { label: string; salePrice: number; profit: number; marginPct: number; accent: string }) {
  return (
    <div className={`rounded-xl border p-4 ${accent}`}>
      <p className="text-xs font-semibold uppercase opacity-70 mb-1">{label}</p>
      <p className="text-lg font-bold">{formatCurrency(salePrice)}</p>
      <p className="text-sm mt-1">Lucro: <span className="font-semibold">{formatCurrency(profit)}</span></p>
      <p className="text-sm">Margem: <span className="font-semibold">{formatPercent(marginPct)}</span></p>
    </div>
  )
}

export default function ProfitCalculatorPage() {
  const [form, setForm] = useState<FormState>(INITIAL)
  const [result, setResult] = useState<ProfitCalculationResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const toast = useToast()

  const update = (key: keyof FormState, value: string) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const costPrice = Number(form.costPrice)
    const salePrice = Number(form.salePrice)
    if (!costPrice || !salePrice) {
      setError('Informe o custo e o preço de venda.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await api.post<ProfitCalculationResult>('/pricing/calculate', {
        productName: form.productName || undefined,
        costPrice,
        salePrice,
        commissionPct: Number(form.commissionPct) || 0,
        shippingCost: Number(form.shippingCost) || 0,
        packagingCost: Number(form.packagingCost) || 0,
        taxPct: Number(form.taxPct) || 0,
        otherCosts: Number(form.otherCosts) || 0,
      })
      setResult(data)
      toast.push('Cálculo realizado!', 'success')
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Erro inesperado ao calcular.'
      setError(msg)
      toast.push(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Calculadora de Lucro</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Margem, ROI, ponto de equilíbrio e 3 cenários de venda — todos calculados matematicamente a partir dos seus custos reais.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do produto (opcional)</label>
            <input value={form.productName} onChange={(e) => update('productName', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Custo (R$) <span className="text-red-500">*</span></label>
              <input type="number" step="0.01" value={form.costPrice} onChange={(e) => update('costPrice', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Preço de venda (R$) <span className="text-red-500">*</span></label>
              <input type="number" step="0.01" value={form.salePrice} onChange={(e) => update('salePrice', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comissão (%)</label>
              <input type="number" step="0.1" value={form.commissionPct} onChange={(e) => update('commissionPct', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Frete (R$)</label>
              <input type="number" step="0.01" value={form.shippingCost} onChange={(e) => update('shippingCost', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Embalagem (R$)</label>
              <input type="number" step="0.01" value={form.packagingCost} onChange={(e) => update('packagingCost', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Impostos (%)</label>
              <input type="number" step="0.1" value={form.taxPct} onChange={(e) => update('taxPct', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Outros custos (R$)</label>
              <input type="number" step="0.01" value={form.otherCosts} onChange={(e) => update('otherCosts', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button type="submit" disabled={loading} className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm py-2.5 transition-colors flex items-center justify-center gap-2">
            {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-calculator" />}
            {loading ? 'Calculando...' : 'Calcular'}
          </button>
        </form>

        <div className="space-y-4">
          {!result && !loading && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <EmptyState icon="fa-calculator" title="Nenhum cálculo ainda" description="Preencha os custos e o preço de venda." />
            </div>
          )}
          {result && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <p className="text-xs text-gray-400">Receita</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-50">{formatCurrency(result.revenue)}</p>
                </div>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <p className="text-xs text-gray-400">Custos totais</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-50">{formatCurrency(result.totalCosts)}</p>
                </div>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <p className="text-xs text-gray-400">Lucro</p>
                  <p className={`text-lg font-bold ${result.profit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatCurrency(result.profit)}</p>
                </div>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <p className="text-xs text-gray-400">Margem</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-50">{formatPercent(result.marginPct)}</p>
                </div>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <p className="text-xs text-gray-400">ROI</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-50">{formatPercent(result.roiPct)}</p>
                </div>
                <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                  <p className="text-xs text-gray-400">Ponto de equilíbrio</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-50">{result.breakEvenUnits} un.</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Cenários de venda</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <ScenarioCard label="Conservador" {...result.scenarios.conservador} accent="border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300" />
                  <ScenarioCard label="Realista" {...result.scenarios.realista} accent="border-brand-200 dark:border-brand-900 bg-brand-50/50 dark:bg-brand-950/20 text-brand-800 dark:text-brand-300" />
                  <ScenarioCard label="Otimista" {...result.scenarios.otimista} accent="border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
