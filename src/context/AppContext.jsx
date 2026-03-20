/**
 * @fileoverview AppContext — global state provider.
 *
 * Wires all hooks together and provides them to the component tree.
 * Consuming components call useAppContext() instead of individual hooks.
 *
 * v2: Added search, dateFrom, dateTo filters to global filter state.
 */

import { createContext, useContext, useState, useCallback } from 'react'
import { useExpenses } from '../hooks/useExpenses'
import { useBudget }   from '../hooks/useBudget'
import { useRecurring } from '../hooks/useRecurring'
import { useTheme }    from '../hooks/useTheme'
import { useToast }    from '../hooks/useToast'
import { generateInsights } from '../utils/insights'
import { getCurrentMonthKey } from '../utils/formatters'

const AppContext = createContext(null)

/**
 * Provides global app state to all children.
 * @param {{ children: React.ReactNode }} props
 */
export function AppProvider({ children }) {
  // ─── Filter state ────────────────────────────────────────
  const [activeMonth,    setActiveMonth]    = useState(() => getCurrentMonthKey())
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery,    setSearchQuery]    = useState('')
  const [dateFrom,       setDateFrom]       = useState('')
  const [dateTo,         setDateTo]         = useState('')

  /** Reset all filters to defaults */
  const resetFilters = useCallback(() => {
    setActiveMonth(getCurrentMonthKey())
    setActiveCategory('All')
    setSearchQuery('')
    setDateFrom('')
    setDateTo('')
  }, [])

  // ─── Core hooks ──────────────────────────────────────────
  const { toasts, showToast, showActionToast, removeToast } = useToast()
  const { theme, toggleTheme, isDark }     = useTheme()

  // Expenses hook with all active filters
  const expenseHook = useExpenses({
    monthFilter:    activeMonth,
    categoryFilter: activeCategory,
    searchQuery,
    dateFrom,
    dateTo,
  })

  // Recurring: auto-reload expenses after auto-log adds entries
  const onAutoAdded = useCallback(() => {
    expenseHook.reloadExpenses()
  }, [expenseHook.reloadExpenses])
  const recurringHook = useRecurring(onAutoAdded)

  // Budget hook
  const budgetHook = useBudget()

  // Insights — derived from all expenses + budget (not filtered)
  const insights = generateInsights(expenseHook.expenses, budgetHook.budget)

  const value = {
    // Filters
    activeMonth,    setActiveMonth,
    activeCategory, setActiveCategory,
    searchQuery,    setSearchQuery,
    dateFrom,       setDateFrom,
    dateTo,         setDateTo,
    resetFilters,

    // Expenses
    ...expenseHook,

    // Budget
    ...budgetHook,

    // Recurring
    ...recurringHook,

    // Theme
    theme, toggleTheme, isDark,

    // Toast
    toasts, showToast, showActionToast, removeToast,

    // Insights
    insights,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

/**
 * Hook to consume the AppContext.
 * Throws if used outside AppProvider (catches developer mistakes early).
 */
export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used within an AppProvider')
  return ctx
}
