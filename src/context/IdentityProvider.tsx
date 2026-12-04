import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Identity } from '../types/identity'
import { IdentityContext } from './identityContext'

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<Identity | null>(null)
  const value = useMemo(() => ({ identity, setIdentity }), [identity])
  return <IdentityContext.Provider value={value}>{children}</IdentityContext.Provider>
}