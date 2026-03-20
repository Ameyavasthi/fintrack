/**
 * @fileoverview Button — reusable button with variants.
 *
 * Variants: primary | secondary | danger | ghost
 * Sizes:    sm | md | lg
 * Supports: loading state, disabled, icon-only
 */

/**
 * @param {{
 *   variant?: 'primary'|'secondary'|'danger'|'ghost',
 *   size?: 'sm'|'md'|'lg',
 *   loading?: boolean,
 *   disabled?: boolean,
 *   className?: string,
 *   children: React.ReactNode,
 *   [key: string]: any,
 * }} props
 */
export function Button({
  variant   = 'primary',
  size      = 'md',
  loading   = false,
  disabled  = false,
  className = '',
  children,
  ...rest
}) {
  const base = [
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg',
    'transition-all duration-150 focus-visible:outline-none focus-visible:ring-2',
    'focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900',
    'disabled:opacity-50 disabled:pointer-events-none',
  ].join(' ')

  const variants = {
    primary:   'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-sm shadow-indigo-500/20',
    secondary: 'bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700',
    danger:    'bg-rose-600  hover:bg-rose-500  active:bg-rose-700  text-white shadow-sm shadow-rose-500/20',
    ghost:     'bg-transparent hover:bg-slate-800 text-slate-400 hover:text-slate-100',
  }

  const sizes = {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-base px-5 py-2.5',
  }

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      )}
      {children}
    </button>
  )
}

export default Button
