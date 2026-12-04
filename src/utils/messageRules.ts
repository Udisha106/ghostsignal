// PROVISIONAL. Replace with the maximum agreed with Developer 2 (QR capacity).
export const MAX_MESSAGE_LENGTH = 140

export type ComposeInput = { recipientId: string; text: string }

// Returns an error message, or null when the input is valid.
export function validateCompose(
  input: ComposeInput,
  verifiedIds: string[],
  maxLength: number = MAX_MESSAGE_LENGTH,
): string | null {
  if (!input.recipientId || !verifiedIds.includes(input.recipientId)) {
    return 'Choose a verified recipient.'
  }
  const trimmed = input.text.trim()
  if (trimmed.length === 0) return 'Write a message first.'
  if (trimmed.length > maxLength) {
    return `Message is too long (maximum ${maxLength} characters).`
  }
  return null
}