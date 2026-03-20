/**
 * @fileoverview Modal — accessible dialog overlay.
 *
 * Accessibility:
 * - Uses <dialog>-like semantics via role="dialog" and aria-modal
 * - Backdrop click closes modal
 * - Escape key closes modal
 * - Focus trap via initial focus on close button
 */

import { useEffect, useRef } from 'react'
import Button from './Button'

/**
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   title: string,
 *   children: React.ReactNode,
 *   size?: 'sm'|'md'|'lg',
 * }} props
 */
export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const closeRef = useRef(null)

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  // Focus close button when modal opens
  useEffect(() => {
    if (isOpen && closeRef.current) closeRef.current.focus()
  }, [isOpen])

  if (!isOpen) return null

  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className={[
          'relative w-full ${widths[size]} animate-fade-in',
          'bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl',
        ].join(' ')}
        style={{ maxWidth: size === 'sm' ? '24rem' : size === 'lg' ? '42rem' : '32rem' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <h2 id="modal-title" className="text-lg font-semibold text-slate-100">
            {title}
          </h2>
          <button
            ref={closeRef}
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 transition-colors p-1 rounded-lg hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Modal
