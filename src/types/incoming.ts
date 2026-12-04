import type { Message } from './message'

export type RejectReason =
  | 'unknown_sender'
  | 'invalid_signature'
  | 'malformed'
  | 'replay'

export type ProcessResult =
  | { ok: true; message: Message; isMock: boolean }
  | { ok: false; reason: RejectReason; isMock: boolean }