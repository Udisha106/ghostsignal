
import { describe, expect, it } from 'vitest'

import { generateIdentityKeyPairs } from '../../src/crypto/keyGeneration'
import { exportPublicKeys } from '../../src/crypto/keyExport'
import { createIdentityPayload } from '../../src/pairing/identityPayload'
import { generateIdentityQRCode } from '../../src/qr/qrGenerator'

describe('QR generation', () => {
  it('generates a PNG data URL for an identity payload', async () => {
    const keys = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keys)
    const payload = await createIdentityPayload(publicKeys)

    const qrCode = await generateIdentityQRCode(payload)

    expect(qrCode).toMatch(/^data:image\/png;base64,/)
  })
})
