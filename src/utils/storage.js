/**
 * @fileoverview Safe LocalStorage abstraction.
 *
 * ALL reads/writes go through this module.
 * - try-catch on every operation
 * - Typed fallback defaults on parse failure
 * - console.warn for corruption (DevTools visible, not user-facing)
 *
 * If you ever migrate to IndexedDB or a backend,
 * only this file needs to change.
 */

import { STORAGE_KEYS } from './constants'

// ─── Private helpers ─────────────────────────────────────

/**
 * Read a value from LocalStorage and parse JSON.
 * @template T
 * @param {string} key
 * @param {T} defaultValue - Returned if key is missing or JSON is corrupt
 * @returns {T}
 */
function readItem(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return defaultValue
    return JSON.parse(raw)
  } catch (err) {
    console.warn(`[storage] Failed to read "${key}":`, err.message)
    return defaultValue
  }
}

/**
 * Serialize and write a value to LocalStorage.
 * @param {string} key
 * @param {unknown} value
 * @returns {boolean} - True on success, false on failure (e.g. storage quota)
 */
function writeItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (err) {
    console.warn(`[storage] Failed to write "${key}":`, err.message)
    return false
  }
}

// ─── Public API ───────────────────────────────────────────

/** @returns {import('../types').Expense[]} */
export const getExpenses = () => readItem(STORAGE_KEYS.EXPENSES, [])

/** @param {import('../types').Expense[]} expenses */
export const saveExpenses = (expenses) => writeItem(STORAGE_KEYS.EXPENSES, expenses)

/** @returns {import('../types').Budget|null} */
export const getBudget = () => readItem(STORAGE_KEYS.BUDGET, null)

/** @param {import('../types').Budget} budget */
export const saveBudget = (budget) => writeItem(STORAGE_KEYS.BUDGET, budget)

/** @returns {import('../types').RecurringExpense[]} */
export const getRecurring = () => readItem(STORAGE_KEYS.RECURRING, [])

/** @param {import('../types').RecurringExpense[]} items */
export const saveRecurring = (items) => writeItem(STORAGE_KEYS.RECURRING, items)

/** @returns {'dark'|'light'} */
export const getTheme = () => readItem(STORAGE_KEYS.THEME, 'light')

/** @param {'dark'|'light'} theme */
export const saveTheme = (theme) => writeItem(STORAGE_KEYS.THEME, theme)

/** Clears all app data from LocalStorage. Irreversible. */
export const clearAllData = () => {
  Object.values(STORAGE_KEYS).forEach((key) => {
    try { localStorage.removeItem(key) } catch (err) {
      console.warn(`[storage] Failed to remove "${key}":`, err.message)
    }
  })
}

// ─── Backup & Restore ─────────────────────────────────────

/**
 * Export all app data as a structured JSON object for backup.
 * @returns {{ expenses: import('../types').Expense[], budget: import('../types').Budget|null, recurring: import('../types').RecurringExpense[], exportedAt: string }}
 */
export function exportAllData() {
  return {
    expenses:   getExpenses(),
    budget:     getBudget(),
    recurring:  getRecurring(),
    exportedAt: new Date().toISOString(),
    version:    '1.0',
  }
}

/**
 * Validate imported data structure.
 * Returns { valid: boolean, error?: string }
 * @param {unknown} data
 */
export function validateImportData(data) {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid file: not a JSON object' }
  }
  if (!Array.isArray(data.expenses)) {
    return { valid: false, error: 'Invalid file: missing expenses array' }
  }
  if (data.expenses.some((e) => !e.id || !e.amount || !e.date || !e.category)) {
    return { valid: false, error: 'Invalid file: one or more expenses have missing fields' }
  }
  return { valid: true }
}

/**
 * Import and restore all data from a backup JSON object.
 * Overwrites existing data.
 * @param {{ expenses: import('../types').Expense[], budget: import('../types').Budget|null, recurring: import('../types').RecurringExpense[] }} data
 * @returns {boolean} - True on success
 */
export function importAllData(data) {
  try {
    writeItem(STORAGE_KEYS.EXPENSES,  data.expenses  || [])
    writeItem(STORAGE_KEYS.BUDGET,    data.budget    || null)
    writeItem(STORAGE_KEYS.RECURRING, data.recurring || [])
    return true
  } catch (err) {
    console.error('[storage] Import failed:', err)
    return false
  }
}
