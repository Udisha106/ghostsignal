import { useState } from 'react'
import {
  Button,
  Card,
  Dialog,
  Input,
  MessageCard,
  Navigation,
  Notification,
  QRContainer,
  StatusIndicator,
} from '../components'

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'send', label: 'Send' },
  { id: 'scan', label: 'Scan' },
]
const NOW = Date.now()
function DevPreview() {
  const [name, setName] = useState('')
  const [tab, setTab] = useState('home')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [showNote, setShowNote] = useState(true)
  const showError = name.length > 0 && name.trim().length < 3

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4 sm:p-8">
      <header>
        <h1 className="font-mono text-2xl tracking-widest text-pager-500">
          GHOSTSIGNAL
        </h1>
        <p className="mt-1 font-mono text-xs uppercase tracking-wider text-ink-400">
          Component preview (temporary)
        </p>
      </header>

      <Navigation items={navItems} activeId={tab} onSelect={setTab} />

      {showNote && (
        <Notification
          tone="warning"
          title="Offline"
          onDismiss={() => setShowNote(false)}
        >
          No connection. Messages can still be sent by QR.
        </Notification>
      )}
      <Notification tone="success" title="Saved">
        Contact stored on this device.
      </Notification>

      <Card title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Send</Button>
          <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            Open dialog
          </Button>
          <Button variant="danger">Emergency</Button>
          <Button variant="ghost">Skip</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Card>

      <Card title="Input">
        <Input
          label="Display name"
          placeholder="e.g. Alex"
          hint="Shown to contacts you pair with."
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={showError ? 'Use at least 3 characters.' : undefined}
        />
      </Card>

      <Card title="Status">
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <StatusIndicator status="verified" />
          <StatusIndicator status="unverified" />
          <StatusIndicator status="warning" />
          <StatusIndicator status="error" />
          <StatusIndicator status="online" />
          <StatusIndicator status="offline" />
        </div>
      </Card>

      <MessageCard
        direction="received"
        contactName="Sample Contact"
        timestamp={NOW}
        priority="emergency"
        body="Sample text only. Need help at the north gate."
        verification="verified"
      />
      <MessageCard
        direction="received"
        contactName="Unknown sender"
        timestamp={NOW - 3600000}
        priority="important"
        body="Sample payload that failed validation."
        verification="invalid"
      />
      <MessageCard
        direction="sent"
        contactName="Sample Contact"
        timestamp={NOW - 7200000}
        priority="normal"
        body="Sample sent message."
      />

      <QRContainer
        title="Outgoing message"
        caption="Hold steady while the other device scans."
      />

      <Dialog
        open={dialogOpen}
        title="Confirm trust"
        onClose={() => setDialogOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setDialogOpen(false)}>Confirm</Button>
          </>
        }
      >
        Only confirm if the fingerprints match on both devices.
      </Dialog>
    </main>
  )
}

export default DevPreview