import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Contact } from '../types/contact'
import { asUnverified, withTrustConfirmed } from '../utils/contactsLogic'
import { ContactsContext } from './contactsContext'

export function ContactsProvider({ children }: { children: ReactNode }) {
  const [contacts, setContacts] = useState<Contact[]>([])

  const addContact = useCallback((contact: Contact) => {
    setContacts((prev) => [asUnverified(contact), ...prev])
  }, [])

  const confirmTrust = useCallback((id: string) => {
    const now = Date.now()
    setContacts((prev) => withTrustConfirmed(prev, id, now))
  }, [])

  const value = useMemo(
    () => ({ contacts, addContact, confirmTrust }),
    [contacts, addContact, confirmTrust],
  )
  return <ContactsContext.Provider value={value}>{children}</ContactsContext.Provider>
}