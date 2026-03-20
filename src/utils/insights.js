/**
 * @fileoverview Rule-based smart insights engine.
 *
 * Design principles:
 * - Each rule is a PURE function: (expenses, budget?) => Insight | null
 * - Null means "not enough data — skip this insight"
 * - All rules are edge-case safe (no NaN, no division by zero, no crashes)
 * - Rules are independently testable
 *
 * @typedef {import('../types').Expense} Expense
 * @typedef {import('../types').Budget} Budget
 * @typedef {import('../types').Insight} Insight
 */

import { getMonthKey, formatCurrency, getCurrentMonthKey } from './formatters'

// ─── Helpers ──────────────────────────────────────────────

/**
 * Filter expenses to a specific month key.
 * @param {Expense[]} expenses
 * @param {string} monthKey
 * @returns {Expense[]}
 */
function expensesForMonth(expenses, monthKey) {
  return expenses.filter((e) => getMonthKey(e.date) === monthKey)
}

/**
 * Sum amounts in an array of expenses.
 * @param {Expense[]} expenses
 * @returns {number}
 */
function totalAmount(expenses) {
  return expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
}

/**
 * Group expenses by category and return totals.
 * @param {Expense[]} expenses
 * @returns {Record<string, number>}
 */
function groupByCategory(expenses) {
  return expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + (Number(e.amount) || 0)
    return acc
  }, {})
}

// ─── Insight Rules ────────────────────────────────────────

/**
 * Rule 1: Top spending category this month.
 * @param {Expense[]} allExpenses
 * @returns {Insight|null}
 */
export function insightTopCategory(allExpenses) {
  const currentMonth = getCurrentMonthKey()
  const thisMonth = expensesForMonth(allExpenses, currentMonth)
  if (thisMonth.length === 0) return null

  const groups = groupByCategory(thisMonth)
  const [topCat, topAmount] = Object.entries(groups).sort(([, a], [, b]) => b - a)[0]

  return {
    id:      'top-category',
    message: `🏆 Your highest spend this month is ${topCat} at ${formatCurrency(topAmount)}`,
    type:    'info',
    icon:    '📊',
  }
}

/**
 * Rule 2: Month-over-month spending change.
 * @param {Expense[]} allExpenses
 * @returns {Insight|null}
 */
export function insightMonthOverMonth(allExpenses) {
  const now       = new Date()
  const thisMonthKey = getCurrentMonthKey()
  const prevDate  = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const prevYear  = prevDate.getFullYear()
  const prevMonth = String(prevDate.getMonth() + 1).padStart(2, '0')
  const prevMonthKey = `${prevYear}-${prevMonth}`

  const thisTotal = totalAmount(expensesForMonth(allExpenses, thisMonthKey))
  const prevTotal = totalAmount(expensesForMonth(allExpenses, prevMonthKey))

  // Need at least some data in both months
  if (thisTotal === 0 || prevTotal === 0) return null

  const diff    = thisTotal - prevTotal
  const pct     = Math.round(Math.abs(diff / prevTotal) * 100)
  const higher  = diff > 0

  return {
    id:      'month-over-month',
    message: higher
      ? `📈 You spent ${pct}% more than last month (${formatCurrency(diff)} extra)`
      : `📉 Great! You spent ${pct}% less than last month (saved ${formatCurrency(Math.abs(diff))})`,
    type:    higher ? 'warning' : 'success',
    icon:    higher ? '📈' : '📉',
  }
}

/**
 * Rule 3: Budget pace — will the user exceed the budget at current rate?
 * @param {Expense[]} allExpenses
 * @param {Budget|null} budget
 * @returns {Insight|null}
 */
export function insightBudgetPace(allExpenses, budget) {
  if (!budget || !budget.monthlyLimit) return null

  const currentMonth = getCurrentMonthKey()
  if (budget.month !== currentMonth) return null

  const thisMonth = expensesForMonth(allExpenses, currentMonth)
  if (thisMonth.length === 0) return null

  const spent = totalAmount(thisMonth)
  if (spent <= 0) return null

  const now      = new Date()
  const dayOfMonth    = now.getDate()
  const daysInMonth   = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const daysRemaining = daysInMonth - dayOfMonth
  const dailyRate     = spent / dayOfMonth
  const projected     = Math.round(dailyRate * daysInMonth)

  if (projected > budget.monthlyLimit) {
    const overage = projected - budget.monthlyLimit
    return {
      id:      'budget-pace',
      message: `⚠️ At your current pace, you'll exceed your budget by ${formatCurrency(overage)} this month`,
      type:    'warning',
      icon:    '⚠️',
    }
  }

  if (daysRemaining <= 5) {
    return {
      id:      'budget-pace',
      message: `✅ You're on track! Projected to spend ${formatCurrency(projected)} this month`,
      type:    'success',
      icon:    '✅',
    }
  }

  return null
}

/**
 * Rule 4: Category spending spike vs last month.
 * @param {Expense[]} allExpenses
 * @returns {Insight|null}
 */
