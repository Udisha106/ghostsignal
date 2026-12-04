import { createContext } from 'react'
import type { Contact } from '../types/contact'

export type ContactsContextValue = {
  contacts: Contact[]
  addContact: (contact: Contact) => void
  confirmTrust: (id: string) => void
}

export const ContactsContext = createContext<ContactsContextValue | null>(null)