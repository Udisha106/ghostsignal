import { describe, expect, it } from 'vitest'
import { generateIdentityKeyPairs } from '../../src/crypto/keyGeneration'
import {
  exportPublicKeys,
  importPublicKeys,
} from '../../src/crypto/keyExport'

describe('Identity key generation', () => {
  it('generates separate ECDSA and ECDH key pairs', async () => {
    const keys = await generateIdentityKeyPairs()

    expect(keys.signing.privateKey.algorithm.name).toBe('ECDSA')
    expect(keys.agreement.privateKey.algorithm.name).toBe('ECDH')
  })

  it('keeps private keys non-extractable', async () => {
    const keys = await generateIdentityKeyPairs()

    expect(keys.signing.privateKey.extractable).toBe(false)
    expect(keys.agreement.privateKey.extractable).toBe(false)
  })

  it('allows public keys to be exported', async () => {
    const keys = await generateIdentityKeyPairs()

    expect(keys.signing.publicKey.extractable).toBe(true)
    expect(keys.agreement.publicKey.extractable).toBe(true)
  })
})

describe('Public key export and import', () => {
  it('exports only public key material', async () => {
    const keys = await generateIdentityKeyPairs()
    const exported = await exportPublicKeys(keys)

    expect(exported.signing.kty).toBe('EC')
    expect(exported.agreement.kty).toBe('EC')
    expect(exported.signing.d).toBeUndefined()
    expect(exported.agreement.d).toBeUndefined()
  })

  it('successfully imports exported public keys', async () => {
    const keys = await generateIdentityKeyPairs()
    const exported = await exportPublicKeys(keys)
    const imported = await importPublicKeys(exported)

    expect(imported.signing.type).toBe('public')
    expect(imported.agreement.type).toBe('public')
    expect(imported.signing.algorithm.name).toBe('ECDSA')
    expect(imported.agreement.algorithm.name).toBe('ECDH')
  })

  it('rejects JWK containing private key material', async () => {
    const keys = await generateIdentityKeyPairs()
    const exported = await exportPublicKeys(keys)

    const malicious = structuredClone(exported)
    malicious.signing.d = 'private-key-material'

    await expect(importPublicKeys(malicious)).rejects.toThrow(
      'Private key material is not allowed.',
    )
  })

  it('rejects unsupported elliptic curves', async () => {
    const keys = await generateIdentityKeyPairs()
    const exported = await exportPublicKeys(keys)

    const invalid = structuredClone(exported)
    invalid.signing.crv = 'P-384'

    await expect(importPublicKeys(invalid)).rejects.toThrow(
      'Only valid P-256 EC public keys are supported.',
    )
  })
})