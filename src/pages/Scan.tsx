import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { IScannerControls } from '@zxing/browser'
import type { ReceivedMessage } from '../messaging/types'
import { Button, Card, MessageCard, Notification } from '../components'
import { useContacts } from '../hooks/useContacts'
import { useMessages } from '../hooks/useMessages'
import { scanMessageQR } from '../services/qrService'
import type { Message } from '../types/message'
import type { Priority } from '../types/ui'
import type { ProcessResult } from '../types/incoming'
import type { MessagePriority } from '../messaging/types'
import { rejectReasonText } from '../utils/rejectReasons'

type Phase =
  | 'idle'
  | 'starting'
  | 'scanning'
  | 'processing'
  | 'accepted'
  | 'rejected'
  | 'error'

export default function Scan() {
  const navigate = useNavigate()
  const { contacts } = useContacts()
  const { addMessage } = useMessages()

  const videoRef = useRef<HTMLVideoElement>(null)
  const controlsRef = useRef<IScannerControls | null>(null)

  const [phase, setPhase] = useState<Phase>('idle')
  const [errorText, setErrorText] = useState<string>('')
  const [result, setResult] = useState<ProcessResult | null>(null)

  // Always stop camera tracks on unmount.
  useEffect(() => {
    return () => {
      controlsRef.current?.stop()
      controlsRef.current = null
    }
  }, [])

  function stopCamera() {
    controlsRef.current?.stop()
    controlsRef.current = null
  }

  function handleStop() {
    stopCamera()
    setPhase('idle')
  }

  async function handleStart() {
    if (!videoRef.current) {
      setErrorText('Camera element not ready. Please try again.')
      setPhase('error')
      return
    }

    setPhase('starting')
    setErrorText('')

    try {
      const controls = await scanMessageQR(
        videoRef.current,
        (received: ReceivedMessage) => {
          // The backend scanner already authenticated, decrypted and stored the
          // message.  Build the frontend Message directly — no second processing.
          stopCamera()
          setPhase('processing')

          const { envelope, text } = received

          const toFrontendPriority = (p: MessagePriority): Priority =>
            p === 'urgent' ? 'important' : 'normal'

          const peer = contacts.find(
            (c) => c.fingerprint === envelope.senderFingerprint,
          )

          const message: Message = {
            id: envelope.messageId,
            direction: 'received',
            contactId: peer?.id ?? null,
            contactName:
              peer?.displayName ?? envelope.senderFingerprint.slice(0, 8),
            timestamp: envelope.timestamp,
            priority: toFrontendPriority(envelope.priority),
            body: text,
            verification: 'verified',
          }

          addMessage(message)

          const processed: ProcessResult = { ok: true, isMock: false, message }
          setResult(processed)
          setPhase('accepted')
        },
        (error) => {
          stopCamera()
          // Classify the error into a user-readable message.
          const msg = error.message
          if (/permission|denied/i.test(msg)) {
            setErrorText(
              'Camera permission was denied. Allow camera access in your browser settings, then try again.',
            )
          } else if (/no camera|not found/i.test(msg)) {
            setErrorText('No camera was found on this device.')
          } else if (/already been processed/i.test(msg)) {
            // This is a known reject reason, not an error.
            const processed: ProcessResult = { ok: false, reason: 'replay', isMock: false }
            setResult(processed)
            setPhase('rejected')
            return
          } else if (/unknown sender|not been verified/i.test(msg)) {
            const processed: ProcessResult = { ok: false, reason: 'unknown_sender', isMock: false }
            setResult(processed)
            setPhase('rejected')
            return
          } else if (/signature/i.test(msg)) {
            const processed: ProcessResult = { ok: false, reason: 'invalid_signature', isMock: false }
            setResult(processed)
            setPhase('rejected')
            return
          } else {
            setErrorText(msg || 'The scanner could not start. Please try again.')
          }
          setPhase('error')
        },
      )

      controlsRef.current = controls
      setPhase('scanning')
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'The scanner could not start.'
      if (/permission|denied/i.test(msg)) {
        setErrorText(
          'Camera permission was denied. Allow camera access in your browser settings, then try again.',
        )
      } else if (/no camera/i.test(msg)) {
        setErrorText('No camera was found on this device.')
      } else {
        setErrorText(msg)
      }
      setPhase('error')
    }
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
          {errorText}
        </Notification>
        <Button fullWidth onClick={() => void handleStart()}>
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
        <Button fullWidth onClick={() => void handleStart()}>
          Start scanner
        </Button>
      </div>
    )
  }

  // starting / scanning / processing phases share this view.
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

      {/* Video element stays mounted so the scanner ref stays valid. */}
      <div
        className={`mx-auto w-full max-w-72 overflow-hidden rounded-lg border border-ink-600 bg-ink-900 ${
          phase === 'scanning' ? 'aspect-auto' : 'aspect-square'
        }`}
      >
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video
          ref={videoRef}
          className={`w-full ${phase === 'scanning' ? 'block' : 'hidden'}`}
          autoPlay
          playsInline
          muted
        />
        {phase !== 'scanning' && (
          <div className="flex h-full items-center justify-center p-4 text-center">
            <span className="font-mono text-xs text-ink-400">Please wait…</span>
          </div>
        )}
      </div>

      {phase === 'scanning' && (
        <Button variant="secondary" fullWidth onClick={handleStop}>
          Stop scanner
        </Button>
      )}
    </div>
  )
}
