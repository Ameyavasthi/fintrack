/**
 * @fileoverview useTheme — dark/light mode toggle with LocalStorage persistence.
 *
 * Improvements:
 * - Initializes from system preference if no saved theme (window.matchMedia)
 * - Applies theme class BEFORE first render via lazy useState init
 * - Smooth CSS transition added via index.css
 * - Persists to LocalStorage on every change
 */

import { useState, useCallback, useEffect } from 'react'
import { getTheme, saveTheme } from '../utils/storage'

/**
 * Get initial theme:
 * 1. Saved preference in LocalStorage
 * 2. OS preference (prefers-color-scheme: dark)
 * 3. Default: 'light'
 * @returns {'dark'|'light'}
 */
function getInitialTheme() {
  const saved = getTheme()
  // storage returns 'light' as default — check if user has explicitly saved
  try {
    const raw = localStorage.getItem('pfd_theme')
    if (raw) return /** @type {'dark'|'light'} */ (JSON.parse(raw))
  } catch { /* ignore */ }
  // Fall back to system preference
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

/**
 * Apply .dark class to <html> immediately (before paint) to prevent flash.
 * Called in lazy state initializer so it runs synchronously before first render.
 * @param {'dark'|'light'} theme
 */
function applyThemeClass(theme) {
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
  return theme
}

/**
 * @returns {{ theme: 'dark'|'light', toggleTheme: Function, isDark: boolean }}
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => applyThemeClass(getInitialTheme()))

  // Persist + re-apply class on every change
  useEffect(() => {
    applyThemeClass(theme)
    saveTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, toggleTheme, isDark: theme === 'dark' }
}
