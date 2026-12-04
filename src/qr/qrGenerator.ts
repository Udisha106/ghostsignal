
import QRCode from 'qrcode'
import type { IdentityPayload } from '../pairing/identityPayload'
import { serializeIdentityPayload } from '../pairing/identityPayload'

/**
 * Generates a PNG QR code as a data URL from a public identity payload.
 */
export async function generateIdentityQRCode(
  payload: IdentityPayload,
): Promise<string> {
  const serialized = serializeIdentityPayload(payload)

  return QRCode.toDataURL(serialized, {
    errorCorrectionLevel: 'M',
    type: 'image/png',
    width: 320,
    margin: 2,
  })
}
