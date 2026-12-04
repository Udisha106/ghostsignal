import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Input, Notification } from '../components'
import { useIdentity } from '../hooks/useIdentity'
import { createIdentity } from '../services/identity'
import { formatFingerprint } from '../utils/format'

type Phase = 'idle' | 'creating' | 'success' | 'error'

export default function CreateIdentity() {
  const navigate = useNavigate()
  const { identity, setIdentity } = useIdentity()
  const [name, setName] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [message, setMessage] = useState('')

  const trimmed = name.trim()
  const nameError =
    name.length > 0 && (trimmed.length < 2 || trimmed.length > 32)
      ? 'Use 2 to 32 characters.'
      : undefined

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (trimmed.length < 2 || trimmed.length > 32) {
      setMessage('Enter a display name of 2 to 32 characters.')
      setPhase('error')
      return
    }
    setPhase('creating')
    try {
      const created = await createIdentity(trimmed)
      setIdentity(created)
      setPhase('success')
    } catch {
      setMessage('Could not create the identity. Please try again.')
      setPhase('error')
    }
  }

  if (phase === 'success' && identity) {
    return (
      <div className="space-y-4">
        <Notification tone="success" title="Identity created">
          Stored on this device only.
        </Notification>
        {identity.isMock && (
          <Notification tone="warning" title="Mock identity">
            Placeholder data for development. Not a real key.
          </Notification>
        )}
        <Card title="Your fingerprint">
          <p className="break-all font-mono text-sm text-signal-500">
            {formatFingerprint(identity.fingerprint)}
          </p>
        </Card>
        <Button fullWidth onClick={() => navigate('/identity')}>
          View identity
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Card title="Create identity">
        <Input
          label="Display name"
          placeholder="e.g. Alex"
          hint="Contacts see this name. Stays on your device."
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (phase === 'error') setPhase('idle')
          }}
          error={nameError}
          maxLength={40}
          autoComplete="off"
          disabled={phase === 'creating'}
        />
      </Card>

      {phase === 'error' && (
        <Notification tone="error" title="Something went wrong">
          {message}
        </Notification>
      )}

      <Button type="submit" fullWidth disabled={phase === 'creating'}>
        {phase === 'creating' ? 'Creating…' : 'Create identity'}
      </Button>
    </form>
  )
}