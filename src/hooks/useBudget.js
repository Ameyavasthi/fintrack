/**
 * @fileoverview useBudget — budget read/write with validation.
 * @typedef {import('../types').Budget} Budget
 */

import { useState, useCallback } from 'react'
import { getBudget, saveBudget } from '../utils/storage'
import { validateBudget } from '../utils/validators'
import { CURRENCY } from '../utils/constants'
import { getCurrentMonthKey } from '../utils/formatters'

/**
 * @returns {{
 *   budget: Budget|null,
 *   setBudget: Function,
 *   clearBudget: Function,
 * }}
 */
export function useBudget() {
  const [budget, setBudgetState] = useState(() => getBudget())

  /**
   * Validate and save a new budget.
   * @param {{ monthlyLimit: number }} data
   * @returns {import('../types').ValidationResult}
   */
  const setBudget = useCallback((data) => {
    const result = validateBudget(data)
    if (!result.valid) return result

    const now = new Date().toISOString()
    const newBudget = /** @type {Budget} */ ({
      monthlyLimit: Number(data.monthlyLimit),
      month:        getCurrentMonthKey(),
      currency:     CURRENCY,
      updatedAt:    now,
    })

    saveBudget(newBudget)
    setBudgetState(newBudget)
    return result
  }, [])

  const clearBudget = useCallback(() => {
    saveBudget(null)
    setBudgetState(null)
  }, [])

  return { budget, setBudget, clearBudget }
}
