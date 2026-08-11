import React, { useEffect, useState } from 'react'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useToast } from '../components/ui/Toast'
import { CardSkeleton } from '../components/ui/Skeleton'

interface SettingsData {
  profile: { name: string; email: string; avatarUrl?: string | null; plan: string }
  preferences: {
    marketplaces: string[]
    goals: string[]
    aiModel: string
    aiTemperature: number
    defaultCommissionPct: number
    defaultPackagingCost: number
    defaultTaxPct: number
    theme: string
  } | null
}

const TABS = [
  { id: 'profile', label: 'Perfil', icon: 'fa-user' },
  { id: 'ai', label: 'IA', icon: 'fa-robot' },
  { id: 'marketplace', label: 'Marketplace', icon: 'fa-store' },
  { id: 'costs', label: 'Custos padrão', icon: 'fa-coins' },
  { id: 'theme', label: 'Tema', icon: 'fa-moon' },
]

export default function SettingsPage() {
  const { refreshUser } = useAuth()
  const { theme, setTheme } = useTheme()
  const toast = useToast()
  const [tab, setTab] = useState('profile')
  const [data, setData] = useState<SettingsData | null>(null)
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState('')
  const [commissionPct, setCommissionPct] = useState('12')
  const [packagingCost, setPackagingCost] = useState('0')
  const [taxPct, setTaxPct] = useState('0')
  const [marketplaces, setMarketplaces] = useState<string[]>([])
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get<SettingsData>('/settings')
      .then((d) => {
        setData(d)
        setName(d.profile.name)
        if (d.preferences) {
          setCommissionPct(String(d.preferences.defaultCommissionPct))
          setPackagingCost(String(d.preferences.defaultPackagingCost))
          setTaxPct(String(d.preferences.defaultTaxPct))
          setMarketplaces(d.preferences.marketplaces)
        }
      })
      .catch(() => toast.push('Erro ao carregar configurações.', 'error'))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const saveProfile = async () => {
    setSaving(true)
    try {
      await api.put('/settings/profile', { name })
      await refreshUser()
      toast.push('Perfil atualizado!', 'success')
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Erro ao salvar perfil.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const savePreferences = async (payload: Record<string, unknown>) => {
    setSaving(true)
    try {
      await api.put('/settings/preferences', payload)
      toast.push('Preferências atualizadas!', 'success')
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Erro ao salvar preferências.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const toggleMarketplace = (mk: string) => {
    setMarketplaces((prev) => (prev.includes(mk) ? prev.filter((m) => m !== mk) : [...prev, mk]))
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Configurações</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Gerencie seu perfil, preferências de IA, marketplace, custos e tema.</p>
      </div>

      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              tab === t.id ? 'border-brand-600 text-brand-600 dark:text-brand-400' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <i className={`fas ${t.icon}`} /> {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 max-w-2xl">
        {tab === 'profile' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">E-mail</label>
              <input value={data?.profile.email} disabled className="w-full rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 px-3 py-2 text-sm text-gray-500" />
            </div>
            <div>
              <span className="inline-block text-xs font-semibold uppercase px-2 py-1 rounded bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
                Plano {data?.profile.plan}
              </span>
            </div>
            <button onClick={saveProfile} disabled={saving} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2">
              Salvar perfil
            </button>
          </div>
        )}

        {tab === 'ai' && (
          <div className="space-y-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              O modelo de IA padrão é <strong>gpt-5-mini</strong>, com fallback automático para <strong>gpt-5</strong> em caso de indisponibilidade.
            </p>
            <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 p-3 text-xs text-gray-500 dark:text-gray-400">
              <i className="fas fa-circle-info mr-1.5" />
              Configurações avançadas de temperatura e modelo estarão disponíveis em breve.
            </div>
          </div>
        )}

        {tab === 'marketplace' && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marketplaces ativos</label>
            <div className="flex flex-wrap gap-2">
              {['mercadolivre', 'shopee', 'universal'].map((mk) => (
                <button
                  key={mk}
                  onClick={() => toggleMarketplace(mk)}
                  className={`text-sm font-medium px-4 py-2 rounded-lg border transition-colors ${
                    marketplaces.includes(mk)
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {mk === 'mercadolivre' ? 'Mercado Livre' : mk === 'shopee' ? 'Shopee' : 'Universal'}
                </button>
              ))}
            </div>
            <button onClick={() => savePreferences({ marketplaces })} disabled={saving} className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2">
              Salvar marketplaces
            </button>
          </div>
        )}

        {tab === 'costs' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comissão padrão (%)</label>
                <input type="number" value={commissionPct} onChange={(e) => setCommissionPct(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Embalagem padrão (R$)</label>
                <input type="number" value={packagingCost} onChange={(e) => setPackagingCost(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Impostos padrão (%)</label>
                <input type="number" value={taxPct} onChange={(e) => setTaxPct(e.target.value)} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
            </div>
            <button
              onClick={() => savePreferences({ defaultCommissionPct: Number(commissionPct), defaultPackagingCost: Number(packagingCost), defaultTaxPct: Number(taxPct) })}
              disabled={saving}
              className="rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2"
            >
              Salvar custos padrão
            </button>
          </div>
        )}

        {tab === 'theme' && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tema da interface</label>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-lg border text-sm font-medium transition-colors ${
                    theme === t ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <i className={`fas ${t === 'light' ? 'fa-sun' : t === 'dark' ? 'fa-moon' : 'fa-desktop'}`} />
                  {t === 'light' ? 'Claro' : t === 'dark' ? 'Escuro' : 'Sistema'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
