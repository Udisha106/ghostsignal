// Provisional shape. Align with docs/integration-contract.md in Milestone 9.
export type Identity = {
  displayName: string
  fingerprint: string // hex string, display only
  publicIdentityPayload: string // opaque text for Developer 2's QR module
  createdAt: number
  isMock: boolean
}
