/**
 * @fileoverview useToast — lightweight toast notification state.
 *
 * v2: Supports optional action buttons (e.g., "Undo" on delete).
 * Toast shape: { id, message, type, action?: { label, onClick } }
 *
 * Undo Delete Strategy:
 * - showUndoToast(message, onUndo) shows a toast with an Undo button
 * - The toast auto-cancels the action if not clicked before AUTO_DISMISS_MS
 * - If Undo IS clicked, the provided onUndo callback runs and toast clears
 */

import { useState, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'

const AUTO_DISMISS_MS  = 4000  // Slightly longer than normal for undo UX
const NORMAL_DISMISS_MS = 3000

/**
 * @typedef {{ id: string, message: string, type: 'success'|'error'|'warning'|'info', action?: { label: string, onClick: () => void } }} ToastItem
 * @returns {{ toasts: ToastItem[], showToast: Function, showActionToast: Function, removeToast: Function }}
 */
export function useToast() {
  const [toasts, setToasts] = useState(/** @type {ToastItem[]} */ ([]))

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  /**
   * Standard auto-dismissing toast.
   * @param {string} message
   * @param {'success'|'error'|'warning'|'info'} [type='info']
   */
  const showToast = useCallback((message, type = 'info') => {
    const id = uuidv4()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => removeToast(id), NORMAL_DISMISS_MS)
  }, [removeToast])

  /**
   * Toast with an action button (e.g., "Undo").
   * Auto-dismisses after AUTO_DISMISS_MS. If action is clicked, toast clears immediately.
   *
   * @param {string} message
   * @param {{ label: string, onClick: () => void }} action
   * @param {'success'|'error'|'warning'|'info'} [type='info']
   */
  const showActionToast = useCallback((message, action, type = 'info') => {
    const id = uuidv4()

    // Wrap the action: execute it, then remove the toast
    const wrappedAction = {
      label: action.label,
      onClick: () => {
        action.onClick()
        removeToast(id)
      },
    }

    setToasts((prev) => [...prev, { id, message, type, action: wrappedAction }])
    setTimeout(() => removeToast(id), AUTO_DISMISS_MS)
  }, [removeToast])

  return { toasts, showToast, showActionToast, removeToast }
}
