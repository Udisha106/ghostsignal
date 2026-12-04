import type { PublicIdentityKeys } from '../crypto/types'
import type { IdentityPayload } from '../pairing/identityPayload'
import type {
  MessagePriority,
  MessageEnvelope,
  ReceivedMessage,
} from '../messaging/types'
import type {
  StoredContact,
  StoredMessage,
} from '../storage/database'

export type LocalIdentitySummary = {
  displayName: string
  fingerprint: string
  publicKeys: PublicIdentityKeys
  publicIdentityPayload: IdentityPayload
  createdAt: number
}

export type ContactSummary = StoredContact

export type MessageSummary = StoredMessage

export type SendMessageRequest = {
  contactId: string
  text: string
  priority?: MessagePriority
}

export type SendMessageResult = MessageEnvelope

export type ReceiveMessageResult = ReceivedMessage

export type IntegrationError = {
  message: string
}