import React, { useEffect, useState } from 'react'
import { api, ApiError } from '../lib/api'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { TableSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { formatDate } from '../lib/format'

interface HistoryItem {
  id: string
  type: string
  summary: string
  marketplace: string
  created_at: string
}

const TYPE_LABELS: Record<string, string> = {
  title: 'Título',
  description: 'Descrição',
  analysis: 'Análise de anúncio',
  search: 'Pesquisa de produto',
  trend: 'Tendência',
  competition: 'Concorrência',
  profit: 'Cálculo de margem',
}

const TYPE_ICONS: Record<string, string> = {
  title: 'fa-heading',
  description: 'fa-align-left',
  analysis: 'fa-clipboard-check',
  search: 'fa-magnifying-glass',
  trend: 'fa-arrow-trend-up',
  competition: 'fa-people-arrows',
  profit: 'fa-calculator',
}

const FILTERS = [
  { value: '', label: 'Todos' },
  { value: 'title', label: 'Títulos' },
  { value: 'description', label: 'Descrições' },
  { value: 'analysis', label: 'Análises' },
  { value: 'search', label: 'Pesquisas' },
  { value: 'trend', label: 'Tendências' },
  { value: 'competition', label: 'Concorrência' },
  { value: 'profit', label: 'Margem' },
]

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const toast = useToast()

  const load = () => {
    setLoading(true)
    setError(null)
    api
      .get<HistoryItem[]>(`/history${filter ? `?type=${filter}` : ''}`)
      .then(setItems)
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Erro ao carregar histórico.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter])

  const handleDelete = async (item: HistoryItem) => {
    if (!confirm('Remover este item do histórico?')) return
    try {
      await api.delete(`/history/${item.type}/${item.id}`)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
      toast.push('Item removido.', 'success')
    } catch {
      toast.push('Erro ao remover item.', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Histórico</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Todas as suas ações e gerações anteriores, em um só lugar.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
              filter === f.value
                ? 'bg-brand-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <TableSkeleton rows={6} />
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && items.length === 0 && (
        <EmptyState icon="fa-clock-rotate-left" title="Nenhum item no histórico" description="Suas ações aparecerão aqui conforme você usa as ferramentas." />
      )}

      {!loading && !error && items.length > 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
          {items.map((item) => (
            <div key={`${item.type}-${item.id}`} className="flex items-center gap-3 px-4 py-3">
              <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                <i className={`fas ${TYPE_ICONS[item.type] || 'fa-file'} text-gray-500 dark:text-gray-400 text-xs`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 dark:text-gray-100 truncate">{item.summary || '(sem resumo)'}</p>
                <p className="text-xs text-gray-400">
                  {TYPE_LABELS[item.type] || item.type} · {item.marketplace} · {formatDate(item.created_at)}
                </p>
              </div>
              <button
                onClick={() => handleDelete(item)}
                className="text-gray-400 hover:text-red-500 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                aria-label="Remover"
              >
                <i className="fas fa-trash text-xs" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
