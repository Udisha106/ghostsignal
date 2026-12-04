import type { Contact } from '../types/contact'
import { importMockContact } from './mocks/mockContact'

// TODO Milestone 9: take the scanned pairing payload from Developer 2's scanner
// and pass it to their agreed pairing-import function here.
export async function importContact(): Promise<Contact> {
  return importMockContact()
}