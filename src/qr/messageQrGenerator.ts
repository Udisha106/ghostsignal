
import QRCode from 'qrcode'
import type { MessageEnvelope } from '../messaging/types'

/**
 * Serializes an encrypted message envelope for QR transfer.
 */
export function serializeMessageEnvelope(
  envelope: MessageEnvelope,
): string {
  return JSON.stringify(envelope)
}

/**
 * Generates a PNG QR code containing the encrypted message envelope.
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
    throw new Error(
      `Unable to generate message QR code: ${
        error instanceof Error ? error.message : String(error)
      }`,
    )
  }
}
