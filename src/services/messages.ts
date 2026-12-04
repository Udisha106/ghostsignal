import type { Contact } from '../types/contact'
import type { OutgoingMessage } from '../types/outgoing'
import type { Priority } from '../types/ui'
import { createMockOutgoing } from './mocks/mockMessage'

// TODO Milestone 9: call Developer 2's agreed function that encrypts, signs and
// builds the message envelope. The UI never does any of that itself.
export async function createOutgoingMessage(
  contact: Contact,
  text: string,
  priority: Priority,
): Promise<OutgoingMessage> {
  return createMockOutgoing(contact, text, priority)
}