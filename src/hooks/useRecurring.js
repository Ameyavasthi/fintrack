/**
 * @fileoverview useRecurring — manage recurring expense rules with auto-logging.
 *
 * Auto-log logic:
 * - On every app load, we check each active recurring rule
 * - If today's date >= dayOfMonth AND no entry exists for this rule in current month
 *   → auto-create an expense linked back via recurringId
 * - dayOfMonth capped at 28 to avoid Feb/30-day month issues
 *
 * @typedef {import('../types').RecurringExpense} RecurringExpense
 * @typedef {import('../types').Expense} Expense
 */

import { useState, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { getRecurring, saveRecurring, getExpenses, saveExpenses } from '../utils/storage'
import { validateRecurring } from '../utils/validators'
import { sanitizeString } from '../utils/validators'
import { getCurrentMonthKey, getMonthKey } from '../utils/formatters'

/**
 * @param {Function} onAutoAdded - Callback when expenses are auto-added (to sync useExpenses state)
 */
export function useRecurring(onAutoAdded) {
  const [recurring, setRecurring] = useState(() => {
    const items = getRecurring()
    // Run auto-log on initialization (synchronous so state is correct from the start)
    autoLogRecurring(items, onAutoAdded)
    return items
  })

  return {
    recurring,
    addRecurring:    useCallback((data) => _addRecurring(data, setRecurring), []),
    toggleRecurring: useCallback((id)   => _toggleRecurring(id, setRecurring), []),
    deleteRecurring: useCallback((id)   => _deleteRecurring(id, setRecurring), []),
  }
}

// ─── Auto-log Logic ───────────────────────────────────────

/**
 * For each active rule, if today >= dayOfMonth and not yet logged this month → insert expense.
 * @param {RecurringExpense[]} rules
 * @param {Function} [onAutoAdded]
 */
function autoLogRecurring(rules, onAutoAdded) {
  const today        = new Date()
  const dayOfMonth   = today.getDate()
  const currentMonth = getCurrentMonthKey()
  const expenses     = getExpenses()

  const toAdd = []

  for (const rule of rules) {
    if (!rule.active) continue
    if (dayOfMonth < rule.dayOfMonth) continue // Not yet due

    // Check if already logged this month
    const alreadyLogged = expenses.some(
      (e) => e.recurringId === rule.id && getMonthKey(e.date) === currentMonth
    )
    if (alreadyLogged) continue

    // Build auto-expense
    const dateStr = `${currentMonth}-${String(rule.dayOfMonth).padStart(2, '0')}`
    toAdd.push({
      id:          uuidv4(),
      amount:      rule.amount,
      category:    rule.category,
      date:        dateStr,
      notes:       `Auto: ${rule.name}`,
      isRecurring: true,
      recurringId: rule.id,
      createdAt:   new Date().toISOString(),
      updatedAt:   new Date().toISOString(),
    })
  }

  if (toAdd.length > 0) {
    const updated = [...toAdd, ...expenses]
    saveExpenses(updated)
    if (typeof onAutoAdded === 'function') onAutoAdded(updated)
  }
}

// ─── CRUD Helpers ─────────────────────────────────────────

function _addRecurring(data, setRecurring) {
  const result = validateRecurring(data)
  if (!result.valid) return result

  const newItem = /** @type {RecurringExpense} */ ({
    id:         uuidv4(),
    name:       sanitizeString(data.name),
    amount:     Number(data.amount),
    category:   data.category,
    dayOfMonth: Number(data.dayOfMonth),
    active:     true,
    createdAt:  new Date().toISOString(),
  })

  setRecurring((prev) => {
    const updated = [...prev, newItem]
    saveRecurring(updated)
    return updated
  })

  return result
}

function _toggleRecurring(id, setRecurring) {
  setRecurring((prev) => {
    const updated = prev.map((r) =>
      r.id === id ? { ...r, active: !r.active } : r
    )
    saveRecurring(updated)
    return updated
  })
}

function _deleteRecurring(id, setRecurring) {
  setRecurring((prev) => {
    const updated = prev.filter((r) => r.id !== id)
    saveRecurring(updated)
    return updated
  })
}
