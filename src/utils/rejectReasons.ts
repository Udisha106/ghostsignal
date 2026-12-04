import type { RejectReason } from '../types/incoming'

export const rejectReasonText: Record<RejectReason, string> = {
  unknown_sender: 'The sender is not one of your verified contacts.',
  invalid_signature: 'The signature check failed, so the message may have been altered.',
  malformed: 'This QR code is not a valid GhostSignal message.',
  replay: 'This message was already received.',
}