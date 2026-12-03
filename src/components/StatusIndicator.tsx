import { cn } from '../utils/cn'

export type Status = 'verified' | 'unverified' | 'warning' | 'error' | 'online' | 'offline'

type StatusIndicatorProps = {
  status: Status
  label?: string
  className?: string
}

const styles: Record<Status, { dot: string; text: string; defaultLabel: string }> = {
  verified: { dot: 'bg-signal-500', text: 'text-signal-500', defaultLabel: 'Verified' },
  online: { dot: 'bg-signal-500', text: 'text-signal-500', defaultLabel: 'Online' },
  unverified: { dot: 'bg-warn-500', text: 'text-warn-500', defaultLabel: 'Unverified' },
  warning: { dot: 'bg-warn-500', text: 'text-warn-500', defaultLabel: 'Warning' },
  error: { dot: 'bg-alert-500', text: 'text-alert-500', defaultLabel: 'Error' },
  offline: { dot: 'bg-ink-400', text: 'text-ink-200', defaultLabel: 'Offline' },
}

export function StatusIndicator({ status, label, className }: StatusIndicatorProps) {
  const s = styles[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider',
        s.text,
        className,
      )}
    >
      <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', s.dot)} />
      {label ?? s.defaultLabel}
    </span>
  )
}