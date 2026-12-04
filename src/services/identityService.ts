import { generateIdentityKeyPairs } from '../crypto/keyGeneration'
import { exportPublicKeys } from '../crypto/keyExport'
import { calculateFingerprint } from '../crypto/fingerprint'
import { createIdentityPayload } from '../pairing/identityPayload'
import {
  saveIdentity,
  loadIdentity,
  deleteIdentity,
} from '../storage/identityStorage'

import type { LocalIdentitySummary } from '../types/integration'

/**
 * Creates and stores the local identity.
 * Private keys remain inside the storage/crypto layer.
 */
export async function createLocalIdentity(): Promise<LocalIdentitySummary> {
  const existingIdentity = await loadIdentity()

  if (existingIdentity) {
    throw new Error('A local identity already exists.')
  }

  const keyPairs = await generateIdentityKeyPairs()
  const publicKeys = await exportPublicKeys(keyPairs)
  const fingerprint = await calculateFingerprint(publicKeys)
  const publicIdentityPayload = await createIdentityPayload(publicKeys)

  await saveIdentity(keyPairs, publicKeys, fingerprint)

  return {
    fingerprint,
    publicKeys,
    publicIdentityPayload,
  }
}

/**
 * Returns safe public identity information.
 * Returns null if no identity exists.
 */
export async function getLocalIdentity(): Promise<LocalIdentitySummary | null> {
  const identity = await loadIdentity()

  if (!identity) {
    return null
  }

  const publicIdentityPayload = await createIdentityPayload(
    identity.publicKeys,
  )

  return {
    fingerprint: identity.fingerprint,
    publicKeys: identity.publicKeys,
    publicIdentityPayload,
  }
}

/**
 * Deletes the local identity.
 */
export async function removeLocalIdentity(): Promise<void> {
  await deleteIdentity()
}