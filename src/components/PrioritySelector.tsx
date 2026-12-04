import type { Priority } from '../types/ui'
import { cn } from '../utils/cn'

type PrioritySelectorProps = {
  value: Priority
  onChange: (value: Priority) => void
}

const options: Array<{ value: Priority; label: string; hint: string; selected: string }> = [
  { value: 'normal', label: 'Normal', hint: 'Everyday update', selected: 'has-[:checked]:border-ink-200' },
  { value: 'important', label: 'Important', hint: 'Needs attention soon', selected: 'has-[:checked]:border-warn-500' },
  { value: 'emergency', label: 'Emergency', hint: 'Needs help now', selected: 'has-[:checked]:border-alert-500' },
]

export function PrioritySelector({ value, onChange }: PrioritySelectorProps) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 font-mono text-xs uppercase tracking-wider text-ink-200">
        Priority
      </legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'flex min-h-11 cursor-pointer flex-col justify-center rounded-md border border-ink-600 bg-ink-900 px-3 py-2',
              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pager-400',
              'has-[:checked]:bg-ink-800',
              o.selected,
            )}
          >
            <input
              type="radio"
              name="priority"
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            <span className="font-mono text-sm uppercase tracking-wider text-ink-50">
              {o.label}
            </span>
            <span className="text-xs text-ink-400">{o.hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}