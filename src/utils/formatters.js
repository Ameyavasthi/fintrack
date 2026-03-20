/**
 * @fileoverview Formatting utilities for display.
 * All presentation formatting lives here — no formatting logic in components.
 */

// ─── Currency ─────────────────────────────────────────────

/** Intl formatter for INR */
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style:    'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/**
 * Format a number as INR currency string.
 * @param {number} amount
 * @returns {string} e.g. "₹1,23,456"
 */
export function formatCurrency(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) return '₹0'
  return inrFormatter.format(amount)
}

/**
 * Format a number as a compact INR string for charts/labels.
 * @param {number} amount
 * @returns {string} e.g. "₹1.2L", "₹45K"
 */
export function formatCurrencyCompact(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) return '₹0'
  if (amount >= 100_000) return `₹${(amount / 100_000).toFixed(1)}L`
  if (amount >= 1_000)   return `₹${(amount / 1_000).toFixed(1)}K`
  return `₹${amount}`
}

// ─── Dates ────────────────────────────────────────────────

/**
 * Format an ISO date string (YYYY-MM-DD) to a display string.
 * @param {string} isoDate
 * @returns {string} e.g. "20 Mar 2026"
 */
export function formatDate(isoDate) {
  if (!isoDate) return '-'
  try {
    const date = new Date(isoDate + 'T00:00:00') // force local timezone
    return date.toLocaleDateString('en-IN', {
      day:   'numeric',
      month: 'short',
      year:  'numeric',
    })
  } catch {
    return isoDate
  }
}

/**
 * Format a month key (YYYY-MM) to a display string.
 * @param {string} monthKey
 * @returns {string} e.g. "March 2026"
 */
export function formatMonth(monthKey) {
  if (!monthKey) return '-'
  try {
    const [year, month] = monthKey.split('-')
    const date = new Date(Number(year), Number(month) - 1, 1)
    return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
  } catch {
    return monthKey
  }
}

/**
 * Get the current month key in YYYY-MM format.
 * @returns {string}
 */
export function getCurrentMonthKey() {
  const now = new Date()
  const year  = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

/**
 * Extract month key (YYYY-MM) from an ISO date string.
 * @param {string} isoDate
 * @returns {string}
 */
export function getMonthKey(isoDate) {
  if (!isoDate) return ''
  return isoDate.slice(0, 7) // "YYYY-MM-DD" → "YYYY-MM"
}

/**
 * Get today's date as an ISO date string (YYYY-MM-DD).
 * @returns {string}
 */
export function getTodayISO() {
  const now = new Date()
  const year  = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day   = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Get an array of the last N month keys in chronological order.
 * @param {number} count
 * @returns {string[]} e.g. ["2026-01", "2026-02", "2026-03"]
 */
export function getLastNMonthKeys(count) {
  const keys = []
  const now  = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const d     = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year  = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    keys.push(`${year}-${month}`)
  }
  return keys
}

// ─── Percentages ──────────────────────────────────────────

/**
 * Format a ratio as a percentage string.
 * @param {number} value  - 0 to 1+ (e.g. 0.75 → "75%")
 * @returns {string}
 */
export function formatPercent(value) {
  if (typeof value !== 'number' || isNaN(value)) return '0%'
  return `${Math.round(value * 100)}%`
}
