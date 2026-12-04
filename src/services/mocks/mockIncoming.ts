import type { Contact } from '../../types/contact'
import type { ProcessResult } from '../../types/incoming'

// TEMPORARY MOCK. No decryption and no signature check. Layout work only.
export async function processMockIncoming(
  payload: string,
  contacts: Contact[],
): Promise<ProcessResult> {
  await new Promise((resolve) => setTimeout(resolve, 600))

  switch (payload) {
    case 'MOCK-VALID': {
      const sender = contacts.find((c) => c.trust === 'verified')
      if (!sender) return { ok: false, reason: 'unknown_sender', isMock: true }
      return {
        ok: true,
        isMock: true,
        message: {
          id: crypto.randomUUID(),
          direction: 'received',
          contactId: sender.id,
          contactName: sender.displayName,
          timestamp: Date.now(),
          priority: 'important',
          body: 'Sample received message. Placeholder text only.',
          verification: 'verified',
        },
      }
    }
    case 'MOCK-INVALID-SIGNATURE':
      return { ok: false, reason: 'invalid_signature', isMock: true }
    case 'MOCK-UNKNOWN-SENDER':
      return { ok: false, reason: 'unknown_sender', isMock: true }
    default:
      return { ok: false, reason: 'malformed', isMock: true }
  }
}