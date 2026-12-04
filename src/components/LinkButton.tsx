import { Link } from 'react-router-dom'
import type { LinkProps } from 'react-router-dom'
import { cn } from '../utils/cn'

type LinkButtonProps = LinkProps & { variant?: 'primary' | 'secondary' }

export function LinkButton({ variant = 'primary', className, ...props }: LinkButtonProps) {
  return (
    <Link
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-md px-4 font-mono text-sm font-semibold uppercase tracking-wider',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pager-400',
        variant === 'primary'
          ? 'bg-pager-500 text-ink-950 hover:bg-pager-400'
          : 'border border-ink-600 bg-ink-800 text-ink-50 hover:bg-ink-700',
        className,
      )}
      {...props}
    />
  )
}