import React from 'react'

interface MetricCardProps {
  icon: string
  label: string
  value: string | number
  trend?: { value: string; positive: boolean }
  accent?: 'brand' | 'emerald' | 'amber' | 'violet'
}

const ACCENT_MAP: Record<string, string> = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400',
}

export function MetricCard({ icon, label, value, trend, accent = 'brand' }: MetricCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${ACCENT_MAP[accent]}`}>
          <i className={`fas ${icon} text-sm`} />
        </div>
        {trend && (
          <span className={`text-xs font-medium flex items-center gap-1 ${trend.positive ? 'text-emerald-600' : 'text-red-500'}`}>
            <i className={`fas ${trend.positive ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'}`} />
            {trend.value}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-gray-50 tabular-nums">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</p>
    </div>
  )
}
