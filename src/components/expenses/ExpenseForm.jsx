/**
 * @fileoverview ExpenseForm — add/edit expense with validation.
 *
 * v2: Added keyboard UX improvements:
 * - Enter key in any input submits the form (if valid)
 * - Esc key calls onCancel (modal will also close via Modal's own Esc handler)
 * - Submit button disabled (visually + functionally) when required fields empty
 * - Auto-focus on amount input when form mounts
 */

import { useState, useCallback, useEffect, useRef } from 'react'
import { useAppContext } from '../../context/AppContext'
import { CATEGORIES } from '../../utils/constants'
import { getTodayISO } from '../../utils/formatters'
import Button from '../ui/Button'

/**
 * @param {{
 *   onSuccess: () => void,
 *   onCancel: () => void,
 *   initialData?: import('../../types').Expense | null,
 * }} props
 */
export function ExpenseForm({ onSuccess, onCancel, initialData = null }) {
  const { addExpense, updateExpense, showToast } = useAppContext()
  const isEditing = !!initialData
  const amountRef = useRef(null)

  const [form, setForm] = useState({
    amount:   initialData?.amount   ?? '',
    category: initialData?.category ?? CATEGORIES[0],
    date:     initialData?.date     ?? getTodayISO(),
    notes:    initialData?.notes    ?? '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  // ─── Auto-focus amount on mount ──────────────────────────
  useEffect(() => {
    // Small delay so the modal animation doesn't fight focus
    const t = setTimeout(() => amountRef.current?.focus(), 100)
    return () => clearTimeout(t)
  }, [])

  // ─── Global Escape handler ────────────────────────────────
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCancel()
      }
    }
    // Use capture phase so this fires before Modal's own Escape handler
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [onCancel])

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    // Clear field error on change
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }, [errors])

  // ─── Submit logic (shared by button + Enter key) ──────────
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    setLoading(true)

    let result
    if (isEditing) {
      result = updateExpense(initialData.id, form)
    } else {
      result = addExpense(form)
    }

    setLoading(false)

    if (!result.valid) {
      setErrors(result.errors)
      // Focus the first field with an error
      setTimeout(() => {
        const firstErr = document.querySelector('[data-field-error]')
        firstErr?.focus()
      }, 50)
      return
    }

    showToast(isEditing ? 'Expense updated!' : 'Expense added!', 'success')
    onSuccess()
  }, [form, isEditing, initialData, addExpense, updateExpense, showToast, onSuccess])

  // ─── Enter key on textarea: allow newlines (don't submit) ──
  const handleTextareaKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      // Textarea: Shift+Enter = newline, plain Enter = submit
      e.preventDefault()
      handleSubmit(e)
    }
  }, [handleSubmit])

  // ─── Derived: is form submittable? ───────────────────────
  const isFormValid = form.amount && Number(form.amount) > 0 && form.date && form.category

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Amount */}
      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-slate-300 dark:text-slate-300 mb-1">
          Amount (₹) <span className="text-rose-400">*</span>
        </label>
        <input
          ref={amountRef}
          id="amount"
          name="amount"
          type="number"
          min="1"
          step="any"
          placeholder="e.g. 500"
          value={form.amount}
          onChange={handleChange}
          className={fieldClass(!!errors.amount)}
          required
          data-field-error={errors.amount ? true : undefined}
          aria-describedby={errors.amount ? 'amount-error' : undefined}
        />
        {errors.amount && <p id="amount-error" className="text-xs text-rose-400 mt-1">{errors.amount}</p>}
      </div>

      {/* Category */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-slate-300 dark:text-slate-300 mb-1">
          Category <span className="text-rose-400">*</span>
        </label>
        <select
          id="category"
          name="category"
          value={form.category}
          onChange={handleChange}
          className={fieldClass(!!errors.category)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        {errors.category && <p className="text-xs text-rose-400 mt-1">{errors.category}</p>}
      </div>

      {/* Date */}
      <div>
        <label htmlFor="date" className="block text-sm font-medium text-slate-300 dark:text-slate-300 mb-1">
          Date <span className="text-rose-400">*</span>
        </label>
        <input
          id="date"
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          max={getTodayISO()}
          className={fieldClass(!!errors.date)}
          required
          aria-describedby={errors.date ? 'date-error' : undefined}
        />
        {errors.date && <p id="date-error" className="text-xs text-rose-400 mt-1">{errors.date}</p>}
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-slate-300 dark:text-slate-300 mb-1">
          Notes <span className="text-slate-500">(optional · Shift+Enter for newline)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={2}
          placeholder="e.g. Lunch at cafe"
          value={form.notes}
          onChange={handleChange}
          onKeyDown={handleTextareaKeyDown}
          maxLength={200}
          className={`${fieldClass(!!errors.notes)} resize-none`}
        />
        <p className="text-xs text-slate-600 mt-1 text-right">{form.notes.length}/200</p>
        {errors.notes && <p className="text-xs text-rose-400 mt-1">{errors.notes}</p>}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={!isFormValid || loading}
          className="flex-1"
          title={!isFormValid ? 'Fill in required fields to submit' : undefined}
        >
          {isEditing ? 'Update Expense' : 'Add Expense'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>

      {/* Keyboard hint */}
      <p className="text-center text-xs text-slate-600">
        Press <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-400 font-mono text-[10px]">Enter</kbd> to submit
        · <kbd className="px-1.5 py-0.5 bg-slate-700 rounded text-slate-400 font-mono text-[10px]">Esc</kbd> to cancel
      </p>
    </form>
  )
}

/** Shared Tailwind field classes */
function fieldClass(hasError) {
  return [
    'w-full rounded-lg px-3 py-2 text-sm',
    'bg-slate-900 dark:bg-slate-900 border text-slate-100',
    'placeholder-slate-600',
    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-slate-800',
    'transition-colors',
    hasError ? 'border-rose-500' : 'border-slate-700 hover:border-slate-600',
  ].join(' ')
}

export default ExpenseForm
