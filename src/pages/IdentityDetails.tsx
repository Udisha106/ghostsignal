import { useState } from 'react'
import { Button, Card, Notification, QRContainer, StatusIndicator } from '../components'
import { useIdentity } from '../hooks/useIdentity'
import { formatFingerprint } from '../utils/format'

export default function IdentityDetails() {
  const { identity } = useIdentity()
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')

  if (!identity) return null

  async function copyFingerprint() {
    try {
      await navigator.clipboard.writeText(formatFingerprint(identity!.fingerprint))
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
        Your identity
      </h1>

      {identity.isMock && (
        <Notification tone="warning" title="Mock identity">
          Placeholder data for development. Not a real key.
        </Notification>
      )}

      <Card>
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold">{identity.displayName}</p>
          <StatusIndicator status="online" label="Identity active" />
        </div>
        <p className="mt-1 font-mono text-xs text-ink-400">
          Created {new Date(identity.createdAt).toLocaleString()}
        </p>
      </Card>

      <Card title="Safety fingerprint">
        <p className="break-all font-mono text-sm text-signal-500">
          {formatFingerprint(identity.fingerprint)}
        </p>
        <p className="mt-2 text-xs text-ink-400">
          Compare this with your contact in person before trusting them.
        </p>
        <div className="mt-3 flex items-center gap-3">
          <Button variant="secondary" onClick={copyFingerprint}>
            Copy fingerprint
          </Button>
          <span role="status" className="font-mono text-xs text-ink-200">
            {copyState === 'copied' && 'Copied'}
            {copyState === 'failed' && 'Copy not available here'}
          </span>
        </div>
      </Card>

      <QRContainer
        title="Public identity QR"
        placeholder="Rendered by Developer 2's QR module (Milestone 9)"
        caption="Share this with a contact so they can pair with you."
      />
    </div>
  )
}