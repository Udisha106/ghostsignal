import {
  sendMessage,
  receiveMessage,
} from '../messaging/messageService'

import {
  getMessages,
  deleteMessage,
} from '../storage/messageStorage'

import type {
  MessagePriority,
  MessageEnvelope,
  ReceivedMessage,
} from '../messaging/types'

import type { StoredMessage } from '../storage/database'

/**
 * Encrypts, signs and stores an outgoing message.
 */
export async function createOutgoingMessage(
  contactId: string,
  text: string,
  priority: MessagePriority = 'normal',
): Promise<MessageEnvelope> {
  return sendMessage(contactId, text, priority)
}

/**
 * Validates, authenticates, decrypts and stores an incoming message.
 */
export async function processIncomingMessage(
  payload: unknown,
): Promise<ReceivedMessage> {
  return receiveMessage(payload)
}

/**
 * Returns locally stored messages.
 */
export async function listMessages(): Promise<StoredMessage[]> {
  return getMessages()
}

/**
 * Deletes a stored message.
 */
export async function removeMessage(messageId: string): Promise<void> {
  await deleteMessage(messageId)
}