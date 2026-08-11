import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../lib/api'
import { MetricCard } from '../components/MetricCard'
import { CardSkeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { MockDataBadge } from '../components/ui/Badge'
import { formatDate, formatCurrency } from '../lib/format'

interface DashboardSummary {
  metrics: {
    productsAnalyzed: number
    listingsCreated: number
    titlesGenerated: number
    descriptionsGenerated: number
    searchesPerformed: number
  }
  recentActivity: { id: string; action: string; created_at: string; status: string }[]
  topOpportunities: { product_name: string; opportunity_score: number; marketplace: string; is_mock: number }[]
  trendingKeywords: { keyword: string; growth_pct: number; classification: string; is_mock: number }[]
}

const ACTION_LABELS: Record<string, string> = {
  'ai.title.generate': 'Título gerado por IA',
  'ai.description.generate': 'Descrição gerada por IA',
  'ai.listing.analyze': 'Anúncio analisado por IA',
  'ai.assistant.message': 'Conversa com Assistente IA',
  'products.search': 'Pesquisa de produtos',
  'trends.search': 'Pesquisa de tendências',
  'keywords.search': 'Pesquisa de palavras-chave',
  'competitors.search': 'Análise de concorrência',
  'opportunities.analyze': 'Cálculo de oportunidade',
  'pricing.calculate': 'Cálculo de margem/lucro',
  'settings.profile.update': 'Perfil atualizado',
  'settings.preferences.update': 'Preferências atualizadas',
}

const SHORTCUTS = [
  { label: 'Criar anúncio', description: 'Gere título e descrição com IA', icon: 'fa-wand-magic-sparkles', to: '/app/create-listing', accent: 'bg-brand-600' },
  { label: 'Pesquisar produto', description: 'Explore o mercado por termo', icon: 'fa-magnifying-glass', to: '/app/market/products', accent: 'bg-emerald-600' },
  { label: 'Analisar concorrência', description: 'Ranking de concorrentes', icon: 'fa-people-arrows', to: '/app/market/competition', accent: 'bg-amber-600' },
  { label: 'Encontrar oportunidades', description: 'Score de oportunidade', icon: 'fa-bullseye', to: '/app/market/opportunities', accent: 'bg-violet-600' },
]

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    setError(null)
    api
      .get<DashboardSummary>('/dashboard/summary')
      .then(setData)
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Erro ao carregar o dashboard.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Visão geral da sua operação no marketplace.</p>
      </div>

      {/* Métricas */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : data ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <MetricCard icon="fa-boxes-stacked" label="Produtos analisados" value={data.metrics.productsAnalyzed} accent="brand" />
          <MetricCard icon="fa-file-pen" label="Anúncios criados" value={data.metrics.listingsCreated} accent="emerald" />
          <MetricCard icon="fa-heading" label="Títulos gerados" value={data.metrics.titlesGenerated} accent="violet" />
          <MetricCard icon="fa-align-left" label="Descrições geradas" value={data.metrics.descriptionsGenerated} accent="amber" />
          <MetricCard icon="fa-magnifying-glass" label="Pesquisas realizadas" value={data.metrics.searchesPerformed} accent="brand" />
        </div>
      ) : null}

      {/* Atalhos */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Atalhos rápidos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SHORTCUTS.map((s) => (
            <Link
              key={s.to}
              to={s.to}
              className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-800 transition-all group"
            >
              <div className={`w-10 h-10 rounded-lg ${s.accent} flex items-center justify-center mb-3 group-hover:scale-105 transition-transform`}>
                <i className={`fas ${s.icon} text-white text-sm`} />
              </div>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{s.label}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.description}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Atividades recentes */}
        <div className="lg:col-span-1 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Últimas atividades</h2>
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-8 skeleton-shimmer rounded-md" />)}</div>
          ) : !data?.recentActivity?.length ? (
            <EmptyState icon="fa-clock" title="Nenhuma atividade ainda" description="Suas ações aparecerão aqui." />
          ) : (
            <ul className="space-y-2.5">
              {data.recentActivity.map((act) => (
                <li key={act.id} className="flex items-start justify-between gap-2 text-sm">
                  <span className="text-gray-700 dark:text-gray-300">
                    {ACTION_LABELS[act.action] || act.action}
                    {act.status === 'error' && <span className="ml-1.5 text-red-500 text-xs">(erro)</span>}
                  </span>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{formatDate(act.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Oportunidades */}
        <div className="lg:col-span-1 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Top oportunidades</h2>
            <Link to="/app/market/opportunities" className="text-xs text-brand-600 dark:text-brand-400 hover:underline">Ver todas</Link>
          </div>
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-8 skeleton-shimmer rounded-md" />)}</div>
          ) : !data?.topOpportunities?.length ? (
            <EmptyState icon="fa-bullseye" title="Nenhuma oportunidade ainda" description="Analise produtos para ver o score aqui." />
          ) : (
            <ul className="space-y-2.5">
              {data.topOpportunities.map((op, i) => (
                <li key={i} className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-gray-700 dark:text-gray-300 truncate">{op.product_name}</span>
                    {!!op.is_mock && <MockDataBadge />}
                  </div>
                  <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 whitespace-nowrap">{Math.round(op.opportunity_score)}/100</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Tendências */}
        <div className="lg:col-span-1 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Tendências em alta</h2>
            <Link to="/app/market/trends" className="text-xs text-brand-600 dark:text-brand-400 hover:underline">Ver mais</Link>
          </div>
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-8 skeleton-shimmer rounded-md" />)}</div>
          ) : !data?.trendingKeywords?.length ? (
            <EmptyState icon="fa-arrow-trend-up" title="Nenhuma tendência ainda" description="Pesquise palavras-chave para ver tendências." />
          ) : (
            <ul className="space-y-2.5">
              {data.trendingKeywords.map((t, i) => (
                <li key={i} className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-gray-700 dark:text-gray-300 truncate">{t.keyword}</span>
                    {!!t.is_mock && <MockDataBadge />}
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                    <i className="fas fa-arrow-trend-up mr-1" />
                    {t.growth_pct > 0 ? '+' : ''}{t.growth_pct}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
