/**
 * @fileoverview Badge — category color tag.
 */

import { CATEGORY_COLORS } from '../../utils/constants'

/**
 * @param {{
 *   category: import('../../types').ExpenseCategory,
 *   size?: 'sm'|'md',
 *   className?: string,
 * }} props
 */
export function Badge({ category, size = 'md', className = '' }) {
  const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS['Others']
  const sizes  = { sm: 'text-xs px-2 py-0.5', md: 'text-xs px-2.5 py-1' }

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${colors.bg} ${colors.text} ${sizes[size]} ${className}`}
    >
      {category}
    </span>
  )
}

export default Badge
