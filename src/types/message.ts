import type { Priority, VerificationState } from './ui'

export type Message = {
  id: string
  direction: 'sent' | 'received'
  contactId: string | null
  contactName: string
  timestamp: number
  priority: Priority
  body: string
  verification?: VerificationState
}