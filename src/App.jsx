/**
 * @fileoverview App.jsx — root component with router, providers, and error boundary.
 *
 * Hierarchy:
 *   ErrorBoundary (catches any crash)
 *     └── AppProvider (global state: expenses, budget, recurring, theme, toasts)
 *           └── BrowserRouter
 *                 └── Routes → Layout → Pages
 *                 └── ToastContainer (global toast renderer)
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { AppProvider }   from './context/AppContext'
import { ToastContainer } from './components/ui/Toast'
import { Layout }    from './components/layout/Layout'
import { Dashboard } from './pages/Dashboard'
import { Expenses }  from './pages/Expenses'
import { Budget }    from './pages/Budget'
import { Recurring } from './pages/Recurring'
import { Settings }  from './pages/Settings'

function AppRoutes() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route element={<Layout />}>
          <Route index         element={<Dashboard />} />
          <Route path="expenses"  element={<Expenses  />} />
          <Route path="budget"    element={<Budget    />} />
          <Route path="recurring" element={<Recurring />} />
          <Route path="settings"  element={<Settings  />} />
          {/* Catch-all: redirect unknown routes to dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </ErrorBoundary>
  )
}

export default App
