import { createContext } from 'react'
import type { Message } from '../types/message'

export type MessagesContextValue = {
  messages: Message[]
  isLoading: boolean
  loadError: string | null
  addMessage: (message: Message) => void
  deleteMessage: (id: string) => Promise<void>
}

export const MessagesContext = createContext<MessagesContextValue | null>(null)
