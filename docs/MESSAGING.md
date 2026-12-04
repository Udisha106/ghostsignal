# GhostSignal — Secure Messaging (Phase 3)

## Protocol version

This implementation uses `ghostsignal-message`, version `1`.

## Cryptographic construction

- Identity signatures: ECDSA P-256 with SHA-256.
- Per-message key agreement: fresh ephemeral ECDH P-256 key pair.
- Key derivation: HKDF-SHA-256 with a fresh 32-byte random salt.
- Encryption: AES-256-GCM with a fresh 12-byte nonce and a 128-bit authentication tag.
- Message signatures cover the canonical JSON representation of every envelope field except `signature`.
- AES-GCM additional authenticated data binds the protocol type/version, message ID, sender and recipient fingerprints, timestamp, and priority.

The ephemeral private key is non-extractable and exists only during message creation. Only its public key is serialized into the envelope. The receiver combines that public key with its own local ECDH private key to derive the same AES key.

## Envelope fields

- `type`, `version`: protocol discriminator.
- `messageId`: random UUID used for replay/duplicate detection.
- `senderFingerprint`, `recipientFingerprint`: identities bound to the message.
- `timestamp`, `priority`: authenticated message metadata.
- `ephemeralPublicKey`: one-time ECDH public key.
- `salt`: HKDF salt (32 bytes, Base64).
- `iv`: AES-GCM nonce (12 bytes, Base64).
- `ciphertext`: encrypted UTF-8 text including the GCM authentication tag.
- `signature`: ECDSA signature (64-byte Web Crypto P-256 raw format, Base64).

## Sending workflow

1. Load the local identity and selected contact.
2. Require the recipient contact to be verified.
3. Validate and trim the text (1–2000 characters).
4. Import the recipient's public ECDH key.
5. Generate a fresh ephemeral ECDH key pair, HKDF salt, and AES-GCM nonce.
6. Derive an AES-256-GCM key and encrypt the text with authenticated metadata.
7. Sign the canonical envelope fields with the local ECDSA private key.
8. Save the sent message locally and return the QR-ready envelope object.

## Receiving workflow

1. Validate the envelope shape, protocol version, sizes, key and Base64 fields.
2. Load the local identity and check the recipient fingerprint.
3. Find the sender contact and require it to be verified.
4. Import the sender's public keys and verify the ECDSA signature.
5. Reject an already-processed message ID.
6. Derive the AES key using the local ECDH private key and the envelope's ephemeral public key.
7. Authenticate and decrypt with AES-GCM.
8. Save the plaintext and message metadata only after all checks succeed.

A unique IndexedDB index on `messageId` also prevents concurrent duplicate saves.

## Local storage

The database is upgraded to version 4 and gains a `messages` object store. It stores decrypted message text and metadata, not the encrypted envelope. The sent/received direction is recorded locally. Message content is therefore available to same-origin application code and is not protected against a compromised device or malicious same-origin JavaScript.

## Important limitations

- This module returns a JSON envelope; QR rendering, scanning, transport, and frontend integration are separate tasks.
- No multipart QR transport or message fragmentation is implemented.
- There is no delivery receipt, expiry policy, attachment support, or remote revocation.
- Replay prevention is local to each device's IndexedDB. Clearing site data also clears this history.
- A verified contact means the user manually compared fingerprints through a trusted out-of-band channel. A QR scan alone is not authentication.
- This implementation has not undergone an independent security audit. Do not describe it as audited or production-grade.
