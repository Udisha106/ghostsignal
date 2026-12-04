import { createContext } from 'react'
import type { Contact } from '../types/contact'

export type ContactsContextValue = {
  contacts: Contact[]
  isLoading: boolean
  loadError: string | null
  /** Adds an already-imported contact to state (does not persist; use importContact instead). */
  addContact: (contact: Contact) => void
  /** Calls the backend verification, then updates state on success. */
  confirmTrust: (id: string, fingerprint: string) => Promise<void>
  /** Removes a contact from both storage and state. */
  removeContact: (id: string) => Promise<void>
}

export const ContactsContext = createContext<ContactsContextValue | null>(null)
