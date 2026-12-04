import { importContactFromQR } from '../pairing/pairingService'
import {
  getContacts,
  getContact,
  verifyContact,
  deleteContact,
} from '../storage/contactStorage'

import type { StoredContact } from '../storage/database'

/**
 * Imports an identity QR code.
 * The saved contact remains unverified.
 */
export async function addContactFromQR(
  scannedPayload: string,
  displayName: string,
): Promise<StoredContact> {
  return importContactFromQR(scannedPayload, displayName)
}

/**
 * Returns all saved contacts.
 */
export async function listContacts(): Promise<StoredContact[]> {
  return getContacts()
}

/**
 * Returns one contact by ID.
 */
export async function getContactDetails(
  contactId: string,
): Promise<StoredContact | null> {
  return getContact(contactId)
}

/**
 * Verifies a contact only when the confirmed fingerprint matches.
 */
export async function confirmContactFingerprint(
  contactId: string,
  confirmedFingerprint: string,
): Promise<StoredContact> {
  return verifyContact(contactId, confirmedFingerprint)
}

/**
 * Deletes a contact.
 */
export async function removeContact(contactId: string): Promise<void> {
  await deleteContact(contactId)
}