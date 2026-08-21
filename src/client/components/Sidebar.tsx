import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'

interface NavItem {
  label: string
  path?: string
  icon: string
  children?: { label: string; path: string }[]
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/app', icon: 'fa-gauge-high' },
  { label: 'Projetos', path: '/app/projects', icon: 'fa-folder' },
  {
    label: 'Criar anúncio',
    icon: 'fa-wand-magic-sparkles',
    children: [
      { label: 'Gerar título', path: '/app/tools/title-generator' },
      { label: 'Gerar descrição', path: '/app/tools/description-generator' },
      { label: 'Otimizar anúncio', path: '/app/tools/listing-optimizer' },
      { label: 'Wizard completo', path: '/app/create-listing' },
    ],
  },
  {
    label: 'Pesquisa de mercado',
    icon: 'fa-magnifying-glass-chart',
    children: [
      { label: 'Produtos', path: '/app/market/products' },
      { label: 'Concorrência', path: '/app/market/competition' },
      { label: 'Tendências', path: '/app/market/trends' },
    ],
  },
  {
    label: 'Inteligência de produtos',
    icon: 'fa-brain',
    children: [
      { label: 'Encontrar oportunidades', path: '/app/market/opportunities' },
      { label: 'Análise de margem', path: '/app/tools/profit-calculator' },
    ],
  },
  { label: 'Palavras-chave', path: '/app/market/keywords', icon: 'fa-hashtag' },
  { label: 'Assistente IA', path: '/app/assistant', icon: 'fa-robot' },
  { label: 'Histórico', path: '/app/history', icon: 'fa-clock-rotate-left' },
  { label: 'Configurações', path: '/app/settings', icon: 'fa-gear' },
]

function NavGroup({ item, closeMobile }: { item: NavItem; closeMobile: () => void }) {
  const [open, setOpen] = useState(true)

  if (!item.children) {
    return (
      <NavLink
        to={item.path!}
        end={item.path === '/app'}
        onClick={closeMobile}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            isActive
              ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`
        }
      >
        <i className={`fas ${item.icon} w-4 text-center`} />
        {item.label}
      </NavLink>
    )
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <span className="flex items-center gap-3">
          <i className={`fas ${item.icon} w-4 text-center`} />
          {item.label}
        </span>
        <i className={`fas fa-chevron-down text-[10px] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="ml-6 mt-0.5 space-y-0.5 border-l border-gray-200 dark:border-gray-800 pl-3">
          {item.children.map((child) => (
            <NavLink
              key={child.path}
              to={child.path}
              onClick={closeMobile}
              className={({ isActive }) =>
                `block px-3 py-1.5 rounded-md text-sm transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-medium'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`
              }
            >
              {child.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

export function Sidebar({ mobileOpen, onCloseMobile }: { mobileOpen: boolean; onCloseMobile: () => void }) {
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onCloseMobile} />
      )}
      <aside
        id="app-sidebar"
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col z-40 transition-transform lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center gap-2 px-5 border-b border-gray-200 dark:border-gray-800">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <i className="fas fa-bolt text-white text-sm" />
          </div>
          <span className="font-bold text-lg text-gray-900 dark:text-gray-50">EcomAI</span>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavGroup key={item.label} item={item} closeMobile={onCloseMobile} />
          ))}
        </nav>
        <div className="p-3 border-t border-gray-200 dark:border-gray-800">
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/60 px-3 py-2.5 text-xs text-gray-500 dark:text-gray-400">
            <i className="fas fa-flask mr-1.5 text-violet-500" />
            Algumas fontes de dados usam <span className="font-medium">demonstração</span> até a integração oficial ser configurada.
          </div>
        </div>
      </aside>
    </>
  )
}
