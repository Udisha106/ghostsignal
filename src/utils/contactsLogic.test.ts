import { describe, expect, it } from 'vitest'
import type { Contact } from '../types/contact'
import { formatFingerprint } from './format'
import { asUnverified, withTrustConfirmed } from './contactsLogic'

function makeContact(overrides: Partial<Contact> = {}): Contact {
  return {
    id: 'c1',
    displayName: 'Test Contact',
    fingerprint: 'aabbccddeeff00112233445566778899',
    publicIdentityPayload: 'TEST-PAYLOAD',
    trust: 'unverified',
    addedAt: 1000,
    isMock: true,
    ...overrides,
  }
}

describe('asUnverified', () => {
  it('forces an imported contact to unverified even if it claims to be verified', () => {
    const sneaky = makeContact({ trust: 'verified', verifiedAt: 5000 })
    const result = asUnverified(sneaky)
    expect(result.trust).toBe('unverified')
    expect(result.verifiedAt).toBeUndefined()
  })

  it('keeps the other fields', () => {
    const result = asUnverified(makeContact())
    expect(result.displayName).toBe('Test Contact')
    expect(result.id).toBe('c1')
  })
})

describe('withTrustConfirmed', () => {
  it('marks only the chosen contact as verified, with a timestamp', () => {
    const list = [makeContact({ id: 'a' }), makeContact({ id: 'b' })]
    const result = withTrustConfirmed(list, 'a', 9000)
    expect(result[0].trust).toBe('verified')
    expect(result[0].verifiedAt).toBe(9000)
    expect(result[1].trust).toBe('unverified')
    expect(result[1].verifiedAt).toBeUndefined()
  })

  it('changes nothing for an unknown id', () => {
    const list = [makeContact({ id: 'a' })]
    const result = withTrustConfirmed(list, 'nope', 9000)
    expect(result[0].trust).toBe('unverified')
  })

  it('does not modify the original list', () => {
    const list = [makeContact({ id: 'a' })]
    withTrustConfirmed(list, 'a', 9000)
    expect(list[0].trust).toBe('unverified')
  })
})

describe('formatFingerprint', () => {
  it('uppercases and groups the text in blocks of four', () => {
    expect(formatFingerprint('aabbccdd11223344')).toBe('AABB CCDD 1122 3344')
  })
})