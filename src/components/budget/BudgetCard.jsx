/**
 * @fileoverview BudgetCard — monthly budget progress with alert states.
 * Shows: spent / limit, progress bar, and 70%/100% alerts.
 */

import { useAppContext } from '../../context/AppContext'
import { formatCurrency, formatPercent } from '../../utils/formatters'
import { BUDGET_THRESHOLDS } from '../../utils/constants'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { useNavigate } from 'react-router-dom'

export function BudgetCard() {
  const { budget, totalThisMonth } = useAppContext()
  const navigate = useNavigate()

  if (!budget) {
    return (
      <Card>
        <EmptyState
          icon="🎯"
          title="No budget set"
          description="Set a monthly budget to track your spending"
          actionLabel="Set Budget"
          onAction={() => navigate('/budget')}
        />
      </Card>
    )
  }

  const ratio     = budget.monthlyLimit > 0 ? totalThisMonth / budget.monthlyLimit : 0
  const pct       = Math.min(ratio, 1) // Cap bar at 100% visually
  const remaining = Math.max(budget.monthlyLimit - totalThisMonth, 0)

  // Determine alert level
  const alertLevel =
    ratio >= BUDGET_THRESHOLDS.DANGER  ? 'danger'  :
    ratio >= BUDGET_THRESHOLDS.WARNING ? 'warning' : 'safe'

  const barColors = {
    safe:    'bg-emerald-500',
    warning: 'bg-amber-500',
    danger:  'bg-rose-500',
  }
  const alertBanners = {
    warning: { bg: 'bg-amber-500/10 border-amber-500/30', text: 'text-amber-400', msg: `⚠️ You've used ${formatPercent(ratio)} of your budget` },
    danger:  { bg: 'bg-rose-500/10 border-rose-500/30',   text: 'text-rose-400',  msg: `🚨 You've exceeded your monthly budget!` },
  }
  const banner = alertBanners[alertLevel]

  return (
    <Card>
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">Monthly Budget</h3>

      {/* Alert Banner */}
      {banner && (
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs mb-4 ${banner.bg} ${banner.text}`}>
          {banner.msg}
        </div>
      )}

      {/* Amounts */}
      <div className="flex justify-between items-end mb-3">
        <div>
          <p className="text-2xl font-bold text-slate-100">{formatCurrency(totalThisMonth)}</p>
          <p className="text-xs text-slate-500">spent of {formatCurrency(budget.monthlyLimit)}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold text-slate-300">{formatCurrency(remaining)}</p>
          <p className="text-xs text-slate-500">remaining</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColors[alertLevel]}`}
          style={{ width: `${pct * 100}%` }}
          role="progressbar"
          aria-valuenow={Math.round(pct * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Budget usage"
        />
      </div>
      <p className="text-right text-xs text-slate-500 mt-1">{formatPercent(ratio)} used</p>
    </Card>
  )
}

export default BudgetCard
