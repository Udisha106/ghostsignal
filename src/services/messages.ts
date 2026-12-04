import type { Contact } from '../types/contact'
import type { OutgoingMessage } from '../types/outgoing'
import type { Priority } from '../types/ui'
import type { MessagePriority } from '../messaging/types'
import {
  createOutgoingMessage as backendCreateOutgoingMessage,
} from './messagingService'
import { serializeMessageEnvelope } from '../qr/messageQrGenerator'

/**
 * Maps the frontend priority (normal / important / emergency) to the backend
 * priority (normal / urgent).  The UI options are intentionally preserved.
 */
function toBackendPriority(priority: Priority): MessagePriority {
  switch (priority) {
    case 'normal':
      return 'normal'
    case 'important':
    case 'emergency':
      return 'urgent'
  }
}

/**
 * Encrypts, signs and stores an outgoing message.
 * Returns an OutgoingMessage whose qrPayload is the serialized envelope
 * ready for QR generation.
 */
export async function createOutgoingMessage(
  contact: Contact,
  text: string,
  priority: Priority,
): Promise<OutgoingMessage> {
  const envelope = await backendCreateOutgoingMessage(
    contact.id,
    text,
    toBackendPriority(priority),
  )

  return {
    qrPayload: serializeMessageEnvelope(envelope),
    isMock: false,
    // Attach envelope for QR image generation in the UI.
    envelope,
  }
}
