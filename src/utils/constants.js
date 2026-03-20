/**
 * @fileoverview App-wide constants.
 * All magic values live here. No hardcoding anywhere else.
 */

/** @type {import('../types').ExpenseCategory[]} */
export const CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Shopping',
  'Entertainment',
  'Health',
  'Education',
  'Utilities',
  'Others',
]

/** LocalStorage keys — centralised to prevent typos */
export const STORAGE_KEYS = {
  EXPENSES:  'pfd_expenses',
  BUDGET:    'pfd_budget',
  RECURRING: 'pfd_recurring',
  THEME:     'pfd_theme',
}

/** Budget alert thresholds (as decimals) */
export const BUDGET_THRESHOLDS = {
  WARNING: 0.70,  // 70% — show amber warning
  DANGER:  1.00,  // 100% — show red alert
}

/**
 * Tailwind color classes per category.
 * Used by Badge component and chart fills.
 */
export const CATEGORY_COLORS = {
  Food:          { bg: 'bg-orange-500/20',  text: 'text-orange-400',  hex: '#f97316' },
  Transport:     { bg: 'bg-blue-500/20',    text: 'text-blue-400',    hex: '#3b82f6' },
  Housing:       { bg: 'bg-purple-500/20',  text: 'text-purple-400',  hex: '#a855f7' },
  Shopping:      { bg: 'bg-pink-500/20',    text: 'text-pink-400',    hex: '#ec4899' },
  Entertainment: { bg: 'bg-yellow-500/20',  text: 'text-yellow-400',  hex: '#eab308' },
  Health:        { bg: 'bg-red-500/20',     text: 'text-red-400',     hex: '#ef4444' },
  Education:     { bg: 'bg-cyan-500/20',    text: 'text-cyan-400',    hex: '#06b6d4' },
  Utilities:     { bg: 'bg-teal-500/20',    text: 'text-teal-400',    hex: '#14b8a6' },
  Others:        { bg: 'bg-slate-500/20',   text: 'text-slate-400',   hex: '#64748b' },
}

/** Default currency */
export const CURRENCY = 'INR'

/** Max characters for expense notes */
export const NOTES_MAX_LENGTH = 200

/** Max amount (sanity cap — 10 crore) */
export const AMOUNT_MAX = 10_000_000

/** How many expenses to show per page in the list */
export const EXPENSES_PER_PAGE = 20
