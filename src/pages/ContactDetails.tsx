import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Button,
  Card,
  Dialog,
  LinkButton,
  Notification,
  StatusIndicator,
} from '../components'
import { useContacts } from '../hooks/useContacts'
import { useIdentity } from '../hooks/useIdentity'
import { formatFingerprint } from '../utils/format'

type VerifyState = 'idle' | 'verifying' | 'error'

export default function ContactDetails() {
  const { id } = useParams()
  const { contacts, confirmTrust } = useContacts()
  const { identity } = useIdentity()
  const [open, setOpen] = useState(false)
  const [matched, setMatched] = useState(false)
  const [verifyState, setVerifyState] = useState<VerifyState>('idle')
  const [verifyError, setVerifyError] = useState<string | null>(null)

  const contact = contacts.find((c) => c.id === id)

  if (!contact) {
    return (
      <div className="space-y-4">
        <Card title="Contact not found">
          <p className="text-sm text-ink-200">This contact doesn't exist on this device.</p>
        </Card>
        <LinkButton to="/contacts" variant="secondary">
          Back to contacts
        </LinkButton>
      </div>
    )
  }

  const verified = contact.trust === 'verified'
  const theirs = formatFingerprint(contact.fingerprint)
  const yours = identity ? formatFingerprint(identity.fingerprint) : 'Unavailable'

  function closeDialog() {
    setOpen(false)
    setMatched(false)
    setVerifyState('idle')
    setVerifyError(null)
  }

  async function handleConfirm() {
    if (!matched || !contact || verifyState === 'verifying') return

    setVerifyState('verifying')
    setVerifyError(null)

    try {
      // Pass the actual fingerprint — the backend enforces the match.
      await confirmTrust(contact.id, contact.fingerprint)
      closeDialog()
    } catch (error) {
      setVerifyState('error')
      setVerifyError(
        error instanceof Error ? error.message : 'Verification failed.',
      )
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
          {contact.displayName}
        </h1>
        <StatusIndicator status={verified ? 'verified' : 'unverified'} />
      </div>

      {contact.isMock && (
        <Notification tone="warning" title="Mock contact">
          Placeholder data for development. Not a real key.
        </Notification>
      )}

      {verified ? (
        <Notification tone="success" title="Trusted">
          You confirmed this contact on{' '}
          {contact.verifiedAt ? new Date(contact.verifiedAt).toLocaleString() : 'this device'}.
        </Notification>
      ) : (
        <Notification tone="warning" title="Not verified">
          Do not rely on this contact until you compare fingerprints in person.
        </Notification>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Their fingerprint">
          <p className="break-all font-mono text-sm text-signal-500">{theirs}</p>
        </Card>
        <Card title="Your fingerprint">
          <p className="break-all font-mono text-sm text-signal-500">{yours}</p>
        </Card>
      </div>

      {!verified && (
        <Button fullWidth onClick={() => setOpen(true)}>
          Compare and verify
        </Button>
      )}

      <Dialog
        open={open}
        title="Confirm trust"
        onClose={closeDialog}
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog} disabled={verifyState === 'verifying'}>
              Cancel
            </Button>
            <Button onClick={() => void handleConfirm()} disabled={!matched || verifyState === 'verifying'}>
              {verifyState === 'verifying' ? 'Verifying…' : 'Confirm trust'}
            </Button>
          </>
        }
      >
        <p>
          On <strong>their</strong> device, open their identity page. Their fingerprint
          there must equal the one below, and yours must equal what they see for you.
        </p>
        <p className="mt-3 break-all font-mono text-sm text-signal-500">{theirs}</p>
        <label className="mt-4 flex items-start gap-3 text-sm text-ink-50">
          <input
            type="checkbox"
            checked={matched}
            onChange={(e) => setMatched(e.target.checked)}
            className="mt-0.5 h-5 w-5 accent-pager-500"
          />
          <span>I compared the fingerprints on both devices and they match exactly.</span>
        </label>
        <p className="mt-3 text-xs text-ink-400">
          If they differ in any way, do not confirm. Pair again in person.
        </p>
        {verifyState === 'error' && verifyError && (
          <div className="mt-3">
            <Notification tone="error" title="Verification failed">
              {verifyError}
            </Notification>
          </div>
        )}
      </Dialog>
    </div>
  )
}
