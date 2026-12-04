
import 'fake-indexeddb/auto'

import { beforeEach, describe, expect, it } from 'vitest'
import { deleteDB } from 'idb'
import {
  DB_NAME,
  type StoredMessage,
} from '../../src/storage/database'
import {
  deleteMessage,
  getMessage,
  getMessages,
  saveMessage,
} from '../../src/storage/messageStorage'

function createMessage(
  messageId: string,
  timestamp: number,
): StoredMessage {
  return {
    id: messageId,
    messageId,
    senderFingerprint: 'sender',
    recipientFingerprint: 'recipient',
    text: `Message ${messageId}`,
    priority: 'normal',
    timestamp,
    direction: 'received',
  }
}

describe('Message storage', () => {
  beforeEach(async () => {
    await deleteDB(DB_NAME)
  })

  it('saves and retrieves a message', async () => {
    const message = createMessage('message-001', 1000)

    await saveMessage(message)

    expect(await getMessage(message.messageId)).toEqual(message)
  })

  it('preserves messages after closing and reopening the database', async () => {
    const message = createMessage('message-002', 2000)

    await saveMessage(message)

    // Each storage operation opens and closes its own database connection.
    expect(await getMessage(message.messageId)).toEqual(message)
  })

  it('rejects duplicate message IDs', async () => {
    const first = createMessage('message-003', 3000)
    const duplicate = {
      ...first,
      text: 'Different content',
    }

    await saveMessage(first)

    await expect(saveMessage(duplicate)).rejects.toThrow(
      'This message has already been processed.',
    )
  })

  it('rejects duplicate message IDs even with different record keys', async () => {
    const first = createMessage('message-004', 4000)
    const duplicate = {
      ...first,
      id: 'different-record-key',
    }

    await saveMessage(first)

    await expect(saveMessage(duplicate)).rejects.toThrow(
      'This message has already been processed.',
    )
  })

  it('returns messages in ascending timestamp order', async () => {
    const older = createMessage('message-005', 1000)
    const newer = createMessage('message-006', 3000)
    const middle = createMessage('message-007', 2000)

    await saveMessage(newer)
    await saveMessage(older)
    await saveMessage(middle)

    const messages = await getMessages()

    expect(messages.map((message) => message.messageId)).toEqual([
      'message-005',
      'message-007',
      'message-006',
    ])
  })

  it('deletes a message', async () => {
    const message = createMessage('message-008', 5000)

    await saveMessage(message)
    await deleteMessage(message.messageId)

    expect(await getMessage(message.messageId)).toBeNull()
  })
})
