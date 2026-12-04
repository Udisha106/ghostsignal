import type { PublicIdentityKeys } from './types'
import { importPublicKeys } from './keyExport'

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
}

export async function calculateFingerprint(
  keys: PublicIdentityKeys,
): Promise<string> {
  // Validate both public keys before calculating the fingerprint.
  await importPublicKeys(keys)

  // Fixed field order and labels make serialization deterministic.
  const canonicalIdentity = [
    'GhostSignal Identity v1',
    `signing:${keys.signing.crv}:${keys.signing.x}:${keys.signing.y}`,
    `agreement:${keys.agreement.crv}:${keys.agreement.x}:${keys.agreement.y}`,
  ].join('\n')

  const encodedIdentity = new TextEncoder().encode(canonicalIdentity)

  const digest = await globalThis.crypto.subtle.digest(
    'SHA-256',
    encodedIdentity,
  )

  const hex = bytesToHex(new Uint8Array(digest))

  // Group hexadecimal characters into blocks of four.
  const groups = hex.match(/.{4}/g)

  if (!groups) {
    throw new Error('Unable to format identity fingerprint.')
  }

  return `GS1-${groups.join(' ')}`
}