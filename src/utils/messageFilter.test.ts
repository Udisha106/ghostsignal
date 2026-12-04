import { describe, expect, it } from 'vitest'
import type { Message } from '../types/message'
import { filterMessages } from './messageFilter'

function msg(id: string, direction: 'sent' | 'received'): Message {
  return {
    id,
    direction,
    contactId: 'c1',
    contactName: 'Test',
    timestamp: 1000,
    priority: 'normal',
    body: 'hello',
  }
}

const list = [msg('1', 'sent'), msg('2', 'received'), msg('3', 'sent')]

describe('filterMessages', () => {
  it('returns everything for "all"', () => {
    expect(filterMessages(list, 'all')).toHaveLength(3)
  })

  it('returns only sent messages for "sent"', () => {
    expect(filterMessages(list, 'sent').map((m) => m.id)).toEqual(['1', '3'])
  })

  it('returns only received messages for "received"', () => {
    expect(filterMessages(list, 'received').map((m) => m.id)).toEqual(['2'])
  })
})