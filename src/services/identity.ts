import type { Identity } from '../types/identity'
import { createMockIdentity } from './mocks/mockIdentity'

// TODO Milestone 9: call Developer 2's agreed identity function here instead.
export async function createIdentity(displayName: string): Promise<Identity> {
  return createMockIdentity(displayName)
}