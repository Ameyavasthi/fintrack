/**
 * @fileoverview DataLimitBanner — soft warning when expense count is high.
 *
 * Shows a non-intrusive dismissible banner when total expenses > 1000.
 * Renders null when count is within normal range — zero performance cost.
 * Uses a simple threshold check (O(1) — just expenses.length, no iteration).
 */

import { useState } from 'react'
import { useAppContext } from '../../context/AppContext'

const LIMIT = 1000

export function DataLimitBanner() {
  const { expenses } = useAppContext()
  const [dismissed, setDismissed] = useState(false)

  if (expenses.length <= LIMIT || dismissed) return null

  return (
    <div
      role="alert"
      className={[
        'flex items-start gap-3 px-4 py-3 rounded-xl',
        'bg-amber-500/10 border border-amber-500/30',
        'text-sm text-amber-300',
      ].join(' ')}
    >
      {/* Icon */}
      <span className="text-lg flex-shrink-0 mt-0.5" aria-hidden="true">⚠️</span>

      {/* Message */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-amber-400">Large dataset detected</p>
        <p className="text-xs text-amber-500/80 mt-0.5">
          You have <strong>{expenses.length.toLocaleString('en-IN')}</strong> expenses stored.
          Performance may be affected. Consider exporting a CSV backup and clearing old data from Settings.
        </p>
      </div>

      {/* Dismiss */}
      <button
        onClick={() => setDismissed(true)}
        className="flex-shrink-0 text-amber-500/60 hover:text-amber-400 transition-colors"
        aria-label="Dismiss warning"
      >
        ✕
      </button>
    </div>
  )
}

export default DataLimitBanner
