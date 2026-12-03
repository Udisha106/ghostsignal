import type { ReactNode } from 'react'
import { cn } from '../utils/cn'

type CardProps = {
  title?: string
  children: ReactNode
  className?: string
}

export function Card({ title, children, className }: CardProps) {
  return (
    <section
      className={cn('rounded-lg border border-ink-700 bg-ink-900 p-4', className)}
    >
      {title && (
        <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-ink-200">
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}