import React, { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { CopyButton } from '../../components/ui/CopyButton'
import { EmptyState } from '../../components/ui/EmptyState'
import { useToast } from '../../components/ui/Toast'
import type { DescriptionGenerationResult, Marketplace } from '../../../types'

interface FormState {
  product: string
  characteristics: string
  material: string
  dimensions: string
  color: string
  model: string
  packageContents: string
  compatibility: string
  differentiators: string
  platform: Marketplace
}

const INITIAL: FormState = {
  product: '',
  characteristics: '',
  material: '',
  dimensions: '',
  color: '',
  model: '',
  packageContents: '',
  compatibility: '',
  differentiators: '',
  platform: 'universal',
}

export default function DescriptionGeneratorPage() {
  const [form, setForm] = useState<FormState>(INITIAL)
  const [result, setResult] = useState<DescriptionGenerationResult | null>(null)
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
      const cleaned = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ''))
      const data = await api.post<DescriptionGenerationResult>('/ai/description', cleaned)
      setResult(data)
      toast.push('Descrição gerada com sucesso!', 'success')
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Erro inesperado ao gerar descrição.'
      setError(msg)
      toast.push(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  const fullText = result
    ? [
        result.mainDescription,
        '',
        'BENEFÍCIOS:',
        ...result.benefits.map((b) => `- ${b}`),
        '',
        'CARACTERÍSTICAS:',
        ...result.features.map((f) => `- ${f}`),
        '',
        'ESPECIFICAÇÕES:',
        ...result.specifications.map((s) => `- ${s}`),
        '',
        'CONTEÚDO DA EMBALAGEM:',
        ...result.packageContents.map((p) => `- ${p}`),
        '',
        'INFORMAÇÕES IMPORTANTES:',
        ...result.importantInfo.map((i) => `- ${i}`),
      ].join('\n')
    : ''

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Gerador de Descrições</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Descrição estruturada em seções, sem emojis, sem inventar especificações que você não informou.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Produto <span className="text-red-500">*</span>
            </label>
            <input value={form.product} onChange={(e) => update('product', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
          </div>

          {([
            ['characteristics', 'Características'],
            ['material', 'Material'],
            ['dimensions', 'Dimensões'],
            ['color', 'Cor'],
            ['model', 'Modelo'],
            ['packageContents', 'Conteúdo da embalagem'],
            ['compatibility', 'Compatibilidade'],
            ['differentiators', 'Diferenciais'],
          ] as [keyof FormState, string][]).map(([key, label]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
              <input
                value={form[key] as string}
                onChange={(e) => update(key, e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Plataforma</label>
            <select value={form.platform} onChange={(e) => update('platform', e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none">
              <option value="universal">Universal</option>
              <option value="mercadolivre">Mercado Livre</option>
              <option value="shopee">Shopee</option>
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button type="submit" disabled={loading} className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium text-sm py-2.5 transition-colors flex items-center justify-center gap-2">
            {loading ? <i className="fas fa-circle-notch fa-spin" /> : <i className="fas fa-wand-magic-sparkles" />}
            {loading ? 'Gerando com IA...' : 'Gerar descrição'}
          </button>
        </form>

        <div className="space-y-3">
          {!result && !loading && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <EmptyState icon="fa-align-left" title="Nenhuma descrição gerada ainda" description="Preencha o formulário e clique em gerar." />
            </div>
          )}
          {loading && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 flex items-center justify-center">
              <i className="fas fa-circle-notch fa-spin text-brand-600 text-xl" />
            </div>
          )}
          {result && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-4">
              <div className="flex justify-end">
                <CopyButton text={fullText} label="Copiar tudo" />
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1.5">Descrição principal</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{result.mainDescription}</p>
              </div>

              {result.benefits.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1.5">Benefícios</h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-0.5">
                    {result.benefits.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                </div>
              )}

              {result.features.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1.5">Características</h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-0.5">
                    {result.features.map((f, i) => <li key={i}>{f}</li>)}
                  </ul>
                </div>
              )}

              {result.specifications.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1.5">Especificações</h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-0.5">
                    {result.specifications.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}

              {result.packageContents.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1.5">Conteúdo da embalagem</h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-0.5">
                    {result.packageContents.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              )}

              {result.importantInfo.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1.5">Informações importantes</h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-0.5">
                    {result.importantInfo.map((i2, i) => <li key={i}>{i2}</li>)}
                  </ul>
                </div>
              )}

              {result.faq.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1.5">Perguntas frequentes</h3>
                  <div className="space-y-2">
                    {result.faq.map((f, i) => (
                      <div key={i} className="text-sm">
                        <p className="font-medium text-gray-800 dark:text-gray-200">{f.question}</p>
                        <p className="text-gray-600 dark:text-gray-400">{f.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
