import React from 'react'

interface ScoreCardProps {
  label: string
  score: number
  size?: 'sm' | 'md' | 'lg'
}

function scoreColor(score: number): string {
  if (score >= 75) return 'text-emerald-600 dark:text-emerald-400'
  if (score >= 50) return 'text-amber-600 dark:text-amber-400'
  return 'text-red-500 dark:text-red-400'
}

function scoreRingColor(score: number): string {
  if (score >= 75) return 'stroke-emerald-500'
  if (score >= 50) return 'stroke-amber-500'
  return 'stroke-red-500'
}

export function ScoreCard({ label, score, size = 'md' }: ScoreCardProps) {
  const dimension = size === 'lg' ? 88 : size === 'sm' ? 52 : 68
  const stroke = size === 'lg' ? 8 : 6
  const radius = (dimension - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: dimension, height: dimension }}>
        <svg width={dimension} height={dimension} className="-rotate-90">
          <circle
            cx={dimension / 2}
            cy={dimension / 2}
            r={radius}
            strokeWidth={stroke}
            className="stroke-gray-100 dark:stroke-gray-800"
            fill="none"
          />
          <circle
            cx={dimension / 2}
            cy={dimension / 2}
            r={radius}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${scoreRingColor(score)} transition-all duration-500`}
            fill="none"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold tabular-nums ${scoreColor(score)} ${size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-xs' : 'text-sm'}`}>
            {Math.round(score)}
          </span>
        </div>
      </div>
      <span className="text-[11px] text-gray-500 dark:text-gray-400 text-center leading-tight">{label}</span>
    </div>
  )
}
