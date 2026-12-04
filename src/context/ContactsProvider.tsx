import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Contact } from '../types/contact'
import { ContactsContext } from './contactsContext'
import {
  loadContacts,
  verifyContactFingerprint,
  deleteContact,
} from '../services/contacts'

export function ContactsProvider({ children }: { children: ReactNode }) {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Hydrate from IndexedDB on mount.
  useEffect(() => {
    let active = true

    async function hydrate() {
      try {
        const stored = await loadContacts()
        if (active) setContacts(stored)
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error ? error.message : 'Could not load contacts.',
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void hydrate()

    return () => {
      active = false
    }
  }, [])

  /**
   * Adds a contact that has already been persisted to storage.
   * Call this after importContactFromPayload succeeds.
   */
  const addContact = useCallback((contact: Contact) => {
    setContacts((prev) => {
      // Avoid duplicates if the same QR is scanned twice quickly.
      if (prev.some((c) => c.id === contact.id)) return prev
      return [contact, ...prev]
    })
  }, [])

  /**
   * Calls the backend to verify the fingerprint, then updates state.
   * Throws if the fingerprint does not match — the caller must handle the error.
   */
  const confirmTrust = useCallback(
    async (id: string, fingerprint: string): Promise<void> => {
      const updated = await verifyContactFingerprint(id, fingerprint)
      setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)))
    },
    [],
  )

  /**
   * Removes a contact from storage and state.
   * Throws on storage error — the caller must handle it.
   */
  const removeContact = useCallback(async (id: string): Promise<void> => {
    await deleteContact(id)
    setContacts((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const value = useMemo(
    () => ({ contacts, isLoading, loadError, addContact, confirmTrust, removeContact }),
    [contacts, isLoading, loadError, addContact, confirmTrust, removeContact],
  )

  return (
    <ContactsContext.Provider value={value}>{children}</ContactsContext.Provider>
  )
}
