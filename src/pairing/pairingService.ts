
import { parseIdentityPayload } from './identityPayload'
import { saveContact } from '../storage/contactStorage'
import type { StoredContact } from '../storage/database'
/**
 * Validates scanned QR text and saves the identity as an unverified contact.
 */
export async function importContactFromQR(
  scannedText: string,
  displayName: string,
): Promise<StoredContact> {
  const payload = await parseIdentityPayload(scannedText)

  return saveContact(payload, displayName)
}
