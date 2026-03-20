/**
 * @fileoverview EmptyState — reusable empty page/section placeholder.
 *
 * Used on every page when there's no data to display.
 * Keeps "no data" UX consistent throughout the app.
 */

import Button from './Button'

/**
 * @param {{
 *   icon?: string,
 *   title: string,
 *   description?: string,
 *   actionLabel?: string,
 *   onAction?: () => void,
 *   className?: string,
 * }} props
 */
export function EmptyState({
  icon        = '📭',
  title,
  description = '',
  actionLabel,
  onAction,
  className   = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 text-center ${className}`}>
      <span className="text-5xl mb-4 select-none" role="img" aria-hidden="true">
        {icon}
      </span>
      <h3 className="text-lg font-semibold text-slate-300 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 max-w-sm mb-5">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary" size="md">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export default EmptyState
