
import 'fake-indexeddb/auto'

import { beforeEach, describe, expect, it } from 'vitest'
import { deleteDB } from 'idb'

import { DB_NAME } from '../../src/storage/database'
import { generateIdentityKeyPairs } from '../../src/crypto/keyGeneration'
import { exportPublicKeys } from '../../src/crypto/keyExport'
import { createIdentityPayload, serializeIdentityPayload } from '../../src/pairing/identityPayload'
import { importContactFromQR } from '../../src/pairing/pairingService'
import { getContacts } from '../../src/storage/contactStorage'

beforeEach(async () => {
  await deleteDB(DB_NAME)
})

async function createQRText() {
  const keys = await generateIdentityKeyPairs()
  const publicKeys = await exportPublicKeys(keys)
  const payload = await createIdentityPayload(publicKeys)

  return serializeIdentityPayload(payload)
}

describe('Pairing service', () => {
  it('imports a valid QR identity as an unverified contact', async () => {
    const qrText = await createQRText()

    const contact = await importContactFromQR(qrText, 'Alice')

    expect(contact.displayName).toBe('Alice')
    expect(contact.verifiedAt).toBeNull()
    expect((await getContacts())).toHaveLength(1)
  })

  it('rejects invalid QR text', async () => {
    await expect(
      importContactFromQR('not-valid-json', 'Alice'),
    ).rejects.toThrow('Identity payload is not valid JSON.')

    expect(await getContacts()).toHaveLength(0)
  })

  it('does not save an identity with a modified fingerprint', async () => {
    const qrText = await createQRText()
    const payload = JSON.parse(qrText)

    payload.fingerprint = 'GS1-INVALID'

    await expect(
      importContactFromQR(JSON.stringify(payload), 'Alice'),
    ).rejects.toThrow('Identity fingerprint does not match the public keys.')

    expect(await getContacts()).toHaveLength(0)
  })

  it('rejects duplicate identities', async () => {
    const qrText = await createQRText()

    await importContactFromQR(qrText, 'Alice')

    await expect(
      importContactFromQR(qrText, 'Alice again'),
    ).rejects.toThrow('This contact already exists.')

    expect(await getContacts()).toHaveLength(1)
  })
})
