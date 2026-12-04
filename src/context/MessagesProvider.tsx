import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Message } from '../types/message'
import { MessagesContext } from './messagesContext'

export function MessagesProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([])

  // Newest first.
  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => [message, ...prev])
  }, [])

  const value = useMemo(() => ({ messages, addMessage }), [messages, addMessage])
  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>
}