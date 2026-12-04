import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, MessageCard, Notification } from '../components'
import { useContacts } from '../hooks/useContacts'
import { useMessages } from '../hooks/useMessages'
import { processIncoming } from '../services/incoming'
import { ScannerError, startScanner, stopScanner } from '../services/scanner'
import type { ScanErrorKind } from '../services/scanner'
import type { ProcessResult } from '../types/incoming'
import { rejectReasonText } from '../utils/rejectReasons'

type Phase =
  | 'idle'
  | 'starting'
  | 'scanning'
  | 'processing'
  | 'accepted'
  | 'rejected'
  | 'error'

const errorText: Record<ScanErrorKind, string> = {
  permission_denied:
    'Camera permission was denied. Allow camera access in your browser settings, then try again.',
  no_camera: 'No camera was found on this device.',
  unsupported: 'This browser cannot scan QR codes. Try a recent version of Chrome, Edge or Safari.',
  unknown: 'The scanner could not start. Please try again.',
}

const simulations = [
  { label: 'Valid message', payload: 'MOCK-VALID' },
  { label: 'Bad signature', payload: 'MOCK-INVALID-SIGNATURE' },
  { label: 'Unknown sender', payload: 'MOCK-UNKNOWN-SENDER' },
  { label: 'Unreadable QR', payload: 'MOCK-GARBAGE' },
]

export default function Scan() {
  const navigate = useNavigate()
  const { contacts } = useContacts()
  const { addMessage } = useMessages()

  const [phase, setPhase] = useState<Phase>('idle')
  const [errorKind, setErrorKind] = useState<ScanErrorKind>('unknown')
  const [result, setResult] = useState<ProcessResult | null>(null)

  useEffect(() => {
    return () => {
      stopScanner()
    }
  }, [])

  async function handleStart() {
    setPhase('starting')
    try {
      await startScanner()
      setPhase('scanning')
    } catch (e) {
      setErrorKind(e instanceof ScannerError ? e.kind : 'unknown')
      setPhase('error')
    }
  }

  function handleStop() {
    stopScanner()
    setPhase('idle')
  }

  async function handlePayload(payload: string) {
    stopScanner()
    setPhase('processing')
    try {
      const processed = await processIncoming(payload, contacts)
      if (processed.ok) addMessage(processed.message)
      setResult(processed)
      setPhase(processed.ok ? 'accepted' : 'rejected')
    } catch {
      setErrorKind('unknown')
      setPhase('error')
    }
  }

  function handleSimulateCameraError(kind: ScanErrorKind) {
    stopScanner()
    setErrorKind(kind)
    setPhase('error')
  }

  const heading = (
    <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">Scan QR</h1>
  )

  if (phase === 'accepted' && result?.ok) {
    return (
      <div className="space-y-4">
        {heading}
        <Notification tone="success" title="Message received">
          The security module accepted this message. It is saved in your history.
        </Notification>
        {result.isMock && (
          <Notification tone="warning" title="Mock message">
            Placeholder only. Nothing was decrypted or verified.
          </Notification>
        )}
        <MessageCard
          direction="received"
          contactName={result.message.contactName}
          timestamp={result.message.timestamp}
          priority={result.message.priority}
          body={result.message.body}
          verification={result.message.verification}
        />
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setPhase('idle')}>
            Scan another
          </Button>
          <Button onClick={() => navigate('/history')}>View history</Button>
        </div>
      </div>
    )
  }

  if (phase === 'rejected' && result && !result.ok) {
    return (
      <div className="space-y-4">
        {heading}
        <Notification tone="error" title="Message rejected">
          {rejectReasonText[result.reason]}
        </Notification>
        <Card>
          <p className="text-sm text-ink-200">
            Nothing from this QR code was shown or saved. If you expected a message, ask
            the sender to create a new QR code.
          </p>
        </Card>
        <Button fullWidth onClick={() => setPhase('idle')}>
          Scan again
        </Button>
      </div>
    )
  }

  if (phase === 'error') {
    return (
      <div className="space-y-4">
        {heading}
        <Notification tone="error" title="Scanner problem">
          {errorText[errorKind]}
        </Notification>
        <Button fullWidth onClick={handleStart}>
          Try again
        </Button>
      </div>
    )
  }

  if (phase === 'idle') {
    return (
      <div className="space-y-4">
        {heading}
        <Card title="Receive a message">
          <p className="text-sm text-ink-200">
            Point the camera at the QR code on the sender's screen. The app checks the
            sender and the message before showing anything.
          </p>
          <p className="mt-2 text-xs text-ink-400">
            Your browser will ask for camera permission the first time.
          </p>
        </Card>
        <Button fullWidth onClick={handleStart}>
          Start scanner
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {heading}

      {phase === 'starting' && (
        <Notification tone="info" title="Starting camera">
          Allow camera access if your browser asks.
        </Notification>
      )}
      {phase === 'processing' && (
        <Notification tone="info" title="Checking message">
          Validating the sender and the message.
        </Notification>
      )}

      <div className="mx-auto flex aspect-square w-full max-w-72 items-center justify-center rounded-lg border border-dashed border-ink-600 bg-ink-900 p-4 text-center">
        <span className="font-mono text-xs text-ink-400">
          {phase === 'scanning'
            ? "Camera view rendered by Developer 2's scanner (Milestone 9)"
            : 'Please wait…'}
        </span>
      </div>

      {phase === 'scanning' && (
        <>
          <Button variant="secondary" fullWidth onClick={handleStop}>
            Stop scanner
          </Button>
          <Card title="Development only: simulate a scan">
            <div className="grid grid-cols-2 gap-2">
              {simulations.map((s) => (
                <Button
                  key={s.payload}
                  variant="secondary"
                  onClick={() => handlePayload(s.payload)}
                >
                  {s.label}
                </Button>
              ))}
              <Button
                variant="secondary"
                className="col-span-2"
                onClick={() => handleSimulateCameraError('permission_denied')}
              >
                Camera denied
              </Button>
            </div>
          </Card>
        </>
      )}
    </div>
  )
}