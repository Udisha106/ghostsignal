// Display formatting only. The fingerprint itself is computed by Developer 2's module.
export function formatFingerprint(hex: string): string {
  return hex.toUpperCase().replace(/(.{4})/g, '$1 ').trim()
}