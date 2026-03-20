/**
 * @fileoverview useExpenses — full CRUD with memoized derived data.
 *
 * Performance:
 * - filteredExpenses: useMemo, only recomputes when expenses/filters change
 * - categoryTotals: useMemo for PieChart data
 * - monthlyTotals: useMemo for BarChart data
 * - Event handlers: useCallback to prevent child re-renders
 *
 * v2: Added support for search (notes text) + date range filters
 *
 * @typedef {import('../types').Expense} Expense
 */

import { useState, useMemo, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { getExpenses, saveExpenses } from '../utils/storage'
import { validateExpense, sanitizeString } from '../utils/validators'
import { getMonthKey, getCurrentMonthKey, getLastNMonthKeys } from '../utils/formatters'
import { CATEGORY_COLORS } from '../utils/constants'

/**
 * @param {{
 *   monthFilter?: string,
 *   categoryFilter?: string,
 *   searchQuery?: string,
 *   dateFrom?: string,
 *   dateTo?: string,
 * }} filters
 */
export function useExpenses({
  monthFilter    = '',
  categoryFilter = 'All',
  searchQuery    = '',
  dateFrom       = '',
  dateTo         = '',
} = {}) {
  const [expenses, setExpenses] = useState(() => getExpenses())

  const activeMonth    = monthFilter    || getCurrentMonthKey()
  const activeCategory = categoryFilter || 'All'

  // ─── Derived: filtered list (all active filters combined) ──
  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return expenses.filter((e) => {
      // Month filter (skip if dateFrom/dateTo are active — use date range instead)
      if (!dateFrom && !dateTo) {
        if (getMonthKey(e.date) !== activeMonth) return false
      }
      // Category filter
      if (activeCategory !== 'All' && e.category !== activeCategory) return false
      // Date range filter
      if (dateFrom && e.date < dateFrom) return false
      if (dateTo   && e.date > dateTo)   return false
      // Text search (notes)
      if (q && !e.notes?.toLowerCase().includes(q) && !e.category.toLowerCase().includes(q)) return false
      return true
    })
  }, [expenses, activeMonth, activeCategory, searchQuery, dateFrom, dateTo])

  // ─── Derived: category totals (PieChart) ────────────────
  const categoryTotals = useMemo(() => {
    const groups = filteredExpenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + (Number(e.amount) || 0)
      return acc
    }, {})

    return Object.entries(groups)
      .map(([name, value]) => ({
        name,
        value,
        fill: CATEGORY_COLORS[name]?.hex || '#64748b',
      }))
      .sort((a, b) => b.value - a.value)
  }, [filteredExpenses])

  // ─── Derived: monthly totals (BarChart — last 6 months) ─
  const monthlyTotals = useMemo(() => {
    const last6 = getLastNMonthKeys(6)
    return last6.map((key) => {
      const monthExpenses = expenses.filter((e) => getMonthKey(e.date) === key)
      const total = monthExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
      const [, month] = key.split('-')
      const label = new Date(0, Number(month) - 1).toLocaleString('en-IN', { month: 'short' })
      return { month: label, total, key }
    })
  }, [expenses])

  // ─── Total spent this month (for budget calculation) ────
  const totalThisMonth = useMemo(() => {
    const currentMonth = getCurrentMonthKey()
    return expenses
      .filter((e) => getMonthKey(e.date) === currentMonth)
      .reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
  }, [expenses])

  // ─── CRUD operations ─────────────────────────────────────

  /**
   * Add a new expense after validation.
   * @param {Partial<Expense>} data
   * @returns {import('../types').ValidationResult}
   */
  const addExpense = useCallback((data) => {
    const result = validateExpense(data)
    if (!result.valid) return result

    const now = new Date().toISOString()
    const newExpense = /** @type {Expense} */ ({
      id:          uuidv4(),
      amount:      Number(data.amount),
      category:    data.category,
      date:        data.date,
      notes:       sanitizeString(data.notes || ''),
      isRecurring: data.isRecurring || false,
      recurringId: data.recurringId || null,
      createdAt:   now,
      updatedAt:   now,
    })

    setExpenses((prev) => {
      const updated = [newExpense, ...prev]
      saveExpenses(updated)
      return updated
    })

    return result
  }, [])

  /**
   * Update an existing expense by ID.
   * @param {string} id
   * @param {Partial<Expense>} data
   * @returns {import('../types').ValidationResult}
   */
  const updateExpense = useCallback((id, data) => {
    const result = validateExpense(data)
    if (!result.valid) return result

    setExpenses((prev) => {
      const updated = prev.map((e) =>
        e.id === id
          ? {
              ...e,
              amount:    Number(data.amount),
              category:  data.category,
              date:      data.date,
              notes:     sanitizeString(data.notes || ''),
              updatedAt: new Date().toISOString(),
            }
          : e
      )
      saveExpenses(updated)
      return updated
    })

    return result
  }, [])

  /**
   * Delete an expense by ID.
   * @param {string} id
   */
  const deleteExpense = useCallback((id) => {
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id)
      saveExpenses(updated)
      return updated
    })
  }, [])

  /**
   * Restore a previously-deleted expense (for Undo Delete).
   * Bypasses validation — data was already valid when first saved.
   * Re-inserts at the front of the list (most-recent position).
   * @param {import('../types').Expense} expense - original expense object
   */
  const restoreExpense = useCallback((expense) => {
    setExpenses((prev) => {
      // Avoid duplicate if somehow called twice
      if (prev.some((e) => e.id === expense.id)) return prev
      const updated = [expense, ...prev]
      saveExpenses(updated)
      return updated
    })
  }, [])

  /** Delete ALL expenses from storage. */
  const clearAllExpenses = useCallback(() => {
    saveExpenses([])
    setExpenses([])
  }, [])

  /**
   * Force-reload expenses from storage (used after JSON import).
   */
  const reloadExpenses = useCallback(() => {
    setExpenses(getExpenses())
  }, [])

  return {
    expenses,
    filteredExpenses,
    categoryTotals,
    monthlyTotals,
    totalThisMonth,
    addExpense,
    updateExpense,
    deleteExpense,
    restoreExpense,
    clearAllExpenses,
    reloadExpenses,
  }
}
