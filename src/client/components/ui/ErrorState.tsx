import React from 'react'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

// Nunca exibir stack trace ao usuário (seção 26) — mensagem amigável padrão.
export function ErrorState({ message = 'Não foi possível carregar os dados neste momento.', onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6">
      <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/40 flex items-center justify-center mb-3">
        <i className="fas fa-triangle-exclamation text-red-500 text-lg" />
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300 max-w-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 text-sm font-medium text-brand-600 dark:text-brand-400 hover:underline"
        >
          Tentar novamente
        </button>
      )}
    </div>
  )
}
