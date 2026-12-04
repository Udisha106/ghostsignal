
import QRCode from 'qrcode'
import type { MessageEnvelope } from '../messaging/types'
import {
  serializeMessageEnvelope as serializeValidatedEnvelope,
} from '../messaging/validation'

/**
 * Serializes and validates an encrypted message envelope.
 */
export function serializeMessageEnvelope(
  envelope: MessageEnvelope,
): string {
  return serializeValidatedEnvelope(envelope)
}

/**
 * Generates a PNG QR code containing the validated message envelope.
 */
export async function generateMessageQRCode(
  envelope: MessageEnvelope,
): Promise<string> {
  const serialized = serializeMessageEnvelope(envelope)

  try {
    return await QRCode.toDataURL(serialized, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      width: 512,
      margin: 2,
    })
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : String(error)

    if (/too big|capacity|overflow/i.test(reason)) {
      throw new Error(
        'Message is too large for a single QR code. Reduce the message length.',
      )
    }

    throw new Error(`Unable to generate message QR code: ${reason}`)
  }
}
