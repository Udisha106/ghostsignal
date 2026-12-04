import { createContext } from 'react'
import type { Identity } from '../types/identity'

export type IdentityContextValue = {
  identity: Identity | null
  setIdentity: (identity: Identity) => void
  isLoading: boolean
}

export const IdentityContext = createContext<IdentityContextValue | null>(null)