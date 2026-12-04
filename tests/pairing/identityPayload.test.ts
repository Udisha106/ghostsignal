
import { describe, expect, it } from 'vitest'

import { generateIdentityKeyPairs } from '../../src/crypto/keyGeneration'
import { exportPublicKeys } from '../../src/crypto/keyExport'
import {
  createIdentityPayload,
  serializeIdentityPayload,
  parseIdentityPayload,
} from '../../src/pairing/identityPayload'

describe('Identity payload', () => {
  it('creates a valid public identity payload', async () => {
    const keys = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keys)

    const payload = await createIdentityPayload(publicKeys)

    expect(payload.type).toBe('ghostsignal-identity')
    expect(payload.version).toBe(1)
    expect(payload.fingerprint).toBeTruthy()
    expect(payload.publicKeys).toEqual(publicKeys)
  })

  it('serializes and parses an identity payload', async () => {
    const keys = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keys)

    const payload = await createIdentityPayload(publicKeys)
    const serialized = serializeIdentityPayload(payload)
    const parsed = await parseIdentityPayload(serialized)

    expect(parsed).toEqual(payload)
  })

  it('rejects invalid JSON', async () => {
    await expect(
      parseIdentityPayload('not-json'),
    ).rejects.toThrow('Identity payload is not valid JSON.')
  })

  it('rejects an unsupported version', async () => {
    const raw = JSON.stringify({
      type: 'ghostsignal-identity',
      version: 99,
      publicKeys: {},
      fingerprint: 'anything',
    })

    await expect(
      parseIdentityPayload(raw),
    ).rejects.toThrow('Unsupported identity payload type or version.')
  })

  it('rejects a modified fingerprint', async () => {
    const keys = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keys)

    const payload = await createIdentityPayload(publicKeys)

    const tamperedPayload = {
      ...payload,
      fingerprint: 'GS1-0000',
    }

    await expect(
      parseIdentityPayload(JSON.stringify(tamperedPayload)),
    ).rejects.toThrow(
      'Identity fingerprint does not match the public keys.',
    )
  })

  it('rejects private key material in the payload', async () => {
    const keys = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keys)

    const payload = await createIdentityPayload(publicKeys)

    const tamperedPayload = JSON.parse(
      JSON.stringify(payload),
    )

    tamperedPayload.publicKeys.signing.d = 'private-key-data'

    await expect(
      parseIdentityPayload(JSON.stringify(tamperedPayload)),
    ).rejects.toThrow('Private key material is not allowed.')
  })

  it('rejects an oversized payload', async () => {
    const oversized = 'a'.repeat(5000)

    await expect(
      parseIdentityPayload(oversized),
    ).rejects.toThrow('Invalid identity payload size.')
  })
})

  it('rejects an unsupported identity type', async () => {
    const raw = JSON.stringify({
      type: 'unknown-type',
      version: 1,
      publicKeys: {},
      fingerprint: 'anything',
    })

    await expect(
      parseIdentityPayload(raw),
    ).rejects.toThrow('Unsupported identity payload type or version.')
  })

  it('rejects an empty payload', async () => {
    await expect(
      parseIdentityPayload(''),
    ).rejects.toThrow('Invalid identity payload size.')
  })

  it('rejects a payload that is too large', async () => {
    const raw = 'x'.repeat(5000)

    await expect(
      parseIdentityPayload(raw),
    ).rejects.toThrow('Invalid identity payload size.')
  })
