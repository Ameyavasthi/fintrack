/**
 * @fileoverview MonthlyBarChart — Recharts BarChart for last 6 months spending.
 */

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useAppContext } from '../../context/AppContext'
import { formatCurrencyCompact, formatCurrency } from '../../utils/formatters'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { ErrorBoundary } from '../ErrorBoundary'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
      <p className="font-medium text-slate-300 mb-1">{label}</p>
      <p className="text-indigo-400">{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

export function MonthlyBarChart() {
  const { monthlyTotals } = useAppContext()
  const hasData = monthlyTotals.some((m) => m.total > 0)

  return (
    <Card>
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">
        Monthly Spending (Last 6 Months)
      </h3>
      <ErrorBoundary fallbackMessage="Chart failed to render.">
        {!hasData ? (
          <EmptyState
            icon="📊"
            title="No spending data"
            description="Your monthly trends will appear here"
          />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyTotals} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
                tickFormatter={formatCurrencyCompact}
                width={55}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#334155' }} />
              <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ErrorBoundary>
    </Card>
  )
}

export default MonthlyBarChart
