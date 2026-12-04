
import type { MessageEnvelope } from './types'

/**
 * Recursively sorts object keys so both peers sign identical bytes.
 */
function sortRecursively(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortRecursively)
  }

  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>

    return Object.fromEntries(
      Object.keys(record)
        .sort()
        .map((key) => [key, sortRecursively(record[key])]),
    )
  }

  return value
}

export function canonicalize(value: unknown): string {
  return JSON.stringify(sortRecursively(value))
}

/**
 * Creates the deterministic payload used for ECDSA signing.
 * Every envelope field except the signature is included.
 */
export function envelopeSigningPayload(
  envelope: Omit<MessageEnvelope, 'signature'> | MessageEnvelope,
): string {
  const { signature: _signature, ...unsigned } =
    envelope as MessageEnvelope

  return canonicalize(unsigned)
}

/**
 * Creates AES-GCM Additional Authenticated Data.
 *
 * IMPORTANT:
 * Only these metadata fields are included.
 * Ciphertext, signature, IV, salt and ephemeral public key
 * are deliberately excluded.
 *
 * This guarantees that encryption and decryption use
 * exactly the same authenticated data.
 */
export function messageAdditionalData(
  envelope: Pick<
    MessageEnvelope,
    | 'type'
    | 'version'
    | 'messageId'
    | 'senderFingerprint'
    | 'recipientFingerprint'
    | 'timestamp'
    | 'priority'
  >,
): Uint8Array {
  const metadata = {
    type: envelope.type,
    version: envelope.version,
    messageId: envelope.messageId,
    senderFingerprint: envelope.senderFingerprint,
    recipientFingerprint: envelope.recipientFingerprint,
    timestamp: envelope.timestamp,
    priority: envelope.priority,
  }

  return new TextEncoder().encode(canonicalize(metadata))
}
