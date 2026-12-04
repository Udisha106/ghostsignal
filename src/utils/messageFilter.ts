import type { Message } from '../types/message'

export type HistoryFilter = 'all' | 'sent' | 'received'

export function filterMessages(messages: Message[], filter: HistoryFilter): Message[] {
  if (filter === 'all') return messages
  return messages.filter((m) => m.direction === filter)
}