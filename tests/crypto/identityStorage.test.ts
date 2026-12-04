import 'fake-indexeddb/auto'

import { beforeEach, describe, expect, it } from 'vitest'
import { deleteDB } from 'idb'

import { DB_NAME } from '../../src/storage/database'
import { generateIdentityKeyPairs } from '../../src/crypto/keyGeneration'
import { exportPublicKeys } from '../../src/crypto/keyExport'
import { calculateFingerprint } from '../../src/crypto/fingerprint'
import {
  saveIdentity,
  loadIdentity,
  deleteIdentity,
} from '../../src/storage/identityStorage'

beforeEach(async () => {
  await deleteDB(DB_NAME)
})

describe('Identity storage', () => {
  it('saves an identity in IndexedDB', async () => {
    const keys = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keys)
    const fingerprint = await calculateFingerprint(publicKeys)

    await saveIdentity(keys, publicKeys, fingerprint)

    const stored = await loadIdentity()

    expect(stored).not.toBeNull()
    expect(stored?.fingerprint).toBe(fingerprint)
  })

  it('preserves non-extractable private keys', async () => {
    const keys = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keys)
    const fingerprint = await calculateFingerprint(publicKeys)

    await saveIdentity(keys, publicKeys, fingerprint)

    const stored = await loadIdentity()

    expect(stored?.signingPrivateKey.extractable).toBe(false)
    expect(stored?.agreementPrivateKey.extractable).toBe(false)
  })

  it('returns null when no identity exists', async () => {
    const stored = await loadIdentity()

    expect(stored).toBeNull()
  })

  it('deletes the stored identity', async () => {
    const keys = await generateIdentityKeyPairs()
    const publicKeys = await exportPublicKeys(keys)
    const fingerprint = await calculateFingerprint(publicKeys)

    await saveIdentity(keys, publicKeys, fingerprint)
    await deleteIdentity()

    const stored = await loadIdentity()

    expect(stored).toBeNull()
  })

  it('rejects extractable private keys', async () => {
    const subtle = globalThis.crypto.subtle

    const [signing, agreement] = await Promise.all([
      subtle.generateKey(
        { name: 'ECDSA', namedCurve: 'P-256' },
        true,
        ['sign', 'verify'],
      ),
      subtle.generateKey(
        { name: 'ECDH', namedCurve: 'P-256' },
        true,
        ['deriveKey', 'deriveBits'],
      ),
    ])

    const keys = { signing, agreement }
    const publicKeys = await exportPublicKeys(keys)

    await expect(
      saveIdentity(keys, publicKeys, 'test-fingerprint'),
    ).rejects.toThrow('Extractable private keys cannot be stored.')
  })
})