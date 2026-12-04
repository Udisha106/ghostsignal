
import 'fake-indexeddb/auto'

import { beforeEach, describe, expect, it } from 'vitest'
import { deleteDB } from 'idb'

import { DB_NAME } from '../../src/storage/database'
import { generateIdentityKeyPairs } from '../../src/crypto/keyGeneration'
import { exportPublicKeys } from '../../src/crypto/keyExport'
import { createIdentityPayload } from '../../src/pairing/identityPayload'
import {
  saveContact,
  getContacts,
  getContact,
  verifyContact,
  deleteContact,
} from '../../src/storage/contactStorage'

beforeEach(async () => {
  await deleteDB(DB_NAME)
})

async function createTestPayload() {
  const keys = await generateIdentityKeyPairs()
  const publicKeys = await exportPublicKeys(keys)
  return createIdentityPayload(publicKeys)
}

describe('Contact storage', () => {
  it('saves a new contact as unverified', async () => {
    const payload = await createTestPayload()

    const contact = await saveContact(payload, 'Alice')

    expect(contact.displayName).toBe('Alice')
    expect(contact.verifiedAt).toBeNull()
    expect(contact.fingerprint).toBe(payload.fingerprint)
  })

  it('retrieves saved contacts', async () => {
    const payload = await createTestPayload()

    await saveContact(payload, 'Alice')

    const contacts = await getContacts()

    expect(contacts).toHaveLength(1)
    expect(contacts[0].displayName).toBe('Alice')
  })

  it('retrieves a contact by ID', async () => {
    const payload = await createTestPayload()
    const saved = await saveContact(payload, 'Alice')

    const contact = await getContact(saved.id)

    expect(contact?.id).toBe(saved.id)
  })

  it('rejects duplicate contacts', async () => {
    const payload = await createTestPayload()

    await saveContact(payload, 'Alice')

    await expect(
      saveContact(payload, 'Alice again'),
    ).rejects.toThrow('This contact already exists.')
  })

  it('rejects empty contact names', async () => {
    const payload = await createTestPayload()

    await expect(
      saveContact(payload, '   '),
    ).rejects.toThrow('Contact name is required.')
  })

  it('verifies a contact when the fingerprint matches', async () => {
    const payload = await createTestPayload()
    const saved = await saveContact(payload, 'Alice')

    const verified = await verifyContact(
      saved.id,
      payload.fingerprint,
    )

    expect(verified.verifiedAt).not.toBeNull()
  })

  it('rejects an incorrect fingerprint', async () => {
    const payload = await createTestPayload()
    const saved = await saveContact(payload, 'Alice')

    await expect(
      verifyContact(saved.id, 'GS1-WRONG'),
    ).rejects.toThrow('Fingerprint verification failed.')
  })

  it('deletes a contact', async () => {
    const payload = await createTestPayload()
    const saved = await saveContact(payload, 'Alice')

    await deleteContact(saved.id)

    expect(await getContact(saved.id)).toBeNull()
  })
})

  it('rejects verification of a contact that does not exist', async () => {
    await expect(
      verifyContact('non-existent-contact', 'GS1-TEST'),
    ).rejects.toThrow('Contact not found.')
  })

  it('keeps a contact unverified after an incorrect fingerprint', async () => {
    const payload = await createTestPayload()
    const saved = await saveContact(payload, 'Alice')

    await expect(
      verifyContact(saved.id, 'GS1-WRONG'),
    ).rejects.toThrow('Fingerprint verification failed.')

    const unchanged = await getContact(saved.id)

    expect(unchanged?.verifiedAt).toBeNull()
  })
