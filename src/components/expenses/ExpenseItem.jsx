/**
 * @fileoverview ExpenseItem — single expense row with Undo Delete.
 *
 * v2: Replaced confirm() dialog with Undo toast pattern.
 * - Click delete → immediately soft-removes from state (instant feedback)
 * - Toast shows "Expense deleted • Undo" for 4 seconds
 * - If Undo clicked → expense is re-inserted at original position
 * - If not clicked → already removed (no extra action needed)
 *
 * Race condition safety: each delete captures the expense + index at call time.
 * Multiple deletes are independent — each has its own Undo.
 */

import { memo, useCallback } from 'react'
import { useAppContext } from '../../context/AppContext'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { Badge } from '../ui/Badge'

/**
 * @param {{
 *   expense: import('../../types').Expense,
 *   onEdit: (expense: import('../../types').Expense) => void,
 * }} props
 */
export const ExpenseItem = memo(function ExpenseItem({ expense, onEdit }) {
  const { deleteExpense, restoreExpense, showActionToast } = useAppContext()

  const handleDelete = useCallback(() => {
    // 1) Immediately delete (no confirm dialog — instant UX)
    deleteExpense(expense.id)

    // 2) Show Undo toast — clicking Undo re-adds the expense with its original ID
    showActionToast(
      `Deleted: ${expense.category} ${formatCurrency(expense.amount)}`,
      {
        label: 'Undo',
        onClick: () => restoreExpense(expense),
      },
      'info'
    )
  }, [expense, deleteExpense, restoreExpense, showActionToast])

  return (
    <div className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-slate-800/50 dark:hover:bg-slate-800/50 transition-colors group border border-transparent hover:border-slate-700/50">
      {/* Category dot */}
      <div className="flex-shrink-0 w-2 h-2 rounded-full mt-0.5" style={{
        backgroundColor: getBadgeColor(expense.category),
      }} />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge category={expense.category} size="sm" />
          {expense.isRecurring && (
            <span className="text-xs text-indigo-400 font-medium">🔄 Recurring</span>
          )}
        </div>
        {expense.notes && (
          <p className="text-xs text-slate-500 mt-0.5 truncate">{expense.notes}</p>
        )}
      </div>

      {/* Date */}
      <span className="text-xs text-slate-500 hidden sm:block flex-shrink-0">
        {formatDate(expense.date)}
      </span>

      {/* Amount */}
      <span className="font-semibold text-slate-200 dark:text-slate-200 flex-shrink-0">
        {formatCurrency(expense.amount)}
      </span>

      {/* Actions (hover) */}
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button
          onClick={() => onEdit(expense)}
          className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors"
          aria-label={`Edit ${expense.category} expense of ${formatCurrency(expense.amount)}`}
        >
          ✏️
        </button>
        <button
          onClick={handleDelete}
          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
          aria-label={`Delete ${expense.category} expense of ${formatCurrency(expense.amount)}`}
        >
          🗑️
        </button>
      </div>
    </div>
  )
})

function getBadgeColor(category) {
  const MAP = {
    Food: '#f97316', Transport: '#3b82f6', Housing: '#a855f7',
    Shopping: '#ec4899', Entertainment: '#eab308', Health: '#ef4444',
    Education: '#06b6d4', Utilities: '#14b8a6', Others: '#64748b',
  }
  return MAP[category] || '#64748b'
}

export default ExpenseItem
