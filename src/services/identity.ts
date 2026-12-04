import {
  createLocalIdentity,
  getLocalIdentity,
} from './identityService'

import type { Identity } from '../types/identity'

export async function createIdentity(
  displayName: string,
): Promise<Identity> {
  const result = await createLocalIdentity(displayName)

  return {
    displayName: result.displayName,
    fingerprint: result.fingerprint,
    publicIdentityPayload: JSON.stringify(
      result.publicIdentityPayload,
    ),
    createdAt: result.createdAt,
    isMock: false,
  }
}

export async function loadSavedIdentity(): Promise<Identity | null> {
  const result = await getLocalIdentity()

  if (!result) {
    return null
  }

  return {
    displayName: result.displayName,
    fingerprint: result.fingerprint,
    publicIdentityPayload: JSON.stringify(
      result.publicIdentityPayload,
    ),
    createdAt: result.createdAt,
    isMock: false,
  }
}