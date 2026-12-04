
import { beforeEach, describe, expect, it, vi } from 'vitest'
import QRCode from 'qrcode'
import {
  generateMessageQRCode,
  serializeMessageEnvelope,
} from '../../src/qr/messageQrGenerator'
import type { MessageEnvelope } from '../../src/messaging/types'

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn(),
  },
}))

const fingerprint = `GS1-${Array(16).fill('ABCD').join(' ')}`

const envelope: MessageEnvelope = {
  type: 'ghostsignal-message',
  version: 1,
  messageId: '123e4567-e89b-12d3-a456-426614174000',
  senderFingerprint: fingerprint,
  recipientFingerprint: fingerprint,
  timestamp: Date.now(),
  priority: 'normal',
  ephemeralPublicKey: {
    kty: 'EC',
    crv: 'P-256',
    x: 'A'.repeat(43),
    y: 'A'.repeat(43),
  },
  salt: 'A'.repeat(43) + '=',
  iv: 'A'.repeat(16),
  ciphertext: 'A'.repeat(22) + '==',
  signature: 'A'.repeat(86) + '==',
}

describe('Message QR generator', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('serializes the complete validated message envelope', () => {
    const result = serializeMessageEnvelope(envelope)

    expect(JSON.parse(result)).toEqual(envelope)
  })

  it('generates a PNG QR code from a valid message envelope', async () => {
    vi.mocked(QRCode.toDataURL).mockResolvedValue(
      'data:image/png;base64,test' as never,
    )

    const result = await generateMessageQRCode(envelope)

    expect(result).toBe('data:image/png;base64,test')
    expect(QRCode.toDataURL).toHaveBeenCalledWith(
      JSON.stringify(envelope),
      expect.objectContaining({
        errorCorrectionLevel: 'M',
        type: 'image/png',
        width: 512,
      }),
    )
  })

  it('rejects an invalid envelope before QR generation', async () => {
    const invalid = {
      ...envelope,
      senderFingerprint: 'invalid-fingerprint',
    }

    await expect(
      generateMessageQRCode(invalid),
    ).rejects.toThrow('Invalid message envelope fields.')

    expect(QRCode.toDataURL).not.toHaveBeenCalled()
  })

  it('reports QR capacity errors clearly', async () => {
    vi.mocked(QRCode.toDataURL).mockRejectedValue(
      new Error('The amount of data is too big to be stored in a QR Code'),
    )

    await expect(
      generateMessageQRCode(envelope),
    ).rejects.toThrow(
      'Message is too large for a single QR code. Reduce the message length.',
    )
  })

  it('reports other QR generation errors', async () => {
    vi.mocked(QRCode.toDataURL).mockRejectedValue(
      new Error('Rendering failed'),
    )

    await expect(
      generateMessageQRCode(envelope),
    ).rejects.toThrow(
      'Unable to generate message QR code: Rendering failed',
    )
  })
})
