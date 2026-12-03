import type { ReactNode } from 'react'
import { Card } from './Card'

type PagePlaceholderProps = {
  title: string
  milestone: string
  children?: ReactNode
}

export function PagePlaceholder({ title, milestone, children }: PagePlaceholderProps) {
  return (
    <div className="space-y-4">
      <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
        {title}
      </h1>
      <Card>
        <p className="font-mono text-xs uppercase tracking-wider text-ink-400">
          Placeholder · built in {milestone}
        </p>
        <div className="mt-2 text-sm text-ink-200">{children}</div>
      </Card>
    </div>
  )
}