import React from 'react'
import { Link } from 'react-router-dom'

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="w-full max-w-sm">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center">
            <i className="fas fa-bolt text-white text-sm" />
          </div>
          <span className="font-bold text-xl text-gray-900 dark:text-gray-50">EcomAI</span>
        </Link>
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-7 shadow-sm">
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-50 text-center">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-1 mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
