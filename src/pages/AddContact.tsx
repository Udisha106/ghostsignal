import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Notification, QRContainer } from '../components'
import { useContacts } from '../hooks/useContacts'
import { useIdentity } from '../hooks/useIdentity'
import { importContact } from '../services/contacts'

type Phase = 'idle' | 'importing' | 'error'

export default function AddContact() {
  const navigate = useNavigate()
  const { identity } = useIdentity()
  const { addContact } = useContacts()
  const [phase, setPhase] = useState<Phase>('idle')

  async function handleSimulatedScan() {
    setPhase('importing')
    try {
      const contact = await importContact()
      addContact(contact)
      navigate(`/contacts/${contact.id}`)
    } catch {
      setPhase('error')
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
        Add contact
      </h1>

      <Notification tone="info" title="Pair in person">
        New contacts are always unverified until you compare fingerprints and confirm.
      </Notification>

      <QRContainer
        title="1. Show your pairing QR"
        placeholder="Rendered by Developer 2's QR module (Milestone 9)"
        caption={`Let your contact scan this. You are ${identity?.displayName ?? 'unknown'}.`}
      />

      <Card title="2. Scan their pairing QR">
        <p className="text-sm text-ink-200">
          The camera scanner is provided by Developer 2 (Milestone 9). Until then, use
          the mock button to test the rest of the flow.
        </p>
        {phase === 'error' && (
          <div className="mt-3">
            <Notification tone="error" title="Could not import contact">
              Please try scanning again.
            </Notification>
          </div>
        )}
        <div className="mt-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={handleSimulatedScan}
            disabled={phase === 'importing'}
          >
            {phase === 'importing' ? 'Importing…' : 'Simulate scan (mock)'}
          </Button>
        </div>
      </Card>
    </div>
  )
}