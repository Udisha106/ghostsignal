import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'
import { cn } from '../utils/cn'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  hint?: string
  error?: string
}

export function Input({ label, hint, error, className, id, ...props }: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`
  const message = error ?? hint

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="font-mono text-xs uppercase tracking-wider text-ink-200"
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          'min-h-11 rounded-md border bg-ink-900 px-3 text-ink-50 placeholder:text-ink-400',
          'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pager-400',
          error ? 'border-alert-500' : 'border-ink-600',
          className,
        )}
        {...props}
      />
      {message && (
        <p
          id={messageId}
          className={cn('text-xs', error ? 'text-alert-500' : 'text-ink-400')}
        >
          {message}
        </p>
      )}
    </div>
  )
}