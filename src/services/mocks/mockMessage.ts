import type { Contact } from '../../types/contact'
import type { OutgoingMessage } from '../../types/outgoing'
import type { Priority } from '../../types/ui'

// TEMPORARY MOCK. Not encryption and not a signature. Layout work only.
export async function createMockOutgoing(
  contact: Contact,
  text: string,
  priority: Priority,
): Promise<OutgoingMessage> {
  await new Promise((resolve) => setTimeout(resolve, 700))
  // Type "fail" as the message to test the error state.
  if (text.trim().toLowerCase() === 'fail') {
    throw new Error('Mock message creation failed.')
  }
  return {
    qrPayload: `MOCK-MESSAGE-${contact.id.slice(0, 8)}-${priority}-${text.length}`,
    isMock: true,
  }
}