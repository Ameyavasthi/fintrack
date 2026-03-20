/**
 * @fileoverview weeklyStats — pure util for "This Week vs Last Week" widget.
 *
 * Design:
 * - "This week" = today's ISO week (Mon→today or start-of-this-week→today)
 * - "Last week" = same 7-day window, offset by 7 days
 * - Pure functions, no side-effects, all edge cases handled
 *
 * @typedef {import('../types').Expense} Expense
 */

/**
 * Get ISO date string for a date offset by N days from today.
 * @param {number} offsetDays - negative = past
 * @returns {string} YYYY-MM-DD
 */
function isoOffset(offsetDays) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

/**
 * Sum amount of all expenses with date in [fromISO, toISO] inclusive.
 * @param {Expense[]} expenses
 * @param {string} fromISO
 * @param {string} toISO
 * @returns {number}
 */
function sumInRange(expenses, fromISO, toISO) {
  return expenses.reduce((sum, e) => {
    if (e.date >= fromISO && e.date <= toISO) {
      return sum + (Number(e.amount) || 0)
    }
    return sum
  }, 0)
}

/**
 * Calculate "This Week vs Last Week" spend stats.
 *
 * @param {Expense[]} expenses
 * @returns {{
 *   thisWeekTotal: number,
 *   lastWeekTotal: number,
 *   changePct: number,         // positive = more than last week
 *   direction: 'up'|'down'|'same',
 *   hasData: boolean,
 * }}
 */
export function getWeeklyStats(expenses) {
  if (!expenses || expenses.length === 0) {
    return { thisWeekTotal: 0, lastWeekTotal: 0, changePct: 0, direction: 'same', hasData: false }
  }

  const today      = isoOffset(0)
  const week1Start = isoOffset(-6)  // Last 7 days (today - 6)
  const week2Start = isoOffset(-13) // Previous 7 days (today - 13)
  const week2End   = isoOffset(-7)  // Day before last week started

  const thisWeekTotal = sumInRange(expenses, week1Start, today)
  const lastWeekTotal = sumInRange(expenses, week2Start, week2End)

  const hasData = thisWeekTotal > 0 || lastWeekTotal > 0

  let changePct  = 0
  let direction  = /** @type {'up'|'down'|'same'} */ ('same')

  if (lastWeekTotal > 0) {
    const diff = thisWeekTotal - lastWeekTotal
    changePct  = Math.round(Math.abs(diff / lastWeekTotal) * 100)
    direction  = diff > 0 ? 'up' : diff < 0 ? 'down' : 'same'
  } else if (thisWeekTotal > 0) {
    // Last week had 0 — this week has some
    direction = 'up'
    changePct = 100
  }

  return { thisWeekTotal, lastWeekTotal, changePct, direction, hasData }
}
