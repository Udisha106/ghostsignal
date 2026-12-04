import { Link } from 'react-router-dom'
import { Button, Card, LinkButton, MessageCard, StatusIndicator } from '../components'
import { useContacts } from '../hooks/useContacts'
import { useIdentity } from '../hooks/useIdentity'
import { useMessages } from '../hooks/useMessages'
import { useOnlineStatus } from '../hooks/useOnlineStatus'

export default function Dashboard() {
  const { identity } = useIdentity()
  const { contacts } = useContacts()
  const { messages } = useMessages()
  const online = useOnlineStatus()

  const verified = contacts.filter((c) => c.trust === 'verified')
  const unverifiedCount = contacts.length - verified.length
  const recent = messages.slice(0, 3)
  const canSend = verified.length > 0

  return (
    <div className="space-y-4">
      <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
        Dashboard
      </h1>

      <Card title="Identity">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold">{identity?.displayName}</p>
          <StatusIndicator status="online" label="Identity active" />
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <StatusIndicator
            status={online ? 'online' : 'offline'}
            label={online ? 'Online' : 'Offline'}
          />
          <Link to="/identity" className="text-sm text-pager-400 underline">
            View identity
          </Link>
        </div>
        {!online && (
          <p className="mt-2 text-xs text-ink-400">
            QR messages still work without internet.
          </p>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {canSend ? (
          <LinkButton to="/compose">Send</LinkButton>
        ) : (
          <Button disabled>Send</Button>
        )}
        <LinkButton to="/scan" variant="secondary">
          Scan
        </LinkButton>
      </div>
      {!canSend && (
        <p className="text-xs text-ink-400">
          To send a message, first{' '}
          <Link to="/contacts" className="text-pager-400 underline">
            add and verify a contact
          </Link>
          .
        </p>
      )}

      <Card title="Verified contacts">
        {verified.length === 0 ? (
          <p className="text-sm text-ink-200">
            None yet.
            {unverifiedCount > 0 && ` ${unverifiedCount} waiting for verification.`}
          </p>
        ) : (
          <>
            <p className="font-mono text-xs uppercase tracking-wider text-ink-400">
              {verified.length} verified
              {unverifiedCount > 0 && ` · ${unverifiedCount} unverified`}
            </p>
            <ul className="mt-2 space-y-1">
              {verified.slice(0, 3).map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/contacts/${c.id}`}
                    className="flex min-h-11 items-center justify-between gap-3 text-sm hover:text-pager-400"
                  >
                    <span>{c.displayName}</span>
                    <StatusIndicator status="verified" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-2">
          <Link to="/contacts" className="text-sm text-pager-400 underline">
            All contacts
          </Link>
        </div>
      </Card>

      <section className="space-y-2">
        <h2 className="font-mono text-xs uppercase tracking-wider text-ink-200">
          Recent messages
        </h2>
        {recent.length === 0 ? (
          <Card>
            <p className="text-sm text-ink-200">No messages yet.</p>
          </Card>
        ) : (
          recent.map((m) => (
            <MessageCard
              key={m.id}
              direction={m.direction}
              contactName={m.contactName}
              timestamp={m.timestamp}
              priority={m.priority}
              body={m.body}
              verification={m.verification}
            />
          ))
        )}
        <Link to="/history" className="text-sm text-pager-400 underline">
          Full history
        </Link>
      </section>
    </div>
  )
}