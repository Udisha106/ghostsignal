import type { IdentityKeyPairs } from './types'

function getSubtleCrypto(): SubtleCrypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is not available in this environment.')
  }

  return globalThis.crypto.subtle
}

export async function generateIdentityKeyPairs(): Promise<IdentityKeyPairs> {
  const subtle = getSubtleCrypto()

  const [signing, agreement] = await Promise.all([
    subtle.generateKey(
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      false,
      ['sign', 'verify'],
    ),

    subtle.generateKey(
      {
        name: 'ECDH',
        namedCurve: 'P-256',
      },
      false,
      ['deriveKey', 'deriveBits'],
    ),
  ])

  return {
    signing,
    agreement,
  }
}