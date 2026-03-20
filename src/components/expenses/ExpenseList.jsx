/**
 * @fileoverview ExpenseList — filterable, paginated expense list.
 * Limit: EXPENSES_PER_PAGE items per view, with "load more" pattern.
 */

import { useState, useCallback } from 'react'
import { useAppContext } from '../../context/AppContext'
import { ExpenseItem } from './ExpenseItem'
import { EmptyState } from '../ui/EmptyState'
import { Modal } from '../ui/Modal'
import { ExpenseForm } from './ExpenseForm'
import { EXPENSES_PER_PAGE } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'

/**
 * @param {{ onAddClick: () => void }} props
 */
export function ExpenseList({ onAddClick }) {
  const { filteredExpenses } = useAppContext()
  const [editingExpense, setEditingExpense] = useState(null)
  const [visibleCount, setVisibleCount]     = useState(EXPENSES_PER_PAGE)

  const handleEdit    = useCallback((e) => setEditingExpense(e), [])
  const handleEditSuccess = useCallback(() => setEditingExpense(null), [])
  const loadMore      = useCallback(() => setVisibleCount((c) => c + EXPENSES_PER_PAGE), [])

  const visible = filteredExpenses.slice(0, visibleCount)
  const total   = filteredExpenses.reduce((s, e) => s + Number(e.amount), 0)
  const hasMore = visibleCount < filteredExpenses.length

  if (filteredExpenses.length === 0) {
    return (
      <EmptyState
        icon="💸"
        title="No expenses found"
        description="Try changing the month/category filter, or add your first expense."
        actionLabel="+ Add Expense"
        onAction={onAddClick}
      />
    )
  }

  return (
    <>
      {/* List header */}
      <div className="flex items-center justify-between mb-2 px-4">
        <span className="text-xs text-slate-500">{filteredExpenses.length} entries</span>
        <span className="text-sm font-semibold text-slate-300">{formatCurrency(total)}</span>
      </div>

      {/* Items */}
      <div className="divide-y divide-slate-800/50">
        {visible.map((expense) => (
          <ExpenseItem key={expense.id} expense={expense} onEdit={handleEdit} />
        ))}
      </div>

      {/* Load more */}
      {hasMore && (
        <div className="text-center mt-4">
          <button
            onClick={loadMore}
            className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Load more ({filteredExpenses.length - visibleCount} remaining)
          </button>
        </div>
      )}

      {/* Edit modal */}
      <Modal
        isOpen={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        title="Edit Expense"
      >
        {editingExpense && (
          <ExpenseForm
            initialData={editingExpense}
            onSuccess={handleEditSuccess}
            onCancel={() => setEditingExpense(null)}
          />
        )}
      </Modal>
    </>
  )
}

export default ExpenseList
