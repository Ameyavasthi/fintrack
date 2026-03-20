/**
 * @fileoverview TrendLineChart — spending trend over the last 6 months.
 */

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { useAppContext } from '../../context/AppContext'
import { formatCurrencyCompact, formatCurrency } from '../../utils/formatters'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { ErrorBoundary } from '../ErrorBoundary'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-emerald-400">{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

export function TrendLineChart() {
  const { monthlyTotals, budget } = useAppContext()
  const hasData = monthlyTotals.some((m) => m.total > 0)

  return (
    <Card>
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">
        Spending Trend
      </h3>
      <ErrorBoundary fallbackMessage="Chart failed to render.">
        {!hasData ? (
          <EmptyState
            icon="📈"
            title="No trend data yet"
            description="Keep adding expenses to see your trend"
          />
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyTotals}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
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
              <Tooltip content={<CustomTooltip />} />
              {/* Budget reference line if budget exists */}
              {budget?.monthlyLimit && (
                <ReferenceLine
                  y={budget.monthlyLimit}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{ value: 'Budget', fill: '#f59e0b', fontSize: 10, position: 'insideTopRight' }}
                />
              )}
              <Line
                type="monotone"
                dataKey="total"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#10b981' }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </ErrorBoundary>
    </Card>
  )
}

export default TrendLineChart
