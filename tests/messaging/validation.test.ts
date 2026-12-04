
import { describe, expect, it } from 'vitest'
import {
  MAX_ENVELOPE_LENGTH,
  MAX_MESSAGE_TEXT_LENGTH,
  parseMessageEnvelope,
  serializeMessageEnvelope,
  validateMessageEnvelope,
  validateMessageText,
  validatePriority,
} from '../../src/messaging/validation'
import type { MessageEnvelope } from '../../src/messaging/types'

const fingerprint = `GS1-${Array(16).fill('ABCD').join(' ')}`

const validEnvelope: MessageEnvelope = {
  type: 'ghostsignal-message',
  version: 1,
  messageId: '123e4567-e89b-12d3-a456-426614174000',
  senderFingerprint: fingerprint,
  recipientFingerprint: fingerprint,
  timestamp: Date.now(),
  priority: 'normal',
  ephemeralPublicKey: {
    kty: 'EC',
    crv: 'P-256',
    x: 'A'.repeat(43),
    y: 'A'.repeat(43),
  },
  salt: 'A'.repeat(43) + '=',
  iv: 'A'.repeat(16),
  ciphertext: 'A'.repeat(22) + '==',
  signature: 'A'.repeat(86) + '==',
}

describe('Message validation', () => {
  it('accepts a valid envelope', () => {
    expect(validateMessageEnvelope(validEnvelope)).toEqual(validEnvelope)
  })

  it('rejects null, arrays and non-object envelopes', () => {
    for (const input of [null, [], 'message', 42]) {
      expect(() => validateMessageEnvelope(input)).toThrow(
        'Invalid message envelope format.',
      )
    }
  })

  it('rejects unexpected envelope fields', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        extra: 'unexpected',
      }),
    ).toThrow('Unexpected field in message envelope.')
  })

  it('rejects unsupported protocol versions', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        version: 2,
      }),
    ).toThrow('Unsupported message type or version.')
  })

  it('rejects invalid fingerprints', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        senderFingerprint: 'invalid',
      }),
    ).toThrow('Invalid message envelope fields.')
  })

  it('rejects private key material in an ephemeral public key', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        ephemeralPublicKey: {
          ...validEnvelope.ephemeralPublicKey,
          d: 'private-key-material',
        },
      }),
    ).toThrow('Invalid message envelope fields.')
  })

  it('rejects an invalid salt length', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        salt: 'AAAA',
      }),
    ).toThrow('Invalid message salt length.')
  })

  it('rejects an invalid AES-GCM nonce length', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        iv: 'AAAA',
      }),
    ).toThrow('Invalid AES-GCM nonce length.')
  })

  it('rejects ciphertext that is too short', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        ciphertext: 'AAAA',
      }),
    ).toThrow('Invalid message ciphertext length.')
  })

  it('rejects ciphertext that exceeds the byte limit', () => {
    const oversizedCiphertext = Buffer.alloc(4097).toString('base64')

    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        ciphertext: oversizedCiphertext,
      }),
    ).toThrow('Invalid message ciphertext length.')
  })

  it('rejects an invalid signature length', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        signature: 'AAAA',
      }),
    ).toThrow('Invalid message signature length.')
  })

  it('rejects timestamps too far in the future', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        timestamp: Date.now() + 10 * 60 * 1000,
      }),
    ).toThrow('Invalid message envelope fields.')
  })

  it('rejects invalid priority values', () => {
    expect(() =>
      validateMessageEnvelope({
        ...validEnvelope,
        priority: 'emergency',
      }),
    ).toThrow('Invalid message envelope fields.')
  })

  it('rejects malformed JSON', () => {
    expect(() => parseMessageEnvelope('{invalid-json')).toThrow(
      'Message envelope is not valid JSON.',
    )
  })

  it('rejects an oversized serialized payload', () => {
    expect(() =>
      parseMessageEnvelope('x'.repeat(MAX_ENVELOPE_LENGTH + 1)),
    ).toThrow('Invalid message envelope size.')
  })

  it('round-trips a valid envelope through serialization and parsing', () => {
    const serialized = serializeMessageEnvelope(validEnvelope)

    expect(parseMessageEnvelope(serialized)).toEqual(validEnvelope)
  })

  it('rejects an invalid envelope during serialization', () => {
    expect(() =>
      serializeMessageEnvelope({
        ...validEnvelope,
        senderFingerprint: 'bad',
      }),
    ).toThrow('Invalid message envelope fields.')
  })

  it('trims valid message text', () => {
    expect(validateMessageText('  Hello  ')).toBe('Hello')
  })

  it('rejects empty or whitespace-only messages', () => {
    expect(() => validateMessageText('   ')).toThrow(
      'Message cannot be empty.',
    )
  })

  it('rejects messages longer than the configured limit', () => {
    expect(() =>
      validateMessageText('A'.repeat(MAX_MESSAGE_TEXT_LENGTH + 1)),
    ).toThrow(
      `Message cannot exceed ${MAX_MESSAGE_TEXT_LENGTH} characters.`,
    )
  })

  it('accepts both supported priority values', () => {
    expect(validatePriority('normal')).toBe('normal')
    expect(validatePriority('urgent')).toBe('urgent')
  })

  it('rejects unsupported priority values', () => {
    expect(() => validatePriority('emergency' as never)).toThrow(
      'Invalid message priority.',
    )
  })
})
it('accepts a message within the UTF-8 byte limit', () => {
  expect(validateMessageText('A'.repeat(1800))).toHaveLength(1800)
})

it('rejects messages exceeding the UTF-8 byte limit', () => {
  expect(() => validateMessageText('A'.repeat(1801))).toThrow(
    'Message cannot exceed 1800 UTF-8 bytes.',
  )

  // Each emoji occupies multiple UTF-8 bytes.
  expect(() => validateMessageText('😀'.repeat(451))).toThrow(
    'Message cannot exceed 1800 UTF-8 bytes.',
  )
})