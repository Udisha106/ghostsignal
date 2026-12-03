import { cn } from '../utils/cn'

export type NavItem = { id: string; label: string }

type NavigationProps = {
  items: NavItem[]
  activeId: string
  onSelect: (id: string) => void
}

export function Navigation({ items, activeId, onSelect }: NavigationProps) {
  return (
    <nav
      aria-label="Main"
      className="flex gap-1 rounded-lg border border-ink-700 bg-ink-900 p-1"
    >
      {items.map((item) => {
        const active = item.id === activeId
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelect(item.id)}
            className={cn(
              'min-h-11 flex-1 rounded-md px-2 font-mono text-xs uppercase tracking-wider transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pager-400',
              active
                ? 'bg-ink-700 text-pager-400'
                : 'text-ink-200 hover:bg-ink-800',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </nav>
  )
}