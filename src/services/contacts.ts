import type { Contact } from '../types/contact'
import type { StoredContact } from '../storage/database'
import {
  listContacts,
  getContactDetails,
  addContactFromQR,
  confirmContactFingerprint,
  removeContact as removeStoredContact,
} from './contactService'

/**
 * Maps a backend StoredContact to the frontend Contact shape.
 * Trust is derived from verifiedAt only — never passed in from outside.
 */
export function storedContactToContact(stored: StoredContact): Contact {
  return {
    id: stored.id,
    displayName: stored.displayName,
    fingerprint: stored.fingerprint,
    publicIdentityPayload: JSON.stringify(stored.publicKeys),
    trust: stored.verifiedAt !== null ? 'verified' : 'unverified',
    addedAt: stored.createdAt,
    verifiedAt: stored.verifiedAt ?? undefined,
    isMock: false,
  }
}

/**
 * Loads all contacts from IndexedDB and returns them as frontend Contact records.
 */
export async function loadContacts(): Promise<Contact[]> {
  const stored = await listContacts()
  return stored.map(storedContactToContact)
}

/**
 * Imports an identity QR payload, saves the contact as unverified, and returns
 * the frontend Contact record.
 */
export async function importContactFromPayload(
  scannedPayload: string,
  displayName: string,
): Promise<Contact> {
  const stored = await addContactFromQR(scannedPayload, displayName)
  return storedContactToContact(stored)
}

/**
 * Marks a contact as verified only when confirmedFingerprint exactly matches
 * the backend-stored fingerprint.  Throws if they differ.
 */
export async function verifyContactFingerprint(
  contactId: string,
  confirmedFingerprint: string,
): Promise<Contact> {
  const stored = await confirmContactFingerprint(contactId, confirmedFingerprint)
  return storedContactToContact(stored)
}

/**
 * Deletes a contact from IndexedDB.
 */
export async function deleteContact(contactId: string): Promise<void> {
  await removeStoredContact(contactId)
}

/**
 * Returns one contact by ID, or null.
 */
export async function getContact(contactId: string): Promise<Contact | null> {
  const stored = await getContactDetails(contactId)
  if (!stored) return null
  return storedContactToContact(stored)
}
