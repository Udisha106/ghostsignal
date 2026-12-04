import type { PublicIdentityKeys } from '../crypto/types'

export type MessagePriority = 'normal' | 'urgent'

/**
 * The signature is ECDSA P-256/SHA-256 over the canonical JSON encoding
 * of every envelope field except `signature`.
 */
export type MessageEnvelope = {
  type: 'ghostsignal-message'
  version: 1
  messageId: string
  senderFingerprint: string
  recipientFingerprint: string
  timestamp: number
  priority: MessagePriority
  ephemeralPublicKey: JsonWebKey
  salt: string
  iv: string
  ciphertext: string
  signature: string
}

export type CreateMessageOptions = {
  contactId: string
  text: string
  priority?: MessagePriority
}

export type ReceivedMessage = {
  envelope: MessageEnvelope
  text: string
}

export type { PublicIdentityKeys }
