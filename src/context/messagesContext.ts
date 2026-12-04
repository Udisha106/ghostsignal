import { createContext } from 'react'
import type { Message } from '../types/message'

export type MessagesContextValue = {
  messages: Message[]
  addMessage: (message: Message) => void
}

export const MessagesContext = createContext<MessagesContextValue | null>(null)