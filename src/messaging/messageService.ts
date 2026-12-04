import { importPublicKeys } from '../crypto/keyExport'
import { loadIdentity } from '../storage/identityStorage'
import { getContact, getContacts } from '../storage/contactStorage'
import { saveMessage, getMessage } from '../storage/messageStorage'
import type { StoredMessage } from '../storage/database'
import { decryptMessage, encryptMessage, verifyEnvelopeSignature } from './messageCrypto'
import { parseMessageEnvelope, validateMessageEnvelope, validateMessageText, validatePriority } from './validation'
import type { MessageEnvelope, MessagePriority, ReceivedMessage } from './types'

export async function sendMessage(
  contactId: string,
  text: string,
  priority: MessagePriority = 'normal',
): Promise<MessageEnvelope> {
  const cleanText = validateMessageText(text)
  const cleanPriority = validatePriority(priority)

  const [identity, contact] = await Promise.all([
    loadIdentity(),
    getContact(contactId),
  ])

  if (!identity) throw new Error('Local identity has not been created.')
  if (!contact) throw new Error('Recipient contact not found.')
  if (contact.verifiedAt === null) {
    throw new Error('Recipient contact must be verified before messaging.')
  }

  const recipientKeys = await importPublicKeys(contact.publicKeys)

  const envelope = await encryptMessage(
    cleanText,
    identity.fingerprint,
    contact.fingerprint,
    recipientKeys.agreement,
    identity.signingPrivateKey,
    cleanPriority,
  )

  const stored: StoredMessage = {
    id: envelope.messageId,
    messageId: envelope.messageId,
    senderFingerprint: envelope.senderFingerprint,
    recipientFingerprint: envelope.recipientFingerprint,
    text: cleanText,
    priority: cleanPriority,
    timestamp: envelope.timestamp,
    direction: 'sent',
  }

  await saveMessage(stored)
  return envelope
}

/**
 * Validates, authenticates, decrypts and stores an incoming message.
 * The signature is checked before AES-GCM decryption.
 */
export async function receiveMessage(input: unknown): Promise<ReceivedMessage> {
  const envelope = typeof input === 'string'
    ? parseMessageEnvelope(input)
    : validateMessageEnvelope(input)
  const identity = await loadIdentity()

  if (!identity) throw new Error('Local identity has not been created.')

  if (envelope.recipientFingerprint !== identity.fingerprint) {
    throw new Error('Message was not addressed to this identity.')
  }

  const contacts = await getContacts()
  const sender = contacts.find(
    (contact) => contact.fingerprint === envelope.senderFingerprint,
  )

  if (!sender) throw new Error('Unknown sender contact.')
  if (sender.verifiedAt === null) {
    throw new Error('Sender contact has not been verified.')
  }

  const senderKeys = await importPublicKeys(sender.publicKeys)
  const validSignature = await verifyEnvelopeSignature(envelope, senderKeys)

  if (!validSignature) throw new Error('Message signature verification failed.')

  if (await getMessage(envelope.messageId)) {
    throw new Error('This message has already been processed.')
  }

  let text: string
  try {
    text = validateMessageText(
      await decryptMessage(envelope, identity.agreementPrivateKey),
    )
  } catch {
    throw new Error('Message decryption or authentication failed.')
  }

  const stored: StoredMessage = {
    id: envelope.messageId,
    messageId: envelope.messageId,
    senderFingerprint: envelope.senderFingerprint,
    recipientFingerprint: envelope.recipientFingerprint,
    text,
    priority: envelope.priority,
    timestamp: envelope.timestamp,
    direction: 'received',
  }

  // IndexedDB's unique messageId index also blocks concurrent duplicate imports.
  await saveMessage(stored)

  return { envelope, text }
}
