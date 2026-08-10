import React from 'react'
import { formatCurrency } from '../lib/format'
import { Badge } from './ui/Badge'
import type { MarketplaceProduct } from '../../types'

export function ProductCard({ product }: { product: MarketplaceProduct }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-square bg-gray-50 dark:bg-gray-800 overflow-hidden">
        {product.imageUrl && (
          <img src={product.imageUrl} alt={product.title} className="w-full h-full object-cover" loading="lazy" />
        )}
      </div>
      <div className="p-3 space-y-1.5">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 line-clamp-2 leading-snug" title={product.title}>
          {product.title}
        </p>
        <p className="text-lg font-bold text-gray-900 dark:text-gray-50">{formatCurrency(product.price)}</p>
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          {product.rating !== undefined && (
            <span className="flex items-center gap-1">
              <i className="fas fa-star text-amber-400" /> {product.rating}
            </span>
          )}
          {product.reviewsCount !== undefined && <span>({product.reviewsCount})</span>}
          {product.salesCount !== undefined && <span>· {product.salesCount} vendas</span>}
        </div>
        {product.sellerName && <p className="text-xs text-gray-400 truncate">{product.sellerName}</p>}
      </div>
    </div>
  )
}
