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

export async function createLocalIdentity(
  displayName: string,
): Promise<LocalIdentitySummary> {
  const trimmedName = displayName.trim()

  if (trimmedName.length < 2 || trimmedName.length > 32) {
    throw new Error('Display name must be between 2 and 32 characters.')
  }

  const existingIdentity = await loadIdentity()

  if (existingIdentity) {
    throw new Error('A local identity already exists.')
  }

  const keyPairs = await generateIdentityKeyPairs()
  const publicKeys = await exportPublicKeys(keyPairs)
  const fingerprint = await calculateFingerprint(publicKeys)
  const publicIdentityPayload = await createIdentityPayload(publicKeys)

  await saveIdentity(
    keyPairs,
    publicKeys,
    fingerprint,
    trimmedName,
  )

  const savedIdentity = await loadIdentity()

  if (!savedIdentity) {
    throw new Error('Identity could not be loaded after saving.')
  }

  return {
    displayName: trimmedName,
    fingerprint,
    publicKeys,
    publicIdentityPayload,
    createdAt: savedIdentity.createdAt,
  }
}

export async function getLocalIdentity(): Promise<LocalIdentitySummary | null> {
  const identity = await loadIdentity()

  if (!identity) {
    return null
  }

  const publicIdentityPayload = await createIdentityPayload(
    identity.publicKeys,
  )

  return {
    displayName: identity.displayName ?? 'You',
    fingerprint: identity.fingerprint,
    publicKeys: identity.publicKeys,
    publicIdentityPayload,
    createdAt: identity.createdAt,
  }
}

export async function removeLocalIdentity(): Promise<void> {
  await deleteIdentity()
}