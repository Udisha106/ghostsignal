import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Contact } from '../types/contact'
import { ContactsContext } from './contactsContext'

export function ContactsProvider({ children }: { children: ReactNode }) {
  const [contacts, setContacts] = useState<Contact[]>([])

  const addContact = useCallback((contact: Contact) => {
    // Imported contacts are ALWAYS unverified, whatever the caller passes in.
    const unverified: Contact = { ...contact, trust: 'unverified', verifiedAt: undefined }
    setContacts((prev) => [unverified, ...prev])
  }, [])

  // Call only after the user has explicitly confirmed the fingerprints match.
  const confirmTrust = useCallback((id: string) => {
    const now = Date.now()
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, trust: 'verified', verifiedAt: now } : c)),
    )
  }, [])

  const value = useMemo(
    () => ({ contacts, addContact, confirmTrust }),
    [contacts, addContact, confirmTrust],
  )
  return <ContactsContext.Provider value={value}>{children}</ContactsContext.Provider>
}