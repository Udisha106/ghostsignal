
import type { IdentityPayload } from '../pairing/identityPayload'
import { parseIdentityPayload } from '../pairing/identityPayload'
import { openDatabase, type StoredContact } from './database'

/**
 * Saves a scanned identity as an unverified contact.
 */
export async function saveContact(
  payload: IdentityPayload,
  displayName: string,
): Promise<StoredContact> {
  const validated = await parseIdentityPayload(JSON.stringify(payload))

  const cleanName = displayName.trim()

  if (!cleanName) {
    throw new Error('Contact name is required.')
  }

  const db = await openDatabase()

  try {
    const existingContact = await db.getFromIndex(
  'contacts',
  'by-fingerprint',
  validated.fingerprint,
)

if (existingContact) {
  throw new Error('This contact already exists.')
}

    const contact: StoredContact = {
      id: globalThis.crypto.randomUUID(),
      displayName: cleanName,
      publicKeys: validated.publicKeys,
      fingerprint: validated.fingerprint,
      createdAt: Date.now(),
      verifiedAt: null,
    }

   try {
  await db.add('contacts', contact)
} catch (error) {
  if (error instanceof DOMException && error.name === 'ConstraintError') {
    throw new Error('This contact already exists.')
  }

  throw error
}

    return contact
  } finally {
    db.close()
  }
}

/**
 * Retrieves all saved contacts.
 */
export async function getContacts(): Promise<StoredContact[]> {
  const db = await openDatabase()

  try {
    return await db.getAll('contacts')
  } finally {
    db.close()
  }
}

/**
 * Retrieves one contact by its ID.
 */
export async function getContact(
  contactId: string,
): Promise<StoredContact | null> {
  const db = await openDatabase()

  try {
    return (await db.get('contacts', contactId)) ?? null
  } finally {
    db.close()
  }
}

/**
 * Marks a contact as verified only when the user-confirmed
 * fingerprint exactly matches the stored fingerprint.
 */
export async function verifyContact(
  contactId: string,
  confirmedFingerprint: string,
): Promise<StoredContact> {
  const db = await openDatabase()

  try {
    const contact = await db.get('contacts', contactId)

    if (!contact) {
      throw new Error('Contact not found.')
    }

    if (confirmedFingerprint !== contact.fingerprint) {
      throw new Error('Fingerprint verification failed.')
    }

    const verifiedContact: StoredContact = {
      ...contact,
      verifiedAt: contact.verifiedAt ?? Date.now(),
    }

    await db.put('contacts', verifiedContact)

    return verifiedContact
  } finally {
    db.close()
  }
}

/**
 * Deletes a saved contact.
 */
export async function deleteContact(contactId: string): Promise<void> {
  const db = await openDatabase()

  try {
    await db.delete('contacts', contactId)
  } finally {
    db.close()
  }
}
