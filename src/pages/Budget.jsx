/**
 * @fileoverview Budget page — set monthly budget and view progress.
 */

import { useState, useCallback } from 'react'
import { useAppContext } from '../context/AppContext'
import { BudgetCard } from '../components/budget/BudgetCard'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { formatCurrency } from '../utils/formatters'

export function Budget() {
  const { budget, setBudget, clearBudget, totalThisMonth, showToast } = useAppContext()
  const [inputValue, setInputValue] = useState(budget?.monthlyLimit?.toString() || '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSave = useCallback(async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = setBudget({ monthlyLimit: inputValue })
    setLoading(false)

    if (!result.valid) {
      setError(result.errors.monthlyLimit || 'Invalid budget')
      return
    }
    showToast('Budget saved!', 'success')
  }, [inputValue, setBudget, showToast])

  const handleClear = useCallback(() => {
    if (window.confirm('Remove the current budget?')) {
      clearBudget()
      setInputValue('')
      showToast('Budget cleared', 'info')
    }
  }, [clearBudget, showToast])

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Current progress */}
      <BudgetCard />

      {/* Set budget form */}
      <Card>
        <h2 className="text-base font-semibold text-slate-200 mb-4">
          {budget ? 'Update Monthly Budget' : 'Set Monthly Budget'}
        </h2>

        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div>
            <label htmlFor="budget-limit" className="block text-sm font-medium text-slate-300 mb-1">
              Monthly Limit (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
              <input
                id="budget-limit"
                type="number"
                min="1"
                step="100"
                placeholder="e.g. 15000"
                value={inputValue}
                onChange={(e) => { setInputValue(e.target.value); setError('') }}
                className={[
                  'w-full rounded-lg pl-8 pr-3 py-2 text-sm',
                  'bg-slate-900 border text-slate-100 placeholder-slate-600',
                  'focus:outline-none focus:ring-2 focus:ring-indigo-500',
                  error ? 'border-rose-500' : 'border-slate-700',
                ].join(' ')}
              />
            </div>
            {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
          </div>

          {/* Budget hints */}
          <div className="flex gap-2 flex-wrap">
            {[5000, 10000, 15000, 20000, 30000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => { setInputValue(v.toString()); setError('') }}
                className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200 transition-colors"
              >
                ₹{v.toLocaleString('en-IN')}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="primary" loading={loading} className="flex-1">
              Save Budget
            </Button>
            {budget && (
              <Button type="button" variant="danger" onClick={handleClear}>
                Remove
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Tips */}
      <Card>
        <h3 className="text-sm font-semibold text-slate-400 mb-3">💡 Budget Tips</h3>
        <ul className="space-y-2 text-sm text-slate-400">
          <li>• 50/30/20 Rule: 50% needs, 30% wants, 20% savings</li>
          <li>• For ₹50K income, a ₹30K–35K monthly spend budget is healthy</li>
          <li>• Review your budget each month based on actual spending patterns</li>
        </ul>
      </Card>
    </div>
  )
}

export default Budget
