import type { Contact } from '../types/contact'
import type { ProcessResult } from '../types/incoming'
import { processMockIncoming } from './mocks/mockIncoming'

// TODO Milestone 9: pass the scanned payload to Developer 2's agreed function that
// decrypts and verifies it. The UI only displays the result it gets back.
export async function processIncoming(
  payload: string,
  contacts: Contact[],
): Promise<ProcessResult> {
  return processMockIncoming(payload, contacts)
}