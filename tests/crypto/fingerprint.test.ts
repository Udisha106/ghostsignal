import { describe, expect, it } from 'vitest'
import { generateIdentityKeyPairs } from '../../src/crypto/keyGeneration'
import { exportPublicKeys } from '../../src/crypto/keyExport'
import { calculateFingerprint } from '../../src/crypto/fingerprint'

describe('Identity fingerprint', () => {
  it('generates a fingerprint in the expected format', async () => {
    const keyPairs = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keyPairs)

    const fingerprint = await calculateFingerprint(publicKeys)

    expect(fingerprint).toMatch(
      /^GS1-(?:[A-F0-9]{4} ){15}[A-F0-9]{4}$/,
    )
  })

  it('generates the same fingerprint for the same identity', async () => {
    const keyPairs = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keyPairs)

    const first = await calculateFingerprint(publicKeys)
    const second = await calculateFingerprint(publicKeys)

    expect(first).toBe(second)
  })

  it('generates different fingerprints for different identities', async () => {
    const firstKeys = await generateIdentityKeyPairs()
    const secondKeys = await generateIdentityKeyPairs()

    const firstPublic = await exportPublicKeys(firstKeys)
    const secondPublic = await exportPublicKeys(secondKeys)

    const firstFingerprint = await calculateFingerprint(firstPublic)
    const secondFingerprint = await calculateFingerprint(secondPublic)

    expect(firstFingerprint).not.toBe(secondFingerprint)
  })
})