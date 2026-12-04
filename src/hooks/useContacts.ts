import { useContext } from 'react'
import { ContactsContext } from '../context/contactsContext'

export function useContacts() {
  const ctx = useContext(ContactsContext)
  if (!ctx) throw new Error('useContacts must be used inside ContactsProvider')
  return ctx
}