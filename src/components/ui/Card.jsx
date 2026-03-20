/**
 * @fileoverview Card — themed container with dark/light mode support.
 */

/**
 * @param {{
 *   className?: string,
 *   padding?: boolean,
 *   children: React.ReactNode,
 *   [key: string]: any,
 * }} props
 */
export function Card({ className = '', padding = true, children, ...rest }) {
  return (
    <div
      className={[
        'rounded-xl border bg-white dark:bg-slate-800/60',
        'border-slate-200 dark:border-slate-700/50',
        'shadow-sm dark:shadow-none',
        'backdrop-blur-sm',
        padding ? 'p-5' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </div>
  )
}

export default Card