export function insightCategorySpike(allExpenses) {
  const now       = new Date()
  const thisMonthKey = getCurrentMonthKey()
  const prevDate  = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const prevMonthKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`

  const thisGroups = groupByCategory(expensesForMonth(allExpenses, thisMonthKey))
  const prevGroups = groupByCategory(expensesForMonth(allExpenses, prevMonthKey))

  let spikeCategory = null
  let maxRatio = 2.0 // Only flag if spending at least doubled

  for (const [cat, thisAmt] of Object.entries(thisGroups)) {
    const prevAmt = prevGroups[cat] || 0
    if (prevAmt === 0) continue // Skip — no comparison baseline
    const ratio = thisAmt / prevAmt
    if (ratio > maxRatio) {
      maxRatio = ratio
      spikeCategory = cat
    }
  }

  if (!spikeCategory) return null

  return {
    id:      'category-spike',
    message: `🔺 ${spikeCategory} spending is ${Math.round(maxRatio)}x higher than last month — review your habits`,
    type:    'danger',
    icon:    '🔺',
  }
}

/**
 * Rule 5: Frugal streak — within budget for consecutive months.
 * @param {Expense[]} allExpenses
 * @param {Budget|null} budget
 * @returns {Insight|null}
 */
export function insightFrugalStreak(allExpenses, budget) {
  if (!budget || !budget.monthlyLimit) return null

  const now    = new Date()
  let streak   = 0
  const limit  = budget.monthlyLimit

  // Check last 3 months (not including current month)
  for (let i = 1; i <= 3; i++) {
    const d    = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key  = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const tot  = totalAmount(expensesForMonth(allExpenses, key))
    if (tot === 0) break    // No data for this month — stop counting
    if (tot <= limit) streak++
    else break              // Streak broken
  }

  if (streak < 2) return null

  return {
    id:      'frugal-streak',
    message: `🎉 Amazing! You've stayed within budget for ${streak} months in a row`,
    type:    'success',
    icon:    '🎉',
  }
}

/**
 * Rule 6: Average daily spending this month.
 * @param {Expense[]} allExpenses
 * @returns {Insight|null}
 */
export function insightAverageDailySpend(allExpenses) {
  const currentMonth = getCurrentMonthKey()
  const thisMonth = expensesForMonth(allExpenses, currentMonth)
  if (thisMonth.length === 0) return null

  const now = new Date()
  const dayOfMonth = now.getDate()
  if (dayOfMonth < 1) return null // guard

  const total = totalAmount(thisMonth)
  const avgDaily = total / dayOfMonth

  return {
    id:      'avg-daily-spend',
    message: `📅 You're spending an average of ${formatCurrency(Math.round(avgDaily))} per day this month`,
    type:    'info',
    icon:    '📅',
  }
}

/**
 * Rule 7: Weekly spending trend (last 7 days vs previous 7 days).
 * @param {Expense[]} allExpenses
 * @returns {Insight|null}
 */
export function insightWeeklyTrend(allExpenses) {
  const now = new Date()
  const today = now.toISOString().slice(0, 10)

  function dateOffset(days) {
    const d = new Date(now)
    d.setDate(d.getDate() - days)
    return d.toISOString().slice(0, 10)
  }

  const last7Start  = dateOffset(7)
  const prev7Start  = dateOffset(14)

  const last7 = allExpenses.filter((e) => e.date >= last7Start && e.date <= today)
  const prev7 = allExpenses.filter((e) => e.date >= prev7Start && e.date < last7Start)

  if (last7.length === 0 || prev7.length === 0) return null

  const last7Total = totalAmount(last7)
  const prev7Total = totalAmount(prev7)
  if (prev7Total === 0) return null

  const diff = last7Total - prev7Total
  const pct  = Math.round(Math.abs(diff / prev7Total) * 100)
  const up   = diff > 0

  return {
    id:      'weekly-trend',
    message: up
      ? `📊 This week you spent ${pct}% more than the previous week`
      : `📊 Good week! You spent ${pct}% less than the previous week`,
    type:    up ? 'warning' : 'success',
    icon:    '📊',
  }
}

/**
 * Rule 8: Projected monthly spending based on daily rate.
 * @param {Expense[]} allExpenses
 * @param {Budget|null} budget
 * @returns {Insight|null}
 */
export function insightProjectedMonthly(allExpenses, budget) {
  const currentMonth = getCurrentMonthKey()
  const thisMonth = expensesForMonth(allExpenses, currentMonth)
  if (thisMonth.length === 0) return null

  const now         = new Date()
  const dayOfMonth  = now.getDate()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  // Only show this after the 5th to have enough data
  if (dayOfMonth < 5) return null
  if (dayOfMonth === 0) return null

  const spent     = totalAmount(thisMonth)
  const daily     = spent / dayOfMonth
  const projected = Math.round(daily * daysInMonth)

  // Don't duplicate insightBudgetPace — only show if no budget set
  if (budget?.monthlyLimit) return null

  return {
    id:      'projected-monthly',
    message: `🔮 At current pace, you'll spend ~${formatCurrency(projected)} this month (${formatCurrency(Math.round(daily))}/day average)`,
    type:    'info',
    icon:    '🔮',
  }
}

// ─── Public API ───────────────────────────────────────────

/**
 * Run all insight rules and return only non-null results.
 * @param {Expense[]} expenses
 * @param {Budget|null} budget
 * @returns {Insight[]}
 */
export function generateInsights(expenses, budget) {
  const rules = [
    () => insightTopCategory(expenses),
    () => insightMonthOverMonth(expenses),
    () => insightBudgetPace(expenses, budget),
    () => insightCategorySpike(expenses),
    () => insightFrugalStreak(expenses, budget),
    () => insightAverageDailySpend(expenses),
    () => insightWeeklyTrend(expenses),
    () => insightProjectedMonthly(expenses, budget),
  ]

  return rules
    .map((rule) => {
      try { return rule() }
      catch (err) {
        // A bug in one rule must NEVER crash the whole insights panel
        console.warn('[insights] Rule threw an error:', err)
        return null
      }
    })
    .filter(Boolean)
}
