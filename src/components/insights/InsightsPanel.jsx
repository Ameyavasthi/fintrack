/**
 * @fileoverview InsightsPanel — renders rule-based insight cards.
 * Each insight is independent. If one fails, others still show.
 */

import { useAppContext } from '../../context/AppContext'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'

const TYPE_STYLES = {
  info:    'border-indigo-600/30 bg-indigo-600/5',
  warning: 'border-amber-500/30  bg-amber-500/5',
  success: 'border-emerald-500/30 bg-emerald-500/5',
  danger:  'border-rose-500/30   bg-rose-500/5',
}

export function InsightsPanel() {
  const { insights } = useAppContext()

  return (
    <Card>
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">
        💡 Smart Insights
      </h3>

      {insights.length === 0 ? (
        <EmptyState
          icon="💡"
          title="No insights yet"
          description="Add a few expenses and set a budget to unlock smart insights"
        />
      ) : (
        <ul className="space-y-2">
          {insights.map((insight) => (
            <li
              key={insight.id}
              className={`px-4 py-3 rounded-xl border text-sm text-slate-200 leading-relaxed ${TYPE_STYLES[insight.type] || TYPE_STYLES.info}`}
            >
              {insight.message}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default InsightsPanel
