import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Identity } from '../types/identity'
import { IdentityContext } from './identityContext'
import { loadSavedIdentity } from '../services/identity'

export function IdentityProvider({ children }: { children: ReactNode }) {
  const [identity, setIdentity] = useState<Identity | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const savedIdentity = await loadSavedIdentity()

        if (active) setIdentity(savedIdentity)
      } catch (error) {
        console.error('Could not load saved identity:', error)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [])

  const value = useMemo(
    () => ({ identity, setIdentity, isLoading }),
    [identity, isLoading],
  )

  return (
    <IdentityContext.Provider value={value}>
      {children}
    </IdentityContext.Provider>
  )
}