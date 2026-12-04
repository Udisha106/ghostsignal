import { useState } from 'react'
import { Card, LinkButton, MessageCard } from '../components'
import { useMessages } from '../hooks/useMessages'
import { filterMessages } from '../utils/messageFilter'
import type { HistoryFilter } from '../utils/messageFilter'
import { cn } from '../utils/cn'

const filters: Array<{ id: HistoryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'sent', label: 'Sent' },
  { id: 'received', label: 'Received' },
]

export default function History() {
  const { messages } = useMessages()
  const [filter, setFilter] = useState<HistoryFilter>('all')
  const shown = filterMessages(messages, filter)

  return (
    <div className="space-y-4">
      <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
        Message history
      </h1>

      <div role="group" aria-label="Filter messages" className="flex gap-2">
        {filters.map((f) => {
          const count = filterMessages(messages, f.id).length
          const active = filter === f.id
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.id)}
              className={cn(
                'min-h-11 flex-1 rounded-md border px-2 font-mono text-xs uppercase tracking-wider',
                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pager-400',
                active
                  ? 'border-pager-500 bg-ink-800 text-pager-400'
                  : 'border-ink-600 bg-ink-900 text-ink-200 hover:bg-ink-800',
              )}
            >
              {f.label} ({count})
            </button>
          )
        })}
      </div>

      {shown.length === 0 ? (
        <Card>
          <p className="text-sm text-ink-200">
            {messages.length === 0
              ? 'No messages yet. Sent and received messages appear here.'
              : 'No messages in this view.'}
          </p>
          {messages.length === 0 && (
            <div className="mt-3 flex gap-3">
              <LinkButton to="/compose">Send</LinkButton>
              <LinkButton to="/scan" variant="secondary">
                Scan
              </LinkButton>
            </div>
          )}
        </Card>
      ) : (
        <ul className="space-y-3">
          {shown.map((m) => (
            <li key={m.id}>
              <MessageCard
                direction={m.direction}
                contactName={m.contactName}
                timestamp={m.timestamp}
                priority={m.priority}
                body={m.body}
                verification={m.verification}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}