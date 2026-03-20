/**
 * @fileoverview Dashboard — main overview page.
 *
 * v2: Added WeeklyWidget + DataLimitBanner
 */

import { useMemo } from 'react'
import { useAppContext } from '../context/AppContext'
import { formatCurrency, formatMonth, getLastNMonthKeys } from '../utils/formatters'
import { BudgetCard } from '../components/budget/BudgetCard'
import { CategoryPieChart } from '../components/charts/CategoryPieChart'
import { MonthlyBarChart } from '../components/charts/MonthlyBarChart'
import { TrendLineChart } from '../components/charts/TrendLineChart'
import { WeeklyWidget } from '../components/charts/WeeklyWidget'
import { InsightsPanel } from '../components/insights/InsightsPanel'
import { DataLimitBanner } from '../components/ui/DataLimitBanner'
import { Card } from '../components/ui/Card'

// ─── KPI Card ────────────────────────────────────────────────
function KpiCard({ label, value, sub, accent }) {
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-400 mb-2">{label}</p>
      <p className={`text-2xl font-bold tabular-nums ${accent || 'text-slate-100 dark:text-slate-100'} mb-1`}>{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </Card>
  )
}

export function Dashboard() {
  const { expenses, totalThisMonth, budget, activeMonth, setActiveMonth } = useAppContext()

  const monthKeys = useMemo(() => getLastNMonthKeys(6), [])

  const totalAllTime = useMemo(
    () => expenses.reduce((s, e) => s + Number(e.amount), 0),
    [expenses]
  )

  const countThisMonth = useMemo(
    () => expenses.filter((e) => e.date?.startsWith(activeMonth)).length,
    [expenses, activeMonth]
  )

  const budgetPct = budget?.monthlyLimit
    ? Math.round((totalThisMonth / budget.monthlyLimit) * 100)
    : null

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Data limit warning — only shows if > 1000 expenses */}
      <DataLimitBanner />

      {/* Month selector */}
      <div className="flex flex-wrap items-center gap-2">
        {monthKeys.map((key) => (
          <button
            key={key}
            onClick={() => setActiveMonth(key)}
            className={[
              'text-xs px-3 py-1.5 rounded-full font-medium transition-all',
              activeMonth === key
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 dark:bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200',
            ].join(' ')}
          >
            {formatMonth(key)}
          </button>
        ))}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Spent This Month"
          value={formatCurrency(totalThisMonth)}
          sub={`${countThisMonth} transaction${countThisMonth !== 1 ? 's' : ''}`}
          accent="text-indigo-400"
        />
        <KpiCard
          label="Budget Used"
          value={budgetPct !== null ? `${budgetPct}%` : '—'}
          sub={budget ? `Limit: ${formatCurrency(budget.monthlyLimit)}` : 'No budget set'}
          accent={budgetPct >= 100 ? 'text-rose-400' : budgetPct >= 70 ? 'text-amber-400' : 'text-emerald-400'}
        />
        <KpiCard
          label="All-Time Spend"
          value={formatCurrency(totalAllTime)}
          sub={`${expenses.length} total entries`}
        />
        <KpiCard
          label="Remaining"
          value={budget ? formatCurrency(Math.max(budget.monthlyLimit - totalThisMonth, 0)) : '—'}
          sub={budget ? 'this month' : 'Set a budget'}
          accent="text-slate-100 dark:text-slate-100"
        />
      </div>

      {/* Budget + Weekly summary row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BudgetCard />
        </div>
        <WeeklyWidget />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryPieChart />
        <MonthlyBarChart />
      </div>

      {/* Trend + Insights row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendLineChart />
        <InsightsPanel />
      </div>
    </div>
  )
}

export default Dashboard
