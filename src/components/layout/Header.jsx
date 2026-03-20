/**
 * @fileoverview Header — top bar with page title and dark mode toggle.
 */

import { useLocation } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'

const PAGE_TITLES = {
  '/':          'Dashboard',
  '/expenses':  'Expenses',
  '/budget':    'Budget',
  '/recurring': 'Recurring',
  '/settings':  'Settings',
}

/**
 * @param {{ onMenuClick: () => void }} props
 */
export function Header({ onMenuClick }) {
  const location        = useLocation()
  const { isDark, toggleTheme } = useAppContext()
  const title           = PAGE_TITLES[location.pathname] || 'FinTrack'

  return (
    <header className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-30">
      {/* Mobile menu button */}
      <button
        onClick={onMenuClick}
        className="lg:hidden text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors p-1 rounded-lg"
        aria-label="Open menu"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 lg:text-2xl">
        {title}
      </h1>

      {/* Dark mode toggle */}
      <button
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
      >
        <span className="text-base" aria-hidden="true">{isDark ? '☀️' : '🌙'}</span>
        <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
      </button>
    </header>
  )
}

export default Header
