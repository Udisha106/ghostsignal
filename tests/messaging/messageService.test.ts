
import 'fake-indexeddb/auto'

import { beforeEach, describe, expect, it } from 'vitest'
import { deleteDB } from 'idb'

import { DB_NAME } from '../../src/storage/database'
import { generateIdentityKeyPairs } from '../../src/crypto/keyGeneration'
import { exportPublicKeys } from '../../src/crypto/keyExport'
import { calculateFingerprint } from '../../src/crypto/fingerprint'
import { saveIdentity } from '../../src/storage/identityStorage'
import { createIdentityPayload } from '../../src/pairing/identityPayload'
import { saveContact, verifyContact } from '../../src/storage/contactStorage'
import { getMessages } from '../../src/storage/messageStorage'
import { sendMessage, receiveMessage } from '../../src/messaging/messageService'
import {
  parseMessageEnvelope,
  validateMessageEnvelope,
} from '../../src/messaging/validation'
import { canonicalize } from '../../src/messaging/canonical'
import {
  bytesToBase64,
  encodeUtf8,
  base64ToBytes,
} from '../../src/messaging/encoding'
import type {
  IdentityKeyPairs,
  PublicIdentityKeys,
} from '../../src/crypto/types'

type TestIdentity = {
  keys: IdentityKeyPairs
  publicKeys: PublicIdentityKeys
  fingerprint: string
}

// Converts Uint8Array<ArrayBufferLike> into a guaranteed ArrayBuffer.
function toArrayBuffer(
  bytes: Uint8Array<ArrayBufferLike>,
): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy.buffer
}

async function createTestIdentity(): Promise<TestIdentity> {
  const keys = await generateIdentityKeyPairs()
  const publicKeys = await exportPublicKeys(keys)
  const fingerprint = await calculateFingerprint(publicKeys)

  return { keys, publicKeys, fingerprint }
}

async function addVerifiedContact(
  identity: TestIdentity,
  name: string,
): Promise<string> {
  const payload = await createIdentityPayload(identity.publicKeys)
  const contact = await saveContact(payload, name)

  await verifyContact(contact.id, identity.fingerprint)

  return contact.id
}

async function switchToReceiver(
  receiver: TestIdentity,
  sender: TestIdentity,
  verifySender = true,
): Promise<void> {
  await deleteDB(DB_NAME)

  await saveIdentity(
    receiver.keys,
    receiver.publicKeys,
    receiver.fingerprint,
  )

  const payload = await createIdentityPayload(sender.publicKeys)
  const contact = await saveContact(payload, 'Sender')

  if (verifySender) {
    await verifyContact(contact.id, sender.fingerprint)
  }
}

beforeEach(async () => {
  await deleteDB(DB_NAME)
})

