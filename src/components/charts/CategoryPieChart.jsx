/**
 * @fileoverview CategoryPieChart — Recharts PieChart for category breakdown.
 * Wrapped in ErrorBoundary so a chart crash doesn't kill the dashboard.
 */

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useAppContext } from '../../context/AppContext'
import { formatCurrency } from '../../utils/formatters'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { ErrorBoundary } from '../ErrorBoundary'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { name, value } = payload[0]
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm">
      <p className="font-medium text-slate-200">{name}</p>
      <p className="text-indigo-400">{formatCurrency(value)}</p>
    </div>
  )
}

export function CategoryPieChart() {
  const { categoryTotals } = useAppContext()

  return (
    <Card>
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-4">
        Spending by Category
      </h3>
      <ErrorBoundary fallbackMessage="Chart failed to render. Your data is safe.">
        {categoryTotals.length === 0 ? (
          <EmptyState
            icon="🥧"
            title="No data yet"
            description="Add expenses to see category breakdown"
          />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={categoryTotals}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {categoryTotals.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value) => (
                  <span className="text-xs text-slate-400">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ErrorBoundary>
    </Card>
  )
}

export default CategoryPieChart
