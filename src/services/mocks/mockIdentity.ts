import type { Identity } from '../../types/identity'

// TEMPORARY MOCK. Not cryptography. Random-looking text for layout work only.
export function placeholderHex(length: number) {
  let out = ''
  for (let i = 0; i < length; i++) {
    out += Math.floor(Math.random() * 16).toString(16)
  }
  return out
}

export async function createMockIdentity(displayName: string): Promise<Identity> {
  await new Promise((resolve) => setTimeout(resolve, 900))
  // Type "fail" as the name to test the error state.
  if (displayName.trim().toLowerCase() === 'fail') {
    throw new Error('Mock identity creation failed.')
  }
  return {
    displayName: displayName.trim(),
    fingerprint: placeholderHex(32),
    publicIdentityPayload: 'MOCK-PUBLIC-IDENTITY',
    createdAt: Date.now(),
    isMock: true,
  }
}