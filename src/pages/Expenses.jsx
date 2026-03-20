/**
 * @fileoverview Expenses page — full expense manager with advanced filters.
 *
 * v2: Added text search (notes/category) + date range filter
 */

import { useState, useCallback } from 'react'
import { useAppContext } from '../context/AppContext'
import { ExpenseList } from '../components/expenses/ExpenseList'
import { ExpenseForm } from '../components/expenses/ExpenseForm'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { CATEGORIES } from '../utils/constants'
import { getLastNMonthKeys, formatMonth, getTodayISO } from '../utils/formatters'

const ALL_MONTHS = getLastNMonthKeys(12)

/** Shared select/input field classes */
const fieldCls = 'w-full rounded-lg px-3 py-2 text-sm bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-900 dark:border-slate-700'

export function Expenses() {
  const {
    activeMonth, setActiveMonth,
    activeCategory, setActiveCategory,
    searchQuery, setSearchQuery,
    dateFrom, setDateFrom,
    dateTo, setDateTo,
    resetFilters,
    filteredExpenses,
  } = useAppContext()

  const [showAddModal, setShowAddModal] = useState(false)
  const handleAddSuccess = useCallback(() => setShowAddModal(false), [])

  // Detect if any non-default filter is active
  const isFiltered = searchQuery || dateFrom || dateTo || activeCategory !== 'All'

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-slate-300 dark:text-slate-300 text-sm">
            {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''} found
          </h2>
          {isFiltered && (
            <button
              onClick={resetFilters}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline"
            >
              Clear filters
            </button>
          )}
        </div>
        <Button onClick={() => setShowAddModal(true)} variant="primary" size="md">
          + Add Expense
        </Button>
      </div>

      {/* Filter Card */}
      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Month filter (hidden when date range is active) */}
          {!dateFrom && !dateTo && (
            <div>
              <label htmlFor="month-filter" className="block text-xs font-medium text-slate-400 mb-1">
                Month
              </label>
              <select
                id="month-filter"
                value={activeMonth}
                onChange={(e) => setActiveMonth(e.target.value)}
                className={fieldCls}
              >
                {ALL_MONTHS.map((key) => (
                  <option key={key} value={key}>{formatMonth(key)}</option>
                ))}
              </select>
            </div>
          )}

          {/* Category filter */}
          <div>
            <label htmlFor="cat-filter" className="block text-xs font-medium text-slate-400 mb-1">
              Category
            </label>
            <select
              id="cat-filter"
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className={fieldCls}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => <option key={cat}>{cat}</option>)}
            </select>
          </div>

          {/* Search by notes */}
          <div>
            <label htmlFor="search-filter" className="block text-xs font-medium text-slate-400 mb-1">
              Search notes / category
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">🔍</span>
              <input
                id="search-filter"
                type="text"
                placeholder="e.g. Netflix, lunch..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`${fieldCls} pl-8`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Date range row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div>
            <label htmlFor="date-from" className="block text-xs font-medium text-slate-400 mb-1">
              Date From {dateFrom && <span className="text-amber-400">(overrides Month filter)</span>}
            </label>
            <input
              id="date-from"
              type="date"
              value={dateFrom}
              max={dateTo || getTodayISO()}
              onChange={(e) => setDateFrom(e.target.value)}
              className={fieldCls}
            />
          </div>
          <div>
            <label htmlFor="date-to" className="block text-xs font-medium text-slate-400 mb-1">
              Date To
            </label>
            <input
              id="date-to"
              type="date"
              value={dateTo}
              min={dateFrom}
              max={getTodayISO()}
              onChange={(e) => setDateTo(e.target.value)}
              className={fieldCls}
            />
          </div>
        </div>
      </Card>

      {/* Expense List */}
      <Card padding={false}>
        <ExpenseList onAddClick={() => setShowAddModal(true)} />
      </Card>

      {/* Add modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Expense">
        <ExpenseForm
          onSuccess={handleAddSuccess}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>
    </div>
  )
}

export default Expenses
