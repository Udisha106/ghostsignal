import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Message } from '../types/message'
import type { Priority } from '../types/ui'
import type { StoredMessage } from '../storage/database'
import type { MessagePriority } from '../messaging/types'
import { MessagesContext } from './messagesContext'
import { listMessages, removeMessage } from '../services/messagingService'
import { useContacts } from '../hooks/useContacts'
import { useIdentity } from '../hooks/useIdentity'

function toFrontendPriority(priority: MessagePriority): Priority {
  return priority === 'urgent' ? 'important' : 'normal'
}

function mapStoredMessage(
  stored: StoredMessage,
  contactsByFingerprint: Map<string, { id: string; displayName: string }>,
): Message {
  const isSent = stored.direction === 'sent'

  // For sent messages the peer is the recipient; for received the peer is the sender.
  const peerFingerprint = isSent
    ? stored.recipientFingerprint
    : stored.senderFingerprint

  const peer = contactsByFingerprint.get(peerFingerprint)

  return {
    id: stored.id,
    direction: stored.direction,
    contactId: peer?.id ?? null,
    contactName: peer?.displayName ?? peerFingerprint.slice(0, 8),
    timestamp: stored.timestamp,
    priority: toFrontendPriority(stored.priority),
    body: stored.text,
    // Sent messages don't carry a verification badge.
    // Received messages stored by the backend have passed full authentication.
    verification: isSent ? undefined : 'verified',
  }
}

export function MessagesProvider({ children }: { children: ReactNode }) {
  const { contacts, isLoading: contactsLoading } = useContacts()
  const { isLoading: identityLoading } = useIdentity()

  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Build a fingerprint → contact lookup for fast mapping.
  const contactsByFingerprint = useMemo(() => {
    const map = new Map<string, { id: string; displayName: string }>()
    for (const c of contacts) {
      map.set(c.fingerprint, { id: c.id, displayName: c.displayName })
    }
    return map
  }, [contacts])

  // Hydrate once contacts and identity are both ready.
  useEffect(() => {
    if (contactsLoading || identityLoading) return

    let active = true

    async function hydrate() {
      setIsLoading(true)
      setLoadError(null)
      try {
        const stored = await listMessages()
        if (!active) return

        // listMessages returns ascending order; we want newest-first.
        const mapped = stored
          .slice()
          .reverse()
          .map((s) =>
            mapStoredMessage(s, contactsByFingerprint),
          )

        setMessages(mapped)
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error ? error.message : 'Could not load messages.',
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
    // Re-hydrate if contacts change (fingerprint → name resolution may improve).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactsLoading, identityLoading, contactsByFingerprint])

  /** Prepends a message, guarding against duplicates by id. */
  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === message.id)) return prev
      return [message, ...prev]
    })
  }, [])

  /** Removes a message from storage and state. */
  const deleteMessage = useCallback(async (id: string): Promise<void> => {
    await removeMessage(id)
    setMessages((prev) => prev.filter((m) => m.id !== id))
  }, [])

  const value = useMemo(
    () => ({ messages, isLoading, loadError, addMessage, deleteMessage }),
    [messages, isLoading, loadError, addMessage, deleteMessage],
  )

  return (
    <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>
  )
}
