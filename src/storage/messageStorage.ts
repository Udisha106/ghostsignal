import { openDatabase, type StoredMessage } from './database'

export async function saveMessage(
  message: StoredMessage,
): Promise<StoredMessage> {
  const db = await openDatabase()
  try {
    try {
      await db.add('messages', message)
    } catch (error) {
      if (
        error instanceof DOMException &&
        (error.name === 'ConstraintError' || error.name === 'DataError')
      ) {
        throw new Error('This message has already been processed.')
      }
      throw error
    }
    return message
  } finally {
    db.close()
  }
}

export async function getMessage(
  messageId: string,
): Promise<StoredMessage | null> {
  const db = await openDatabase()
  try {
    return (await db.get('messages', messageId)) ?? null
  } finally {
    db.close()
  }
}

export async function getMessages(): Promise<StoredMessage[]> {
  const db = await openDatabase()
  try {
    const messages = await db.getAll('messages')
    return messages.sort((a, b) => a.timestamp - b.timestamp)
  } finally {
    db.close()
  }
}

export async function deleteMessage(messageId: string): Promise<void> {
  const db = await openDatabase()
  try {
    await db.delete('messages', messageId)
  } finally {
    db.close()
  }
}
