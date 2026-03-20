/**
 * @fileoverview Recurring page — manage monthly recurring expense rules.
 */

import { useState, useCallback } from 'react'
import { useAppContext } from '../context/AppContext'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { CATEGORIES } from '../utils/constants'
import { formatCurrency } from '../utils/formatters'
import { sanitizeString } from '../utils/validators'

function RecurringForm({ onSuccess, onCancel, showToast, addRecurring }) {
  const [form, setForm] = useState({ name: '', amount: '', category: CATEGORIES[0], dayOfMonth: '1' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    const result = addRecurring(form)
    setLoading(false)
    if (!result.valid) { setErrors(result.errors); return }
    showToast('Recurring expense added!', 'success')
    onSuccess()
  }

  const field = 'w-full rounded-lg px-3 py-2 text-sm bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Name *</label>
        <input name="name" placeholder="e.g. Netflix" value={form.name} onChange={handleChange}
          className={`${field} ${errors.name ? 'border-rose-500' : ''}`} />
        {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Amount (₹) *</label>
          <input name="amount" type="number" min="1" placeholder="649" value={form.amount} onChange={handleChange}
            className={`${field} ${errors.amount ? 'border-rose-500' : ''}`} />
          {errors.amount && <p className="text-xs text-rose-400 mt-1">{errors.amount}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Day of Month *</label>
          <input name="dayOfMonth" type="number" min="1" max="28" placeholder="1" value={form.dayOfMonth} onChange={handleChange}
            className={`${field} ${errors.dayOfMonth ? 'border-rose-500' : ''}`} />
          {errors.dayOfMonth && <p className="text-xs text-rose-400 mt-1">{errors.dayOfMonth}</p>}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">Category *</label>
        <select name="category" value={form.category} onChange={handleChange} className={field}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="flex gap-3 pt-1">
        <Button type="submit" variant="primary" loading={loading} className="flex-1">Add Rule</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  )
}

export function Recurring() {
  const { recurring, addRecurring, toggleRecurring, deleteRecurring, showToast } = useAppContext()
  const [showModal, setShowModal] = useState(false)

  const handleDelete = useCallback((id, name) => {
    if (window.confirm(`Delete "${name}"?`)) {
      deleteRecurring(id)
      showToast('Recurring rule removed', 'info')
    }
  }, [deleteRecurring, showToast])

  const totalMonthly = recurring.filter((r) => r.active).reduce((s, r) => s + r.amount, 0)

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">
            {recurring.filter((r) => r.active).length} active rules ·
            <span className="text-indigo-400 font-medium ml-1">{formatCurrency(totalMonthly)}/month</span>
          </p>
        </div>
        <Button onClick={() => setShowModal(true)} variant="primary">+ Add Rule</Button>
      </div>

      {/* List */}
      {recurring.length === 0 ? (
        <Card>
          <EmptyState
            icon="🔄"
            title="No recurring expenses"
            description="Add monthly rules like rent, subscriptions, or EMIs. They'll be auto-logged each month."
            actionLabel="+ Add First Rule"
            onAction={() => setShowModal(true)}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {recurring.map((rule) => (
            <Card key={rule.id}>
              <div className="flex items-center gap-3">
                {/* Toggle */}
                <button
                  onClick={() => toggleRecurring(rule.id)}
                  className={[
                    'relative w-10 h-5 rounded-full transition-colors flex-shrink-0',
                    rule.active ? 'bg-indigo-600' : 'bg-slate-700',
                  ].join(' ')}
                  aria-label={rule.active ? 'Disable rule' : 'Enable rule'}
                >
                  <span className={[
                    'absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform',
                    rule.active ? 'translate-x-5' : 'translate-x-0',
                  ].join(' ')} />
                </button>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-medium text-sm ${rule.active ? 'text-slate-200' : 'text-slate-500'}`}>
                      {rule.name}
                    </span>
                    <Badge category={rule.category} size="sm" />
                    {!rule.active && <span className="text-xs text-slate-600">Paused</span>}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Every month on day {rule.dayOfMonth}
                  </p>
                </div>

                {/* Amount */}
                <span className="font-semibold text-slate-200 flex-shrink-0">
                  {formatCurrency(rule.amount)}
                </span>

                {/* Delete */}
                <button
                  onClick={() => handleDelete(rule.id, rule.name)}
                  className="text-slate-600 hover:text-rose-400 transition-colors p-1 flex-shrink-0"
                  aria-label={`Delete ${rule.name}`}
                >
                  🗑️
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Recurring Expense">
        <RecurringForm
          addRecurring={addRecurring}
          showToast={showToast}
          onSuccess={() => setShowModal(false)}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  )
}

export default Recurring
