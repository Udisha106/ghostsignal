import type { MessageEnvelope, MessagePriority } from './types'
import { base64ToBytes } from './encoding'

export const MAX_MESSAGE_TEXT_LENGTH = 2000
export const MAX_MESSAGE_TEXT_BYTES = 1800
export const MAX_ENVELOPE_LENGTH = 16000
const MAX_FUTURE_SKEW_MS = 5 * 60 * 1000

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFingerprint(value: unknown): value is string {
  return typeof value === 'string' && /^GS1-(?:[A-F0-9]{4} ){15}[A-F0-9]{4}$/.test(value)
}

function validateEphemeralKey(value: unknown): value is JsonWebKey {
  if (!isRecord(value)) return false
  const key = value as JsonWebKey & Record<string, unknown>
  const forbidden = ['d', 'p', 'q', 'dp', 'dq', 'qi', 'oth', 'k']
  return (
    key.kty === 'EC' &&
    key.crv === 'P-256' &&
    typeof key.x === 'string' &&
    /^[A-Za-z0-9_-]{43}$/.test(key.x) &&
    typeof key.y === 'string' &&
    /^[A-Za-z0-9_-]{43}$/.test(key.y) &&
    !forbidden.some((field) => field in key)
  )
}

export function validateMessageEnvelope(
  input: unknown,
): MessageEnvelope {
  if (!isRecord(input)) throw new Error('Invalid message envelope format.')

  const allowedFields = new Set([
    'type', 'version', 'messageId', 'senderFingerprint',
    'recipientFingerprint', 'timestamp', 'priority',
    'ephemeralPublicKey', 'salt', 'iv', 'ciphertext', 'signature',
  ])
  if (Object.keys(input).some((key) => !allowedFields.has(key))) {
    throw new Error('Unexpected field in message envelope.')
  }

  if (
    input.type !== 'ghostsignal-message' ||
    input.version !== 1
  ) {
    throw new Error('Unsupported message type or version.')
  }

  if (
    typeof input.messageId !== 'string' ||
    input.messageId.length < 16 ||
    input.messageId.length > 100 ||
    !isFingerprint(input.senderFingerprint) ||
    !isFingerprint(input.recipientFingerprint) ||
    typeof input.timestamp !== 'number' ||
    !Number.isSafeInteger(input.timestamp) ||
    input.timestamp <= 0 ||
    input.timestamp > Date.now() + MAX_FUTURE_SKEW_MS ||
    (input.priority !== 'normal' && input.priority !== 'urgent') ||
    !validateEphemeralKey(input.ephemeralPublicKey) ||
    typeof input.salt !== 'string' ||
    typeof input.iv !== 'string' ||
    typeof input.ciphertext !== 'string' ||
    typeof input.signature !== 'string'
  ) {
    throw new Error('Invalid message envelope fields.')
  }

  const salt = base64ToBytes(input.salt)
  const iv = base64ToBytes(input.iv)
  const ciphertext = base64ToBytes(input.ciphertext)
  const signature = base64ToBytes(input.signature)

  if (salt.length !== 32) throw new Error('Invalid message salt length.')
  if (iv.length !== 12) throw new Error('Invalid AES-GCM nonce length.')
  if (ciphertext.length < 16 || ciphertext.length > 4096) {
    throw new Error('Invalid message ciphertext length.')
  }
  if (signature.length !== 64) {
    throw new Error('Invalid message signature length.')
  }

  return input as unknown as MessageEnvelope
}

export function validateMessageText(text: string): string {
  if (typeof text !== 'string') {
    throw new Error('Message text must be a string.')
  }

  const normalized = text.trim()

  if (!normalized) {
    throw new Error('Message cannot be empty.')
  }

  if (normalized.length > MAX_MESSAGE_TEXT_LENGTH) {
    throw new Error(
      `Message cannot exceed ${MAX_MESSAGE_TEXT_LENGTH} characters.`,
    )
  }

  const byteLength = new TextEncoder().encode(normalized).length

  if (byteLength > MAX_MESSAGE_TEXT_BYTES) {
    throw new Error(
      `Message cannot exceed ${MAX_MESSAGE_TEXT_BYTES} UTF-8 bytes.`,
    )
  }

  return normalized
}

export function validatePriority(priority: MessagePriority): MessagePriority {
  if (priority !== 'normal' && priority !== 'urgent') {
    throw new Error('Invalid message priority.')
  }
  return priority
}


export function serializeMessageEnvelope(envelope: MessageEnvelope): string {
  const validated = validateMessageEnvelope(envelope)
  const serialized = JSON.stringify(validated)
  if (serialized.length > MAX_ENVELOPE_LENGTH) {
    throw new Error('Message envelope is too large.')
  }
  return serialized
}

export function parseMessageEnvelope(raw: string): MessageEnvelope {
  if (
    typeof raw !== 'string' ||
    raw.length === 0 ||
    raw.length > MAX_ENVELOPE_LENGTH
  ) {
    throw new Error('Invalid message envelope size.')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Message envelope is not valid JSON.')
  }
  return validateMessageEnvelope(parsed)
}
