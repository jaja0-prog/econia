import React, { useEffect, useState } from 'react'
import { api, ApiError } from '../lib/api'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { CardSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { formatDate } from '../lib/format'

interface Project {
  id: string
  name: string
  description: string | null
  marketplace: 'mercadolivre' | 'shopee' | 'universal'
  status: 'active' | 'archived'
  created_at: string
  updated_at: string
}

const MARKETPLACE_LABELS: Record<Project['marketplace'], string> = {
  mercadolivre: 'Mercado Livre',
  shopee: 'Shopee',
  universal: 'Todos os marketplaces',
}

const MARKETPLACE_OPTIONS: { value: Project['marketplace']; label: string }[] = [
  { value: 'universal', label: 'Todos os marketplaces' },
  { value: 'mercadolivre', label: 'Mercado Livre' },
  { value: 'shopee', label: 'Shopee' },
]

interface FormState {
  name: string
  description: string
  marketplace: Project['marketplace']
}

const EMPTY_FORM: FormState = { name: '', description: '', marketplace: 'universal' }

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState<'active' | 'archived' | 'all'>('active')
  const toast = useToast()

  const load = () => {
    setLoading(true)
    setError(null)
    api
      .get<Project[]>('/projects')
      .then(setProjects)
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Erro ao carregar projetos.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const startEdit = (project: Project) => {
    setForm({
      name: project.name,
      description: project.description ?? '',
      marketplace: project.marketplace,
    })
    setEditingId(project.id)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.push('Informe um nome para o projeto.', 'error')
      return
    }
    setSaving(true)
    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, { name: form.name, description: form.description || undefined })
        toast.push('Projeto atualizado.', 'success')
      } else {
        await api.post('/projects', {
          name: form.name,
          description: form.description || undefined,
          marketplace: form.marketplace,
        })
        toast.push('Projeto criado.', 'success')
      }
      resetForm()
      load()
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Erro ao salvar projeto.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleArchiveToggle = async (project: Project) => {
    const nextStatus = project.status === 'active' ? 'archived' : 'active'
    try {
      await api.put(`/projects/${project.id}`, { status: nextStatus })
      setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, status: nextStatus } : p)))
      toast.push(nextStatus === 'archived' ? 'Projeto arquivado.' : 'Projeto reativado.', 'success')
    } catch {
      toast.push('Erro ao atualizar status do projeto.', 'error')
    }
  }

  const handleDelete = async (project: Project) => {
    if (!confirm(`Excluir o projeto "${project.name}"? Esta ação não pode ser desfeita.`)) return
    try {
      await api.delete(`/projects/${project.id}`)
      setProjects((prev) => prev.filter((p) => p.id !== project.id))
      toast.push('Projeto excluído.', 'success')
    } catch {
      toast.push('Erro ao excluir projeto.', 'error')
    }
  }

  const visibleProjects = projects.filter((p) => (filter === 'all' ? true : p.status === filter))

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50">Projetos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Organize seus produtos e análises por projeto (ex: uma loja ou uma linha de produtos).
          </p>
        </div>
        <button
          onClick={() => {
            resetForm()
            setShowForm(true)
          }}
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <i className="fas fa-plus" />
          Novo projeto
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
            {editingId ? 'Editar projeto' : 'Novo projeto'}
          </h2>
          <div>
            <label htmlFor="project-name" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Nome *
            </label>
            <input
              id="project-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ex: Loja de eletrônicos"
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label htmlFor="project-description" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Descrição
            </label>
            <textarea
              id="project-description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              placeholder="Detalhes opcionais sobre este projeto"
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          {!editingId && (
            <div>
              <label htmlFor="project-marketplace" className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                Marketplace principal
              </label>
              <select
                id="project-marketplace"
                value={form.marketplace}
                onChange={(e) => setForm((f) => ({ ...f, marketplace: e.target.value as Project['marketplace'] }))}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {MARKETPLACE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              {saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Criar projeto'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-medium text-gray-500 dark:text-gray-400 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="flex gap-2">
        {(['active', 'archived', 'all'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
              filter === f
                ? 'bg-brand-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {f === 'active' ? 'Ativos' : f === 'archived' ? 'Arquivados' : 'Todos'}
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={load} />}

      {!loading && !error && visibleProjects.length === 0 && (
        <EmptyState
          icon="fa-folder-open"
          title="Nenhum projeto encontrado"
          description="Crie um projeto para organizar seus produtos, análises e histórico por loja ou linha de produtos."
          action={
            <button
              onClick={() => {
                resetForm()
                setShowForm(true)
              }}
              className="text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline"
            >
              Criar meu primeiro projeto
            </button>
          }
        />
      )}

      {!loading && !error && visibleProjects.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-folder text-brand-600 dark:text-brand-400 text-sm" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{project.name}</p>
                    <p className="text-xs text-gray-400">{MARKETPLACE_LABELS[project.marketplace]}</p>
                  </div>
                </div>
                {project.status === 'archived' && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 flex-shrink-0">
                    Arquivado
                  </span>
                )}
              </div>

              {project.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{project.description}</p>
              )}

              <p className="text-xs text-gray-400">Atualizado em {formatDate(project.updated_at)}</p>

              <div className="flex items-center gap-2 mt-auto pt-2 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => startEdit(project)}
                  className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 px-2 py-1 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <i className="fas fa-pen mr-1" />
                  Editar
                </button>
                <button
                  onClick={() => handleArchiveToggle(project)}
                  className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 px-2 py-1 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <i className={`fas ${project.status === 'active' ? 'fa-box-archive' : 'fa-box-open'} mr-1`} />
                  {project.status === 'active' ? 'Arquivar' : 'Reativar'}
                </button>
                <button
                  onClick={() => handleDelete(project)}
                  className="text-xs font-medium text-gray-400 hover:text-red-500 px-2 py-1 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors ml-auto"
                >
                  <i className="fas fa-trash" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
