import type { Contact } from '../types/contact'
import type { ProcessResult, RejectReason } from '../types/incoming'
import type { Priority } from '../types/ui'
import type { MessagePriority } from '../messaging/types'
import { processIncomingMessage } from './messagingService'

/**
 * Maps backend MessagePriority to the frontend Priority used by Message and
 * MessageCard.  Backend 'urgent' maps to 'important' so the frontend labels
 * remain unchanged.
 */
function toFrontendPriority(priority: MessagePriority): Priority {
  switch (priority) {
    case 'normal':
      return 'normal'
    case 'urgent':
      return 'important'
  }
}

/**
 * Maps a backend error message to a frontend RejectReason.
 */
function classifyError(message: string): RejectReason {
  if (/unknown sender|not been verified/i.test(message)) return 'unknown_sender'
  if (/signature/i.test(message)) return 'invalid_signature'
  if (/already been processed/i.test(message)) return 'replay'
  return 'malformed'
}

/**
 * Passes the scanned payload to the backend for full validation, authentication,
 * signature verification, recipient check, replay protection and decryption.
 * Displays plaintext only after the backend reports success.
 */
export async function processIncoming(
  payload: string,
  contacts: Contact[],
): Promise<ProcessResult> {
  try {
    const received = await processIncomingMessage(payload)

    const { envelope, text } = received
    const sender = contacts.find(
      (c) => c.fingerprint === envelope.senderFingerprint,
    )

    return {
      ok: true,
      isMock: false,
      message: {
        id: envelope.messageId,
        direction: 'received',
        contactId: sender?.id ?? null,
        contactName: sender?.displayName ?? envelope.senderFingerprint.slice(0, 8),
        timestamp: envelope.timestamp,
        priority: toFrontendPriority(envelope.priority),
        body: text,
        verification: 'verified',
      },
    }
  } catch (error) {
    const reason = classifyError(
      error instanceof Error ? error.message : String(error),
    )
    return { ok: false, reason, isMock: false }
  }
}
