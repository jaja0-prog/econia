import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 text-center px-4">
      <p className="text-6xl font-extrabold text-brand-600 mb-2">404</p>
      <h1 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">Página não encontrada</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">A página que você procura não existe ou foi movida.</p>
      <Link to="/" className="text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-lg">
        Voltar ao início
      </Link>
    </div>
  )
}
