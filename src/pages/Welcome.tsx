import { Link, Navigate } from 'react-router-dom'
import { Card } from '../components'
import { useIdentity } from '../hooks/useIdentity'

const steps = [
  'Create a local identity on this device.',
  'Pair with a contact by exchanging identity QR codes.',
  'Compare safety fingerprints and confirm trust.',
  'Send short, private messages as QR codes.',
]

export default function Welcome() {
  const { identity } = useIdentity()
  if (identity) return <Navigate to="/dashboard" replace />

  return (
    <div className="space-y-4">
      <Card title="Emergency messages by QR">
        <p className="text-sm text-ink-200">
          GhostSignal passes short, authenticated messages between nearby devices
          using QR codes. No internet is needed for the transfer itself.
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-ink-200">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </Card>

      <Card title="Before you start">
        <p className="text-sm text-ink-200">
          Load or install the app once while online. After that, the app can open
          offline. You and your contact must both finish setup and pairing first.
        </p>
        <p className="mt-2 text-xs text-ink-400">
          This is an experimental protocol and has not been independently audited.
        </p>
      </Card>

      <Link
        to="/create-identity"
        className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-pager-500 px-4 font-mono text-sm font-semibold uppercase tracking-wider text-ink-950 hover:bg-pager-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pager-400"
      >
        Create identity
      </Link>
    </div>
  )
}