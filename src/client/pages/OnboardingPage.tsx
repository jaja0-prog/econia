import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

const MARKETPLACES = [
  { id: 'mercadolivre', label: 'Mercado Livre', icon: 'fa-store' },
  { id: 'shopee', label: 'Shopee', icon: 'fa-bag-shopping' },
  { id: 'universal', label: 'Ambos / Outro', icon: 'fa-globe' },
]

const GOALS = [
  { id: 'create_listings', label: 'Criar anúncios' },
  { id: 'find_products', label: 'Encontrar produtos' },
  { id: 'analyze_competitors', label: 'Analisar concorrentes' },
  { id: 'increase_margin', label: 'Aumentar margem' },
  { id: 'research_trends', label: 'Pesquisar tendências' },
]

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()
  const [marketplaces, setMarketplaces] = useState<string[]>([])
  const [goals, setGoals] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const toggle = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  }

  const handleSubmit = async () => {
    if (marketplaces.length === 0 || goals.length === 0) {
      setError('Selecione ao menos uma opção em cada pergunta.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      await api.post('/onboarding', { marketplaces, goals })
      await refreshUser()
      navigate('/app')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível salvar suas preferências.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-brand-600 flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-bolt text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Vamos configurar seu EcomAI.</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-7 shadow-sm space-y-7">
          {error && (
            <div className="text-sm text-red-700 bg-red-50 dark:bg-red-950/40 dark:text-red-300 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3">Qual marketplace você utiliza?</h2>
            <div className="grid grid-cols-1 gap-2">
              {MARKETPLACES.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
                    marketplaces.includes(m.id)
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40'
                      : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={marketplaces.includes(m.id)}
                    onChange={() => toggle(marketplaces, setMarketplaces, m.id)}
                    className="w-4 h-4 accent-brand-600"
                  />
                  <i className={`fas ${m.icon} text-gray-500 dark:text-gray-400 w-4`} />
                  <span className="text-sm font-medium">{m.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3">Qual seu objetivo?</h2>
            <div className="grid grid-cols-1 gap-2">
              {GOALS.map((g) => (
                <label
                  key={g.id}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
                    goals.includes(g.id)
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40'
                      : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={goals.includes(g.id)}
                    onChange={() => toggle(goals, setGoals, g.id)}
                    className="w-4 h-4 accent-brand-600"
                  />
                  <span className="text-sm font-medium">{g.label}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-lg transition-colors"
          >
            {loading ? <i className="fas fa-circle-notch fa-spin" /> : 'Continuar'}
          </button>
        </div>
      </div>
    </div>
  )
}
