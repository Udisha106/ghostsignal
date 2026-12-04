import { Link } from 'react-router-dom'
import { Card, LinkButton, StatusIndicator } from '../components'
import { useContacts } from '../hooks/useContacts'

export default function Contacts() {
  const { contacts } = useContacts()
  const verified = contacts.filter((c) => c.trust === 'verified').length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
          Contacts
        </h1>
        <LinkButton to="/contacts/add">Add contact</LinkButton>
      </div>

      {contacts.length === 0 ? (
        <Card>
          <p className="text-sm text-ink-200">
            No contacts yet. Add one by pairing in person, then compare fingerprints
            before trusting them.
          </p>
        </Card>
      ) : (
        <>
          <p className="font-mono text-xs uppercase tracking-wider text-ink-400">
            {verified} verified · {contacts.length - verified} unverified
          </p>
          <ul className="space-y-2">
            {contacts.map((c) => (
              <li key={c.id}>
                <Link
                  to={`/contacts/${c.id}`}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-ink-700 bg-ink-900 p-4 hover:bg-ink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pager-400"
                >
                  <span className="font-semibold">{c.displayName}</span>
                  <StatusIndicator
                    status={c.trust === 'verified' ? 'verified' : 'unverified'}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}