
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

const envelope: MessageEnvelope = {
  type: 'ghostsignal-message',
  version: 1,
  messageId: 'test-message-id',
  senderFingerprint: 'sender-fingerprint',
  recipientFingerprint: 'recipient-fingerprint',
  timestamp: 1796400000000,
  priority: 'normal',
  ephemeralPublicKey: {
    kty: 'EC',
    crv: 'P-256',
    x: 'test-x',
    y: 'test-y',
  },
  salt: 'test-salt',
  iv: 'test-iv',
  ciphertext: 'encrypted-message',
  signature: 'test-signature',
}

describe('Message QR generator', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('serializes the complete message envelope', () => {
    const result = serializeMessageEnvelope(envelope)

    expect(JSON.parse(result)).toEqual(envelope)
  })

  it('generates a PNG QR code from the message envelope', async () => {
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

  it('throws a meaningful error when QR generation fails', async () => {
    vi.mocked(QRCode.toDataURL).mockRejectedValue(
       new Error('QR capacity exceeded') as never,
    )

    await expect(generateMessageQRCode(envelope)).rejects.toThrow(
      'Unable to generate message QR code: QR capacity exceeded',
    )
  })
})
