/**
 * @fileoverview CSV export utility.
 *
 * Security:
 * - Prevents CSV injection by stripping leading formula characters (=, +, -, @)
 * - Properly quotes all string values to handle commas in notes
 * - Uses RFC 4180 CSV format
 *
 * @typedef {import('../types').Expense} Expense
 */

import { formatDate } from './formatters'

// ─── CSV Injection Prevention ─────────────────────────────

/**
 * Sanitize a field value to prevent CSV injection attacks.
 * Excel/Sheets can interpret leading =, +, -, @ as formulas.
 * @param {string|number} value
 * @returns {string}
 */
function sanitizeCsvField(value) {
  const str = String(value ?? '')
  // Strip leading formula-trigger characters
  const cleaned = str.replace(/^[=+\-@\t\r]+/, '')
  // Wrap in quotes and escape internal quotes
  return `"${cleaned.replace(/"/g, '""')}"`
}

// ─── CSV Generation ───────────────────────────────────────

/**
 * Convert an array of expenses to an RFC 4180 CSV string.
 * @param {Expense[]} expenses
 * @returns {string}
 */
function toCsvString(expenses) {
  const headers = ['Date', 'Category', 'Amount (INR)', 'Notes', 'Recurring']
  const rows    = expenses.map((e) => [
    sanitizeCsvField(formatDate(e.date)),
    sanitizeCsvField(e.category),
    sanitizeCsvField(e.amount),
    sanitizeCsvField(e.notes || ''),
    sanitizeCsvField(e.isRecurring ? 'Yes' : 'No'),
  ])

  return [
    headers.map(sanitizeCsvField).join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\r\n')
}

// ─── Download Trigger ─────────────────────────────────────

/**
 * Export an array of expenses as a downloadable CSV file.
 * Uses Blob + URL.createObjectURL — no server required.
 *
 * @param {Expense[]} expenses
 * @param {string} [filename] - Defaults to fintrack-expenses-YYYY-MM-DD.csv
 */
export function exportExpensesCSV(expenses, filename) {
  if (!expenses || expenses.length === 0) {
    console.warn('[exportCSV] No expenses to export')
    return
  }

  const csv      = toCsvString(expenses)
  const blob     = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url      = URL.createObjectURL(blob)
  const link     = document.createElement('a')
  const today    = new Date().toISOString().slice(0, 10)
  const name     = filename ?? `fintrack-expenses-${today}.csv`

  link.setAttribute('href', url)
  link.setAttribute('download', name)
  link.style.display = 'none'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  // Release blob URL reference
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
