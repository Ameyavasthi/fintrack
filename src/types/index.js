/**
 * @fileoverview JSDoc type definitions for the FinTrack app.
 * These types are the single source of truth for all data shapes.
 * Used by hooks, utils, and components for documentation and editor autocomplete.
 */

/**
 * Valid expense category values.
 * @typedef {'Food'|'Transport'|'Housing'|'Shopping'|'Entertainment'|'Health'|'Education'|'Utilities'|'Others'} ExpenseCategory
 */

/**
 * @typedef {Object} Expense
 * @property {string}          id          - UUID v4
 * @property {number}          amount      - Positive number, in INR
 * @property {ExpenseCategory} category    - Must be from CATEGORIES constant
 * @property {string}          date        - ISO date string: YYYY-MM-DD
 * @property {string}          notes       - Optional text note, max 200 chars
 * @property {boolean}         isRecurring - True if auto-created from a recurring rule
 * @property {string|null}     recurringId - ID of the RecurringExpense that spawned this
 * @property {string}          createdAt   - ISO datetime string
 * @property {string}          updatedAt   - ISO datetime string (updated on edit)
 */

/**
 * @typedef {Object} Budget
 * @property {number} monthlyLimit - Monthly spending cap in INR
 * @property {string} month        - Target month: YYYY-MM
 * @property {string} currency     - Currency code, e.g. "INR"
 * @property {string} updatedAt    - ISO datetime string
 */

/**
 * @typedef {Object} RecurringExpense
 * @property {string}          id         - UUID v4
 * @property {string}          name       - Descriptive name, e.g. "Netflix"
 * @property {number}          amount     - Positive number, in INR
 * @property {ExpenseCategory} category   - Must be from CATEGORIES constant
 * @property {number}          dayOfMonth - Day to auto-log (1–28 to avoid month edge cases)
 * @property {boolean}         active     - Whether this rule is currently enabled
 * @property {string}          createdAt  - ISO datetime string
 */

/**
 * @typedef {Object} ValidationResult
 * @property {boolean}          valid  - True if all fields pass validation
 * @property {Record<string, string>} errors - Map of field name → error message
 */

/**
 * @typedef {Object} Insight
 * @property {string} id      - Unique rule identifier
 * @property {string} message - Human-readable insight message
 * @property {'info'|'warning'|'success'|'danger'} type - Visual style
 * @property {string} icon    - Emoji icon for the insight card
 */

/**
 * @typedef {Object} Toast
 * @property {string} id      - Unique ID for keying
 * @property {string} message - Toast message text
 * @property {'success'|'error'|'warning'|'info'} type - Visual style
 */
