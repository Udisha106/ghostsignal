import { useState } from 'react'
import { Button, Card, Input, StatusIndicator } from './components'

function App() {
  const [name, setName] = useState('')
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

      <Card title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Send</Button>
          <Button variant="secondary">Cancel</Button>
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
    </main>
  )
}

export default App