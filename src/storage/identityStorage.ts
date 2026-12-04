import type { IdentityKeyPairs, PublicIdentityKeys } from '../crypto/types'
import { importPublicKeys } from '../crypto/keyExport'
import { openDatabase, type StoredIdentity } from './database'

export async function saveIdentity(
  keys: IdentityKeyPairs,
  publicKeys: PublicIdentityKeys,
  fingerprint: string,
  displayName = 'You',
): Promise<void> {  if (
    keys.signing.privateKey.extractable ||
    keys.agreement.privateKey.extractable
  ) {
    throw new Error('Extractable private keys cannot be stored.')
  }

  if (
    keys.signing.privateKey.algorithm.name !== 'ECDSA' ||
    keys.agreement.privateKey.algorithm.name !== 'ECDH'
  ) {
    throw new Error('Invalid identity key algorithms.')
  }

  if (!fingerprint.trim()) {
    throw new Error('Identity fingerprint is required.')
  }

  if (displayName.trim().length < 2 || displayName.trim().length > 32) {
    throw new Error('Display name must be 2 to 32 characters.')
  }

  await importPublicKeys(publicKeys)

  const identity: StoredIdentity = {
    id: 'local',
    displayName: displayName.trim(),
    signingPrivateKey: keys.signing.privateKey,
    agreementPrivateKey: keys.agreement.privateKey,
    publicKeys,
    fingerprint,
    createdAt: Date.now(),
  }

  const db = await openDatabase()

  try {
    await db.put('identities', identity)
  } finally {
    db.close()
  }
}

export async function loadIdentity(): Promise<StoredIdentity | null> {
  const db = await openDatabase()

  try {
    return (await db.get('identities', 'local')) ?? null
  } finally {
    db.close()
  }
}

export async function deleteIdentity(): Promise<void> {
  const db = await openDatabase()

  try {
    await db.delete('identities', 'local')
  } finally {
    db.close()
  }
}