import type { ReactNode } from 'react'
import { cn } from '../utils/cn'

type Tone = 'info' | 'success' | 'warning' | 'error'

type NotificationProps = {
  tone?: Tone
  title?: string
  children: ReactNode
  onDismiss?: () => void
}

const tones: Record<Tone, string> = {
  info: 'border-l-pager-500',
  success: 'border-l-signal-500',
  warning: 'border-l-warn-500',
  error: 'border-l-alert-500',
}

export function Notification({
  tone = 'info',
  title,
  children,
  onDismiss,
}: NotificationProps) {
  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-lg border border-ink-700 border-l-4 bg-ink-900 p-3',
        tones[tone],
      )}
    >
      <div className="flex-1 text-sm">
        {title && (
          <p className="font-mono text-xs uppercase tracking-wider text-ink-50">
            {title}
          </p>
        )}
        <div className="text-ink-200">{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="min-h-8 min-w-8 rounded text-ink-400 hover:text-ink-50 focus-visible:outline-2 focus-visible:outline-pager-400"
        >
          ✕
        </button>
      )}
    </div>
  )
}