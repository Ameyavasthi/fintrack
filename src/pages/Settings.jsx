/**
 * @fileoverview Settings page — theme, CSV export, JSON backup/restore, data management.
 *
 * v2: Added full JSON data backup (export) and restore (import with validation).
 */

import { useCallback, useRef, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { exportExpensesCSV } from '../utils/exportCSV'
import { clearAllData, exportAllData, importAllData, validateImportData } from '../utils/storage'

export function Settings() {
  const { expenses, isDark, toggleTheme, showToast, reloadExpenses } = useAppContext()
  const fileInputRef = useRef(null)
  const [importStatus, setImportStatus] = useState(null) // null | 'loading' | 'success' | { error: string }

  // ─── CSV Export ───────────────────────────────────────────
  const handleCSVExport = useCallback(() => {
    if (expenses.length === 0) {
      showToast('No expenses to export', 'warning')
      return
    }
    exportExpensesCSV(expenses)
    showToast(`Exported ${expenses.length} expenses as CSV`, 'success')
  }, [expenses, showToast])

  // ─── JSON Backup Export ───────────────────────────────────
  const handleJSONExport = useCallback(() => {
    const data = exportAllData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const now  = new Date().toISOString().slice(0, 10)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `fintrack-backup-${now}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToast('Full backup downloaded!', 'success')
  }, [showToast])

  // ─── JSON Restore Import ──────────────────────────────────
  const handleFileSelect = useCallback(async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Reset file input for next use
    if (fileInputRef.current) fileInputRef.current.value = ''

    setImportStatus('loading')

    try {
      const text = await file.text()
      const data = JSON.parse(text)

      const validation = validateImportData(data)
      if (!validation.valid) {
        setImportStatus({ error: validation.error })
        showToast(validation.error, 'error')
        return
      }

      const confirmed = window.confirm(
        `⚠️ This will REPLACE your current data with:\n` +
        `• ${data.expenses.length} expenses\n` +
        `• ${data.recurring?.length || 0} recurring rules\n` +
        `• Budget: ${data.budget ? '₹' + data.budget.monthlyLimit : 'none'}\n\n` +
        `Exported on: ${data.exportedAt ? new Date(data.exportedAt).toLocaleDateString('en-IN') : 'unknown'}\n\n` +
        `This cannot be undone. Continue?`
      )
      if (!confirmed) {
        setImportStatus(null)
        return
      }

      const success = importAllData(data)
      if (success) {
        reloadExpenses?.()
        setImportStatus('success')
        showToast(`Imported ${data.expenses.length} expenses successfully`, 'success')
        // Full reload to sync budget and recurring
        setTimeout(() => window.location.reload(), 1500)
      } else {
        setImportStatus({ error: 'Import failed — check browser console' })
        showToast('Import failed. Try again.', 'error')
      }
    } catch (err) {
      const errorMsg = err instanceof SyntaxError ? 'Invalid JSON file' : err.message
      setImportStatus({ error: errorMsg })
      showToast(`Import error: ${errorMsg}`, 'error')
    }
  }, [showToast, reloadExpenses])

  // ─── Clear All Data ───────────────────────────────────────
  const handleClearAll = useCallback(() => {
    if (!window.confirm(
      '⚠️ This will permanently delete ALL your expenses, budget, and recurring rules.\n\nThis CANNOT be undone. Make a backup first!\n\nContinue?'
    )) return
    clearAllData()
    showToast('All data cleared. Reloading...', 'info')
    setTimeout(() => window.location.reload(), 1500)
  }, [showToast])

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">

      {/* Appearance */}
      <Card>
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-4">🎨 Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Dark Mode</p>
            <p className="text-xs text-slate-500">Defaults to your system preference · saved automatically</p>
          </div>
          <button
            onClick={toggleTheme}
            className={[
              'relative w-12 h-6 rounded-full transition-colors duration-300',
              isDark ? 'bg-indigo-600' : 'bg-slate-300',
            ].join(' ')}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span className={[
              'absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 shadow-sm',
              isDark ? 'translate-x-6' : 'translate-x-0',
            ].join(' ')} />
          </button>
        </div>
      </Card>

      {/* Export Data */}
      <Card>
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-1">📤 Export Data</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Export your expenses for analysis or create a full backup.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleCSVExport} variant="secondary" size="sm">
            📊 Download CSV ({expenses.length} expenses)
          </Button>
          <Button onClick={handleJSONExport} variant="secondary" size="sm">
            💾 Download Full Backup (JSON)
          </Button>
        </div>
      </Card>

      {/* Import / Restore */}
      <Card>
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-1">📥 Restore from Backup</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Upload a previously exported JSON backup file to restore your data. This will
          replace your current data.
        </p>

        {importStatus === 'loading' && (
          <p className="text-sm text-indigo-400 mb-3">⏳ Processing backup file...</p>
        )}
        {importStatus === 'success' && (
          <p className="text-sm text-emerald-400 mb-3">✅ Import successful! Reloading...</p>
        )}
        {importStatus?.error && (
          <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-sm text-rose-400 mb-3">
            ❌ {importStatus.error}
          </div>
        )}

        <div className="flex flex-wrap gap-3 items-center">
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant="secondary"
            size="sm"
            disabled={importStatus === 'loading'}
          >
            📂 Select Backup File (.json)
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelect}
            className="hidden"
            aria-label="Select backup JSON file"
          />
          <p className="text-xs text-slate-600">Only .json files exported from FinTrack are supported</p>
        </div>
      </Card>

      {/* App Info */}
      <Card>
        <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-3">ℹ️ App Info</h2>
        <dl className="space-y-2 text-sm">
          {[
            ['Version',         '1.0.0'],
            ['Storage',         'Browser LocalStorage'],
            ['Total Entries',   expenses.length],
            ['Offline Support', '✅ Yes (PWA)'],
          ].map(([label, val]) => (
            <div key={label} className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
              <dd className={`font-medium ${label === 'Offline Support' ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>{val}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {/* Danger Zone */}
      <Card className="border-rose-900/30 dark:border-rose-900/30">
        <h2 className="text-base font-semibold text-rose-500 dark:text-rose-400 mb-2">⚠️ Danger Zone</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Permanently delete all data. Export a backup first!
        </p>
        <Button onClick={handleClearAll} variant="danger" size="sm">
          🗑️ Clear All Data
        </Button>
      </Card>

    </div>
  )
}

export default Settings
