import { useContext } from 'react'
import { IdentityContext } from '../context/identityContext'

export function useIdentity() {
  const ctx = useContext(IdentityContext)
  if (!ctx) throw new Error('useIdentity must be used inside IdentityProvider')
  return ctx
}