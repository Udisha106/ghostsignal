import type { Contact } from '../../types/contact'
import { placeholderHex } from './mockIdentity'

let counter = 0

// TEMPORARY MOCK. Placeholder data for layout work, not a real contact.
export async function importMockContact(): Promise<Contact> {
  await new Promise((resolve) => setTimeout(resolve, 600))
  counter += 1
  return {
    id: crypto.randomUUID(), // list id only, not cryptographic material
    displayName: `Sample Contact ${counter}`,
    fingerprint: placeholderHex(32),
    publicIdentityPayload: 'MOCK-CONTACT-PAYLOAD',
    trust: 'unverified',
    addedAt: Date.now(),
    isMock: true,
  }
}