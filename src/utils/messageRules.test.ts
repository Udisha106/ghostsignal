import { describe, expect, it } from 'vitest'
import { MAX_MESSAGE_LENGTH, validateCompose } from './messageRules'

const verified = ['a', 'b']

describe('validateCompose', () => {
  it('accepts a verified recipient and a normal message', () => {
    expect(validateCompose({ recipientId: 'a', text: 'Need help' }, verified)).toBeNull()
  })

  it('requires a recipient', () => {
    expect(validateCompose({ recipientId: '', text: 'hi' }, verified)).toBe(
      'Choose a verified recipient.',
    )
  })

  it('rejects a recipient who is not in the verified list', () => {
    expect(validateCompose({ recipientId: 'zzz', text: 'hi' }, verified)).toBe(
      'Choose a verified recipient.',
    )
  })

  it('rejects empty and whitespace-only messages', () => {
    expect(validateCompose({ recipientId: 'a', text: '' }, verified)).toBe(
      'Write a message first.',
    )
    expect(validateCompose({ recipientId: 'a', text: '   ' }, verified)).toBe(
      'Write a message first.',
    )
  })

  it('rejects messages over the limit', () => {
    const tooLong = 'x'.repeat(MAX_MESSAGE_LENGTH + 1)
    expect(validateCompose({ recipientId: 'a', text: tooLong }, verified)).toContain(
      'too long',
    )
  })

  it('accepts a message of exactly the limit', () => {
    const exact = 'x'.repeat(MAX_MESSAGE_LENGTH)
    expect(validateCompose({ recipientId: 'a', text: exact }, verified)).toBeNull()
  })
})