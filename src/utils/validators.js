/**
 * @fileoverview Input validation and sanitization.
 *
 * Rules:
 * - validateExpense: full field-level validation
 * - sanitizeString: strips HTML tags to prevent XSS
 *
 * All validation happens BEFORE any storage write.
 * Both hooks and form components use these functions.
 */

import { CATEGORIES, NOTES_MAX_LENGTH, AMOUNT_MAX } from './constants'

// ─── Sanitization ─────────────────────────────────────────

/**
 * Strip HTML tags from a string to prevent XSS.
 * We never use dangerouslySetInnerHTML, but we sanitize anyway as defence-in-depth.
 * @param {string} str
 * @returns {string}
 */
export function sanitizeString(str) {
  if (typeof str !== 'string') return ''
  // Remove HTML tags
  return str.replace(/<[^>]*>/g, '').trim()
}

// ─── Expense Validation ───────────────────────────────────

/**
 * Validate an expense object before saving.
 * Returns a flat errors map — one entry per invalid field.
 *
 * @param {Partial<import('../types').Expense>} data
 * @returns {import('../types').ValidationResult}
 */
export function validateExpense(data) {
  const errors = {}

  // Amount
  const amount = Number(data.amount)
  if (!data.amount && data.amount !== 0) {
    errors.amount = 'Amount is required'
  } else if (isNaN(amount) || amount <= 0) {
    errors.amount = 'Amount must be a positive number'
  } else if (amount > AMOUNT_MAX) {
    errors.amount = `Amount cannot exceed ₹${AMOUNT_MAX.toLocaleString('en-IN')}`
  }

  // Category
  if (!data.category) {
    errors.category = 'Category is required'
  } else if (!CATEGORIES.includes(data.category)) {
    errors.category = 'Invalid category selected'
  }

  // Date
  if (!data.date) {
    errors.date = 'Date is required'
  } else {
    const parsed = new Date(data.date)
    if (isNaN(parsed.getTime())) {
      errors.date = 'Invalid date'
    } else if (parsed > new Date()) {
      errors.date = 'Date cannot be in the future'
    }
  }

  // Notes (optional — validate only if provided)
  if (data.notes && data.notes.length > NOTES_MAX_LENGTH) {
    errors.notes = `Notes cannot exceed ${NOTES_MAX_LENGTH} characters`
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

// ─── Budget Validation ────────────────────────────────────

/**
 * Validate a budget object before saving.
 * @param {Partial<import('../types').Budget>} data
 * @returns {import('../types').ValidationResult}
 */
export function validateBudget(data) {
  const errors = {}

  const limit = Number(data.monthlyLimit)
  if (!data.monthlyLimit && data.monthlyLimit !== 0) {
    errors.monthlyLimit = 'Monthly budget is required'
  } else if (isNaN(limit) || limit <= 0) {
    errors.monthlyLimit = 'Budget must be a positive number'
  } else if (limit > AMOUNT_MAX) {
    errors.monthlyLimit = `Budget cannot exceed ₹${AMOUNT_MAX.toLocaleString('en-IN')}`
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

// ─── Recurring Expense Validation ─────────────────────────

/**
 * Validate a recurring expense object before saving.
 * @param {Partial<import('../types').RecurringExpense>} data
 * @returns {import('../types').ValidationResult}
 */
export function validateRecurring(data) {
  const errors = {}

  if (!data.name || sanitizeString(data.name).length === 0) {
    errors.name = 'Name is required'
  }

  const amount = Number(data.amount)
  if (!data.amount && data.amount !== 0) {
    errors.amount = 'Amount is required'
  } else if (isNaN(amount) || amount <= 0) {
    errors.amount = 'Amount must be a positive number'
  }

  if (!data.category || !CATEGORIES.includes(data.category)) {
    errors.category = 'Valid category is required'
  }

  const day = Number(data.dayOfMonth)
  if (!data.dayOfMonth) {
    errors.dayOfMonth = 'Day of month is required'
  } else if (isNaN(day) || day < 1 || day > 28) {
    errors.dayOfMonth = 'Day must be between 1 and 28'
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}
