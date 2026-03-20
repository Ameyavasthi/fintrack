/**
 * @fileoverview Sidebar — navigation with polished FinTrack branding.
 *
 * v2: Improved logo (inline SVG chart icon) for both light/dark modes.
 */

import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/',          label: 'Dashboard',  icon: '📊' },
  { to: '/expenses',  label: 'Expenses',   icon: '💸' },
  { to: '/budget',    label: 'Budget',     icon: '🎯' },
  { to: '/recurring', label: 'Recurring',  icon: '🔄' },
  { to: '/settings',  label: 'Settings',   icon: '⚙️' },
]

/** FinTrack logo mark — a minimal upward trend SVG */
function LogoMark() {
  return (
    <div className="w-8 h-8 rounded-lg flex-shrink-0 bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-md shadow-indigo-900/40">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        {/* Trend line going up-right */}
        <polyline
          points="2,14 6,9 10,11 16,4"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Dot at end of trend */}
        <circle cx="16" cy="4" r="1.5" fill="white" />
      </svg>
    </div>
  )
}

export function Sidebar({ onClose }) {
  return (
    <nav
      className="flex flex-col h-full bg-slate-900 dark:bg-slate-950 border-r border-slate-800"
      aria-label="Primary navigation"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
        <LogoMark />
        <div>
          <span className="text-base font-bold text-slate-100 dark:text-slate-100 leading-none block">FinTrack</span>
          <span className="text-[10px] text-slate-500 leading-none">Personal Finance</span>
        </div>
      </div>

      {/* Nav links */}
      <ul className="flex-1 p-3 space-y-1 overflow-y-auto" role="list">
        {NAV_ITEMS.map(({ to, label, icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-600/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100 border border-transparent',
                ].join(' ')
              }
            >
              <span className="text-base flex-shrink-0" aria-hidden="true">{icon}</span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <p className="text-[11px] text-slate-600 text-center">
          FinTrack v1.0 · Local-first · Offline ready
        </p>
      </div>
    </nav>
  )
}

export default Sidebar
