import type { Priority, VerificationState } from '../types/ui'
import { cn } from '../utils/cn'
import { StatusIndicator } from './StatusIndicator'
import type { Status } from './StatusIndicator'

type MessageCardProps = {
  direction: 'sent' | 'received'
  contactName: string
  timestamp: number | string
  priority: Priority
  body: string
  verification?: VerificationState
}

const priorityStyles: Record<Priority, { badge: string; edge: string }> = {
  normal: { badge: 'border border-ink-600 text-ink-200', edge: 'border-l-ink-600' },
  important: { badge: 'border border-warn-500 text-warn-500', edge: 'border-l-warn-500' },
  emergency: { badge: 'bg-alert-500 text-ink-950', edge: 'border-l-alert-500' },
}

const verificationMap: Record<VerificationState, { status: Status; label: string }> = {
  verified: { status: 'verified', label: 'Signature verified' },
  unverified: { status: 'unverified', label: 'Unverified' },
  invalid: { status: 'error', label: 'Rejected: invalid' },
}

export function MessageCard({
  direction,
  contactName,
  timestamp,
  priority,
  body,
  verification,
}: MessageCardProps) {
  const p = priorityStyles[priority]
  const v = verification ? verificationMap[verification] : null

  return (
    <article
      className={cn(
        'rounded-lg border border-ink-700 border-l-4 bg-ink-900 p-4',
        p.edge,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-ink-400">
            {direction === 'sent' ? 'To' : 'From'}
          </p>
          <p className="font-semibold">{contactName}</p>
        </div>
        <span
          className={cn(
            'rounded px-2 py-0.5 font-mono text-xs uppercase tracking-wider',
            p.badge,
          )}
        >
          {priority}
        </span>
      </header>
      <p className="mt-3 whitespace-pre-wrap break-words text-ink-50">{body}</p>
      <footer className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <time className="font-mono text-xs text-ink-400">
          {new Date(timestamp).toLocaleString()}
        </time>
        {v && <StatusIndicator status={v.status} label={v.label} />}
      </footer>
    </article>
  )
}