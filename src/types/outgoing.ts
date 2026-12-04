import type { MessageEnvelope } from '../messaging/types'

export type OutgoingMessage = {
  qrPayload: string
  isMock: boolean
  /** Present when the message was produced by the real backend. */
  envelope?: MessageEnvelope
}
