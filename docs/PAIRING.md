
# GhostSignal — Identity Pairing

## 1. Purpose

The pairing module allows two GhostSignal users to exchange public identity information through QR codes without requiring a server.

## 2. Identity keys

Each user has two separate P-256 key pairs:

- ECDSA P-256: used for digital signatures.
- ECDH P-256: used for key agreement.

Private keys remain local and are stored as non-extractable CryptoKey objects in IndexedDB.

Only public keys are included in identity payloads.

## 3. Identity payload

The identity payload contains:

- type: ghostsignal-identity
- version: 1
- publicKeys: signing and agreement public keys
- fingerprint: SHA-256-based identity fingerprint

The payload is serialized as JSON before QR generation.

## 4. Pairing workflow

1. Generate or load the local identity.
2. Export its public keys.
3. Calculate its identity fingerprint.
4. Create the identity payload.
5. Serialize the payload and generate a QR code.
6. The other user scans the QR code.
7. Validate the payload structure and public keys.
8. Recalculate and compare the fingerprint.
9. Save the contact as unverified.
10. Users compare fingerprints through a separate trusted channel.
11. Mark the contact as verified only after successful comparison.

## 5. Contact states

New contacts are always saved as unverified.

A contact becomes verified only after the user confirms the matching fingerprint.

Scanning a QR code alone does not establish trust.

## 6. Security checks

- Reject malformed JSON.
- Reject unsupported identity types and versions.
- Reject oversized payloads.
- Reject private key material in public identity data.
- Validate imported public keys.
- Recalculate fingerprints instead of trusting supplied fingerprints.
- Prevent duplicate contacts using a unique IndexedDB fingerprint index.
- Never include private keys in QR payloads.

## 7. Storage

Local identity and contacts are stored in IndexedDB.

Identity private keys are stored as non-extractable CryptoKey objects.

Contact records contain public keys, fingerprints, display names, and verification timestamps.

## 8. Limitations

- QR scanning requires camera permission.
- Camera access requires HTTPS or localhost.
- Users must compare fingerprints through a separate trusted channel.
- IndexedDB storage does not protect against malicious same-origin JavaScript or a compromised device.
- Actual camera hardware testing and frontend integration remain separate validation steps.
