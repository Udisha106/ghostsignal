export type TrustState = 'unverified' | 'verified'

export type Contact = {
  id: string
  displayName: string
  fingerprint: string
  publicIdentityPayload: string
  trust: TrustState
  addedAt: number
  verifiedAt?: number
  isMock: boolean
}