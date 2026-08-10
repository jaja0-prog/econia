import React from 'react'

export function AiResponse({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-brand-100 dark:border-brand-900/50 bg-brand-50/50 dark:bg-brand-950/20 p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-full bg-brand-600 flex items-center justify-center">
          <i className="fas fa-sparkles text-white text-[10px]" />
        </div>
        <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">EcomAI</span>
      </div>
      <div className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">{children}</div>
    </div>
  )
}
