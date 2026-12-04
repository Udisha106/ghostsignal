import { useState } from 'react'

import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Card,
  LinkButton,
  MessageCard,
  Notification,
  PrioritySelector,
  QRContainer,
} from '../components'
import { useContacts } from '../hooks/useContacts'
import { useMessages } from '../hooks/useMessages'
import { createOutgoingMessage } from '../services/messages'
import { createMessageQR } from '../services/qrService'
import type { OutgoingMessage } from '../types/outgoing'
import type { Priority } from '../types/ui'
import { MAX_MESSAGE_LENGTH, validateCompose } from '../utils/messageRules'
import { currentTime } from '../utils/time'

type Step = 'form' | 'preview' | 'creating' | 'done'

export default function Compose() {
  const navigate = useNavigate()
  const { contacts } = useContacts()
  const { addMessage } = useMessages()

  const [step, setStep] = useState<Step>('form')
  const [recipientId, setRecipientId] = useState('')
  const [text, setText] = useState('')
  const [priority, setPriority] = useState<Priority>('normal')
  const [error, setError] = useState('')
  const [previewTime, setPreviewTime] = useState(0)
  const [outgoing, setOutgoing] = useState<OutgoingMessage | null>(null)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)

  const verified = contacts.filter((c) => c.trust === 'verified')
  const recipient = verified.find((c) => c.id === recipientId)
  const length = text.trim().length
  const overLimit = length > MAX_MESSAGE_LENGTH

  function reset() {
    setStep('form')
    setRecipientId('')
    setText('')
    setPriority('normal')
    setError('')
    setOutgoing(null)
    setQrDataUrl(null)
  }

  function handleReview(e: FormEvent) {
    e.preventDefault()
    const problem = validateCompose(
      { recipientId, text },
      verified.map((c) => c.id),
    )
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    setPreviewTime(currentTime())
    setStep('preview')
  }

  async function handleCreate() {
    if (!recipient) return
    setError('')
    setStep('creating')
    try {
      const created = await createOutgoingMessage(recipient, text.trim(), priority)

      // Generate the QR image from the real envelope if available.
      let dataUrl: string | null = null
      if (created.envelope) {
        try {
          dataUrl = await createMessageQR(created.envelope)
        } catch (qrError) {
          // QR generation failure is surfaced to the user, but we still record
          // the message because the backend already stored it.
          setError(
            qrError instanceof Error ? qrError.message : 'Could not generate QR code.',
          )
        }
      }

      // Add message to context using the real backend data.
      const msgTimestamp = created.envelope?.timestamp ?? currentTime()
      const msgId = created.envelope?.messageId ?? crypto.randomUUID()

      addMessage({
        id: msgId,
        direction: 'sent',
        contactId: recipient.id,
        contactName: recipient.displayName,
        timestamp: msgTimestamp,
        priority,
        body: text.trim(),
      })

      setOutgoing(created)
      setQrDataUrl(dataUrl)
      setStep('done')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create the message. Please try again.',
      )
      setStep('preview')
    }
  }

  const heading = (
    <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
      Compose message
    </h1>
  )

  if (verified.length === 0) {
    return (
      <div className="space-y-4">
        {heading}
        <Notification tone="warning" title="No verified contacts">
          You can only send to contacts whose fingerprints you have confirmed.
        </Notification>
        <LinkButton to="/contacts">Go to contacts</LinkButton>
      </div>
    )
  }

  if (step === 'done' && recipient && outgoing) {
    return (
      <div className="space-y-4">
        {heading}
        <Notification tone="success" title="Message ready">
          Let {recipient.displayName} scan the QR code below.
        </Notification>
        {outgoing.isMock && (
          <Notification tone="warning" title="Mock message">
            Placeholder only. Not encrypted or signed.
          </Notification>
        )}
        {error && (
          <Notification tone="error" title="QR generation failed">
            {error}
          </Notification>
        )}
        <QRContainer
          title={`For ${recipient.displayName}`}
          caption="Hold steady while the other device scans."
        >
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Encrypted message QR code"
              className="h-full w-full object-contain"
            />
          ) : !outgoing.isMock ? (
            <span className="text-center font-mono text-xs text-red-500">
              QR unavailable
            </span>
          ) : undefined}
        </QRContainer>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={reset}>
            Send another
          </Button>
          <Button onClick={() => navigate('/dashboard')}>Done</Button>
        </div>
      </div>
    )
  }

  if ((step === 'preview' || step === 'creating') && recipient) {
    return (
      <div className="space-y-4">
        {heading}
        <Notification tone="info" title="Preview">
          Nothing has been sent yet. The security module encrypts and signs the message
          when you create the QR.
        </Notification>
        <MessageCard
          direction="sent"
          contactName={recipient.displayName}
          timestamp={previewTime}
          priority={priority}
          body={text.trim()}
        />
        {error && (
          <Notification tone="error" title="Something went wrong">
            {error}
          </Notification>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => setStep('form')} disabled={step === 'creating'}>
            Edit
          </Button>
          <Button onClick={() => void handleCreate()} disabled={step === 'creating'}>
            {step === 'creating' ? 'Creating…' : 'Create QR'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleReview} className="space-y-4" noValidate>
      {heading}
      <Card>
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="recipient"
              className="font-mono text-xs uppercase tracking-wider text-ink-200"
            >
              Recipient
            </label>
            <select
              id="recipient"
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="min-h-11 rounded-md border border-ink-600 bg-ink-900 px-3 text-ink-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pager-400"
            >
              <option value="">Choose a verified contact</option>
              {verified.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.displayName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="message"
              className="font-mono text-xs uppercase tracking-wider text-ink-200"
            >
              Message
            </label>
            <textarea
              id="message"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Keep it short and clear"
              className="rounded-md border border-ink-600 bg-ink-900 px-3 py-2 text-ink-50 placeholder:text-ink-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-pager-400"
            />
            <p
              className={`text-right font-mono text-xs ${overLimit ? 'text-alert-500' : 'text-ink-400'}`}
            >
              {length}/{MAX_MESSAGE_LENGTH}
            </p>
          </div>

          <PrioritySelector value={priority} onChange={setPriority} />
          {priority === 'emergency' && (
            <p className="text-xs text-ink-400">Use Emergency only when help is needed now.</p>
          )}
        </div>
      </Card>

      {error && (
        <Notification tone="error" title="Check your message">
          {error}
        </Notification>
      )}

      <Button type="submit" fullWidth>
        Preview
      </Button>
    </form>
  )
}
