/**
 * @fileoverview Toast — non-blocking notification renderer.
 *
 * v2: Supports optional action button inline (e.g., "Undo" for delete)
 * Positioned fixed at bottom-right.
 */

import { useAppContext } from '../../context/AppContext'

const TOAST_CONFIG = {
  success: { icon: '✅', border: 'border-emerald-500', text: 'text-emerald-400',  action: 'text-emerald-400 hover:text-emerald-300 border-emerald-700' },
  error:   { icon: '❌', border: 'border-rose-500',    text: 'text-rose-400',      action: 'text-rose-400 hover:text-rose-300 border-rose-700'         },
  warning: { icon: '⚠️', border: 'border-amber-500',   text: 'text-amber-400',    action: 'text-amber-400 hover:text-amber-300 border-amber-700'       },
  info:    { icon: 'ℹ️', border: 'border-indigo-500',  text: 'text-indigo-400',   action: 'text-indigo-400 hover:text-indigo-300 border-indigo-700'    },
}

/**
 * Global Toast renderer — place once in App.jsx.
 */
export function ToastContainer() {
  const { toasts, removeToast } = useAppContext()

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((toast) => {
        const cfg = TOAST_CONFIG[toast.type] || TOAST_CONFIG.info
        return (
          <div
            key={toast.id}
            className={[
              'pointer-events-auto flex items-center gap-3 px-4 py-3',
              'rounded-xl border bg-slate-800 dark:bg-slate-800 shadow-xl',
              'animate-slide-in-right min-w-[260px] max-w-sm',
              cfg.border,
            ].join(' ')}
            role="alert"
          >
            {/* Icon */}
            <span className="text-base flex-shrink-0" role="img" aria-hidden="true">
              {cfg.icon}
            </span>

            {/* Message */}
            <p className="text-sm text-slate-200 flex-1">{toast.message}</p>

            {/* Action button (e.g., Undo) */}
            {toast.action && (
              <button
                onClick={toast.action.onClick}
                className={[
                  'text-xs font-semibold px-2.5 py-1 rounded-lg border',
                  'transition-colors flex-shrink-0',
                  cfg.action,
                ].join(' ')}
              >
                {toast.action.label}
              </button>
            )}

            {/* Dismiss button */}
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-500 hover:text-slate-300 transition-colors flex-shrink-0 ml-1"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default ToastContainer