describe('Secure messaging', () => {
  it('encrypts a message for a verified contact and stores the sent copy', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')

    const envelope = await sendMessage(
      bobContactId,
      'Help needed',
      'urgent',
    )

    expect(envelope.type).toBe('ghostsignal-message')
    expect(envelope.version).toBe(1)
    expect(envelope.ciphertext).not.toContain('Help needed')
    expect(envelope.priority).toBe('urgent')
    expect(await getMessages()).toHaveLength(1)
    expect((await getMessages())[0].direction).toBe('sent')
  })

  it('rejects sending to an unverified contact', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const payload = await createIdentityPayload(bob.publicKeys)
    const contact = await saveContact(payload, 'Bob')

    await expect(
      sendMessage(contact.id, 'Hello'),
    ).rejects.toThrow(
      'Recipient contact must be verified before messaging.',
    )
  })

  it('delivers, verifies, decrypts and stores a message for the intended recipient', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')
    const envelope = await sendMessage(
      bobContactId,
      'I need assistance',
    )

    await switchToReceiver(bob, alice)

    const received = await receiveMessage(envelope)

    expect(received.text).toBe('I need assistance')
    expect(await getMessages()).toHaveLength(1)
    expect((await getMessages())[0].direction).toBe('received')
  })

  it('rejects a modified ciphertext because the signature no longer matches', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')
    const envelope = await sendMessage(bobContactId, 'Secret')

    await switchToReceiver(bob, alice)

    const tampered = {
      ...envelope,
      ciphertext: envelope.ciphertext.slice(0, -4) + 'AAAA',
    }

    await expect(receiveMessage(tampered)).rejects.toThrow(
      'Message signature verification failed.',
    )

    expect(await getMessages()).toHaveLength(0)
  })

  it('rejects ciphertext altered and re-signed by the sender because AES-GCM authentication fails', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')
    const envelope = await sendMessage(
      bobContactId,
      'Authenticated content',
    )

    await switchToReceiver(bob, alice)

    const damagedCiphertext = base64ToBytes(envelope.ciphertext)
    damagedCiphertext[0] ^= 1

    const { signature: _oldSignature, ...unsignedEnvelope } = envelope

    const unsigned = {
      ...unsignedEnvelope,
      ciphertext: bytesToBase64(damagedCiphertext),
    }

    const signingData = encodeUtf8(canonicalize(unsigned))
    const signingBuffer = toArrayBuffer(signingData)

    const signature = await globalThis.crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      alice.keys.signing.privateKey,
      signingBuffer,
    )

    const senderReSignedTamperedEnvelope = {
      ...unsigned,
      signature: bytesToBase64(new Uint8Array(signature)),
    }

    await expect(
      receiveMessage(senderReSignedTamperedEnvelope),
    ).rejects.toThrow(
      'Message decryption or authentication failed.',
    )

    expect(await getMessages()).toHaveLength(0)
  })

  it('rejects a message addressed to another identity', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()
    const charlie = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')
    const envelope = await sendMessage(bobContactId, 'Secret')

    await deleteDB(DB_NAME)

    await saveIdentity(
      charlie.keys,
      charlie.publicKeys,
      charlie.fingerprint,
    )

    await expect(receiveMessage(envelope)).rejects.toThrow(
      'Message was not addressed to this identity.',
    )
  })

  it('rejects an unknown sender', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')
    const envelope = await sendMessage(bobContactId, 'Secret')

    await deleteDB(DB_NAME)

    await saveIdentity(
      bob.keys,
      bob.publicKeys,
      bob.fingerprint,
    )

    await expect(receiveMessage(envelope)).rejects.toThrow(
      'Unknown sender contact.',
    )
  })

  it('rejects an unverified sender', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')
    const envelope = await sendMessage(bobContactId, 'Secret')

    await switchToReceiver(bob, alice, false)

    await expect(receiveMessage(envelope)).rejects.toThrow(
      'Sender contact has not been verified.',
    )
  })

  it('rejects replaying the same message twice', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')
    const envelope = await sendMessage(bobContactId, 'Secret')

    await switchToReceiver(bob, alice)

    await receiveMessage(envelope)

    await expect(receiveMessage(envelope)).rejects.toThrow(
      'This message has already been processed.',
    )

    expect(await getMessages()).toHaveLength(1)
  })

  it('rejects invalid envelope structure and unsupported versions', () => {
    expect(() => validateMessageEnvelope(null)).toThrow(
      'Invalid message envelope format.',
    )

    expect(() =>
      validateMessageEnvelope({
        type: 'ghostsignal-message',
        version: 9,
      }),
    ).toThrow('Unsupported message type or version.')
  })

  it('parses a serialized envelope and rejects malformed QR text', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')
    const envelope = await sendMessage(
      bobContactId,
      'QR transport',
    )

    expect(
      parseMessageEnvelope(JSON.stringify(envelope)),
    ).toEqual(envelope)

    expect(() => parseMessageEnvelope('{broken')).toThrow(
      'Message envelope is not valid JSON.',
    )
  })

  it('rejects empty and oversized outgoing messages', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')

    await expect(
      sendMessage(bobContactId, '   '),
    ).rejects.toThrow('Message cannot be empty.')

    await expect(
      sendMessage(bobContactId, 'x'.repeat(2001)),
    ).rejects.toThrow(
      'Message cannot exceed 2000 characters.',
    )
  })

  it('uses a fresh message ID, salt and nonce for each message', async () => {
    const alice = await createTestIdentity()
    const bob = await createTestIdentity()

    await saveIdentity(
      alice.keys,
      alice.publicKeys,
      alice.fingerprint,
    )

    const bobContactId = await addVerifiedContact(bob, 'Bob')

    const first = await sendMessage(bobContactId, 'First')
    const second = await sendMessage(bobContactId, 'Second')

    expect(first.messageId).not.toBe(second.messageId)
    expect(first.salt).not.toBe(second.salt)
    expect(first.iv).not.toBe(second.iv)
  })
})
