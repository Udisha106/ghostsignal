# GhostSignal Frontend Integration Contract

## Architecture

The frontend communicates with the cryptographic and storage implementation
through the service layer in `src/services/`.

The frontend must not implement cryptography or access private keys directly.

## Identity

Import from `src/services/identityService.ts`.

- `createLocalIdentity()`
  - Creates cryptographic key pairs.
  - Calculates the identity fingerprint.
  - Saves the identity in IndexedDB.
  - Returns the fingerprint, public keys and public identity payload.

- `getLocalIdentity()`
  - Returns public identity information.
  - Returns null if no identity exists.

- `removeLocalIdentity()`
  - Deletes the local identity.

Private keys must never be exposed to UI components.

## Contacts

Import from `src/services/contactService.ts`.

- `addContactFromQR(scannedPayload, displayName)`
- `listContacts()`
- `getContactDetails(contactId)`
- `confirmContactFingerprint(contactId, confirmedFingerprint)`
- `removeContact(contactId)`

New contacts are unverified by default.

A contact must only be marked verified after the user manually confirms
that the fingerprints match.

## Messaging

Import from `src/services/messagingService.ts`.

- `createOutgoingMessage(contactId, text, priority?)`
- `processIncomingMessage(payload)`
- `listMessages()`
- `removeMessage(messageId)`

Priority values:

- `normal`
- `urgent`

Outgoing messages are encrypted, signed and stored.

Incoming messages are validated, authenticated, decrypted and stored.

Errors are thrown as exceptions. The frontend must catch and display them.

## QR

Import from `src/services/qrService.ts`.

- `createIdentityQR(payload)`
- `createMessageQR(envelope)`
- `scanIdentityQR(...)`
- `scanMessageQR(...)`

QR image-generation functions return PNG data URLs.

Scanner functions require an HTMLVideoElement and return scanner controls.
Call `stop()` when leaving the scanning screen or unmounting the component.

Identity QR scanning imports a contact but does not verify it.

Message QR scanning processes and stores the received message.

## Storage ownership

The existing IndexedDB implementation is authoritative.

Database:
- Name: ghostsignal-db
- Version: 4

Existing stores:
- identities
- contacts
- messages

Do not create a duplicate database or independently store cryptographic keys.

## Message priorities and validation

Use only `normal` and `urgent`.

The message implementation enforces its own text and envelope validation.
The frontend may provide early validation for user experience, but backend
validation must remain authoritative.

## Error handling

All service functions may reject with an Error.

The frontend should catch errors and show understandable messages.

Do not assume every operation succeeds.

## Security requirements

- Never expose private keys.
- Never automatically trust imported contacts.
- Never display plaintext from an incoming message before successful
  authentication and decryption.
- Do not bypass message signature verification.
- Do not bypass recipient and replay checks.
- Do not store a second copy of the cryptographic identity.