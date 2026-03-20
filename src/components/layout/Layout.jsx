/**
 * @fileoverview Layout — responsive shell with sidebar + main content.
 * On mobile: sidebar is a slide-over drawer.
 * On desktop (lg+): sidebar is fixed on the left.
 */

import { useState, useCallback } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header }  from './Header'

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const openSidebar  = useCallback(() => setSidebarOpen(true),  [])
  const closeSidebar = useCallback(() => setSidebarOpen(false), [])

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* ── Desktop sidebar ─────────────────────────────── */}
      <div className="hidden lg:flex lg:flex-col lg:w-56 lg:flex-shrink-0">
        <Sidebar onClose={closeSidebar} />
      </div>

      {/* ── Mobile drawer overlay ────────────────────────── */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeSidebar}
            aria-hidden="true"
          />
          {/* Drawer */}
          <div className="relative w-64 flex-shrink-0 animate-slide-in-right">
            <Sidebar onClose={closeSidebar} />
          </div>
        </div>
      )}

      {/* ── Main content area ────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header onMenuClick={openSidebar} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
