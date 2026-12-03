# Developer 1 Boundaries (Frontend)
Work only on branch feature/frontend.
DO NOT implement: key generation, ECDH, ECDSA, HKDF, AES-GCM, envelopes, fingerprint calculation, QR generation or QR scanning. Those belong to Developer 2 (branch feature/crypto).
Only call Developer 2's exported functions through shared TypeScript interfaces in docs/integration-contract.md. Never invent signatures; use clearly marked temporary mocks in src/services/mocks until integration.
Never auto-trust imported contacts. Never log or display private keys.
The UI displays verification results; it never fakes verification.
