/**
 * @fileoverview WeeklyWidget — "This Week vs Last Week" mini analytics card.
 *
 * Placed in Dashboard to give a quick at-a-glance weekly trend view.
 * Uses getWeeklyStats() pure util — memoized to avoid recomputation.
 */

import { useMemo } from 'react'
import { useAppContext } from '../../context/AppContext'
import { formatCurrency } from '../../utils/formatters'
import { getWeeklyStats } from '../../utils/weeklyStats'
import { Card } from '../ui/Card'

export function WeeklyWidget() {
  const { expenses } = useAppContext()

  const stats = useMemo(() => getWeeklyStats(expenses), [expenses])

  if (!stats.hasData) {
    return (
      <Card>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">📅 This Week</p>
        <p className="text-sm text-slate-500">No spending data for the last 14 days</p>
      </Card>
    )
  }

  const Arrow = stats.direction === 'up'   ? '↑' :
                stats.direction === 'down' ? '↓' : '→'

  const arrowColor = stats.direction === 'up'   ? 'text-rose-400' :
                     stats.direction === 'down' ? 'text-emerald-400' : 'text-slate-400'

  const changeLabel = stats.direction === 'up'
    ? `+${stats.changePct}% vs last week`
    : stats.direction === 'down'
    ? `-${stats.changePct}% vs last week`
    : 'Same as last week'

  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-400 mb-3">
        📅 This Week vs Last Week
      </p>

      <div className="flex items-end justify-between gap-2">
        {/* This week */}
        <div>
          <p className="text-2xl font-bold text-slate-100 dark:text-slate-100 tabular-nums">
            {formatCurrency(stats.thisWeekTotal)}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Last 7 days</p>
        </div>

        {/* Change indicator */}
        <div className="text-right">
          <p className={`text-xl font-bold ${arrowColor} tabular-nums`}>
            {Arrow} {stats.changePct}%
          </p>
          <p className="text-xs text-slate-500">{changeLabel}</p>
        </div>
      </div>

      {/* Comparison bar */}
      {stats.lastWeekTotal > 0 && (
        <div className="mt-3 space-y-1">
          {/* This week bar */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-16 flex-shrink-0">This week</span>
            <div className="flex-1 bg-slate-700/50 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    stats.lastWeekTotal > 0
                      ? (stats.thisWeekTotal / Math.max(stats.thisWeekTotal, stats.lastWeekTotal)) * 100
                      : 100
                  )}%`,
                }}
              />
            </div>
            <span className="w-16 text-right flex-shrink-0 text-slate-400">{formatCurrency(stats.thisWeekTotal)}</span>
          </div>
          {/* Last week bar */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-16 flex-shrink-0">Last week</span>
            <div className="flex-1 bg-slate-700/50 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-slate-500 rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    (stats.lastWeekTotal / Math.max(stats.thisWeekTotal, stats.lastWeekTotal)) * 100
                  )}%`,
                }}
              />
            </div>
            <span className="w-16 text-right flex-shrink-0 text-slate-400">{formatCurrency(stats.lastWeekTotal)}</span>
          </div>
        </div>
      )}
    </Card>
  )
}

export default WeeklyWidget
