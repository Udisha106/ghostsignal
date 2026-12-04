
import type { PublicIdentityKeys } from '../crypto/types'
import { calculateFingerprint } from '../crypto/fingerprint'
import { importPublicKeys } from '../crypto/keyExport'

export type IdentityPayload = {
  type: 'ghostsignal-identity'
  version: 1
  publicKeys: PublicIdentityKeys
  fingerprint: string
}

export const MAX_IDENTITY_PAYLOAD_LENGTH = 4096

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Creates the public identity information that another user can scan.
 * Private keys are never included.
 */
export async function createIdentityPayload(
  publicKeys: PublicIdentityKeys,
): Promise<IdentityPayload> {
  // Validate that both keys are valid public P-256 keys.
  await importPublicKeys(publicKeys)

  const fingerprint = await calculateFingerprint(publicKeys)

  return {
    type: 'ghostsignal-identity',
    version: 1,
    publicKeys,
    fingerprint,
  }
}

/**
 * Converts an identity payload into a QR-ready JSON string.
 */
export function serializeIdentityPayload(
  payload: IdentityPayload,
): string {
  const serialized = JSON.stringify(payload)

  if (serialized.length > MAX_IDENTITY_PAYLOAD_LENGTH) {
    throw new Error('Identity payload is too large.')
  }

  return serialized
}

/**
 * Parses and validates an identity payload received from another user.
 */
export async function parseIdentityPayload(
  raw: string,
): Promise<IdentityPayload> {
  if (
    typeof raw !== 'string' ||
    raw.length === 0 ||
    raw.length > MAX_IDENTITY_PAYLOAD_LENGTH
  ) {
    throw new Error('Invalid identity payload size.')
  }

  let parsed: unknown

  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Identity payload is not valid JSON.')
  }

  if (!isRecord(parsed)) {
    throw new Error('Invalid identity payload format.')
  }

  if (
    parsed.type !== 'ghostsignal-identity' ||
    parsed.version !== 1
  ) {
    throw new Error('Unsupported identity payload type or version.')
  }

  if (!isRecord(parsed.publicKeys)) {
    throw new Error('Identity public keys are missing.')
  }

  if (
    !isRecord(parsed.publicKeys.signing) ||
    !isRecord(parsed.publicKeys.agreement) ||
    typeof parsed.fingerprint !== 'string'
  ) {
    throw new Error('Invalid identity payload fields.')
  }

  const publicKeys = parsed.publicKeys as unknown as PublicIdentityKeys

  // Importing validates the public key format and rejects private material.
  await importPublicKeys(publicKeys)

  // Never trust a fingerprint supplied by an untrusted QR code.
  const expectedFingerprint = await calculateFingerprint(publicKeys)

  if (parsed.fingerprint !== expectedFingerprint) {
    throw new Error('Identity fingerprint does not match the public keys.')
  }

  return {
    type: 'ghostsignal-identity',
    version: 1,
    publicKeys,
    fingerprint: expectedFingerprint,
  }
}
