import type {
  IdentityKeyPairs,
  ImportedPublicIdentityKeys,
  PublicIdentityKeys,
} from './types'

function validatePublicJwk(
  value: unknown,
  keyType: 'ECDSA' | 'ECDH',
): JsonWebKey {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Invalid public key format.')
  }

  const jwk = value as JsonWebKey & Record<string, unknown>

  // Reject private-key material.
  const privateFields = ['d', 'p', 'q', 'dp', 'dq', 'qi', 'oth', 'k']

  if (privateFields.some((field) => field in jwk)) {
    throw new Error('Private key material is not allowed.')
  }

  if (
    jwk.kty !== 'EC' ||
    jwk.crv !== 'P-256' ||
    typeof jwk.x !== 'string' ||
    typeof jwk.y !== 'string'
  ) {
    throw new Error('Only valid P-256 EC public keys are supported.')
  }

  if (jwk.use && jwk.use !== 'sig' && keyType === 'ECDSA') {
    throw new Error('Invalid signing key usage.')
  }

  return jwk
}

export async function exportPublicKeys(
  keyPairs: IdentityKeyPairs,
): Promise<PublicIdentityKeys> {
  if (
    keyPairs.signing.privateKey.algorithm.name !== 'ECDSA' ||
    keyPairs.agreement.privateKey.algorithm.name !== 'ECDH'
  ) {
    throw new Error('Unexpected identity key algorithms.')
  }

  if (
    keyPairs.signing.publicKey.type !== 'public' ||
    keyPairs.agreement.publicKey.type !== 'public'
  ) {
    throw new Error('Public keys are required.')
  }

  const subtle = globalThis.crypto?.subtle

  if (!subtle) {
    throw new Error('Web Crypto API is unavailable.')
  }

  const [signing, agreement] = await Promise.all([
    subtle.exportKey('jwk', keyPairs.signing.publicKey),
    subtle.exportKey('jwk', keyPairs.agreement.publicKey),
  ])

  return {
    signing,
    agreement,
  }
}

export async function importPublicKeys(
  keys: PublicIdentityKeys,
): Promise<ImportedPublicIdentityKeys> {
  const subtle = globalThis.crypto?.subtle

  if (!subtle) {
    throw new Error('Web Crypto API is unavailable.')
  }

  const signingJwk = validatePublicJwk(keys.signing, 'ECDSA')
  const agreementJwk = validatePublicJwk(keys.agreement, 'ECDH')

  const [signing, agreement] = await Promise.all([
    subtle.importKey(
      'jwk',
      signingJwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['verify'],
    ),

    subtle.importKey(
      'jwk',
      agreementJwk,
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      [],
    ),
  ])

  
  return {
    signing,
    agreement,
  }
}