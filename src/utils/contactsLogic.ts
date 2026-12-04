import type { Contact } from '../types/contact'

// Imported contacts are ALWAYS unverified, whatever the caller passes in.
export function asUnverified(contact: Contact): Contact {
  return { ...contact, trust: 'unverified', verifiedAt: undefined }
}

// Call only after the user has explicitly confirmed the fingerprints match.
export function withTrustConfirmed(
  contacts: Contact[],
  id: string,
  now: number,
): Contact[] {
  return contacts.map((c) =>
    c.id === id ? { ...c, trust: 'verified', verifiedAt: now } : c,
  )
}