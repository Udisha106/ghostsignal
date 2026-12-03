import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../utils/cn'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-pager-500 text-ink-950 hover:bg-pager-400',
  secondary: 'border border-ink-600 bg-ink-800 text-ink-50 hover:bg-ink-700',
  danger: 'bg-alert-500 text-ink-950 hover:opacity-90',
  ghost: 'text-pager-400 hover:bg-ink-800',
}

export function Button({
  variant = 'primary',
  fullWidth = false,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-md px-4 font-mono text-sm font-semibold uppercase tracking-wider transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pager-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    />
  )
}