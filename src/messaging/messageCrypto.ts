
import type { ImportedPublicIdentityKeys } from '../crypto/types'
import {
  base64ToBytes,
  bytesToBase64,
  encodeUtf8,
} from './encoding'
import { canonicalize, messageAdditionalData } from './canonical'
import type { MessageEnvelope } from './types'

function subtleCrypto(): SubtleCrypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is not available.')
  }

  return globalThis.crypto.subtle
}

// Always provide Web Crypto with an ArrayBuffer-backed byte array.
function toArrayBuffer(
  bytes: Uint8Array<ArrayBufferLike>,
): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy.buffer
}

async function deriveMessageKey(
  privateKey: CryptoKey,
  peerPublicKey: CryptoKey,
  salt: Uint8Array<ArrayBufferLike>,
  messageId: string,
): Promise<CryptoKey> {
  const subtle = subtleCrypto()

  const sharedSecret = await subtle.deriveBits(
    { name: 'ECDH', public: peerPublicKey },
    privateKey,
    256,
  )

  const hkdfKey = await subtle.importKey(
    'raw',
    sharedSecret,
    'HKDF',
    false,
    ['deriveKey'],
  )

  return subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: toArrayBuffer(salt),
      info: toArrayBuffer(
        encodeUtf8(`GhostSignal message key v1:${messageId}`),
      ),
    },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function encryptMessage(
  text: string,
  senderFingerprint: string,
  recipientFingerprint: string,
  recipientAgreementKey: CryptoKey,
  signingPrivateKey: CryptoKey,
  priority: 'normal' | 'urgent',
): Promise<MessageEnvelope> {
  const subtle = subtleCrypto()

  const messageId = globalThis.crypto.randomUUID()
  const timestamp = Date.now()

  const ephemeral = (await subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    ['deriveBits'],
  )) as CryptoKeyPair

  const ephemeralPublicKey = await subtle.exportKey(
    'jwk',
    ephemeral.publicKey,
  )

  const salt = globalThis.crypto.getRandomValues(
    new Uint8Array(32),
  )

  const iv = globalThis.crypto.getRandomValues(
    new Uint8Array(12),
  )

  const unsigned = {
    type: 'ghostsignal-message' as const,
    version: 1 as const,
    messageId,
    senderFingerprint,
    recipientFingerprint,
    timestamp,
    priority,
    ephemeralPublicKey,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: '',
  }

  const aad = messageAdditionalData(unsigned)

  const key = await deriveMessageKey(
    ephemeral.privateKey,
    recipientAgreementKey,
    salt,
    messageId,
  )

  const encrypted = await subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(aad),
      tagLength: 128,
    },
    key,
    toArrayBuffer(encodeUtf8(text)),
  )

  const unsignedEnvelope = {
    ...unsigned,
    ciphertext: bytesToBase64(new Uint8Array(encrypted)),
  }

  const signature = await subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    signingPrivateKey,
    toArrayBuffer(
      encodeUtf8(canonicalize(unsignedEnvelope)),
    ),
  )

  return {
    ...unsignedEnvelope,
    signature: bytesToBase64(new Uint8Array(signature)),
  }
}

export async function verifyEnvelopeSignature(
  envelope: MessageEnvelope,
  senderKeys: ImportedPublicIdentityKeys,
): Promise<boolean> {
  const subtle = subtleCrypto()

  const { signature, ...unsigned } = envelope

  return subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    senderKeys.signing,
    toArrayBuffer(base64ToBytes(signature)),
    toArrayBuffer(
      encodeUtf8(canonicalize(unsigned)),
    ),
  )
}

export async function decryptMessage(
  envelope: MessageEnvelope,
  recipientAgreementPrivateKey: CryptoKey,
): Promise<string> {
  const subtle = subtleCrypto()

  const ephemeralPublicKey = await subtle.importKey(
    'jwk',
    envelope.ephemeralPublicKey,
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    [],
  )

  const key = await deriveMessageKey(
    recipientAgreementPrivateKey,
    ephemeralPublicKey,
    base64ToBytes(envelope.salt),
    envelope.messageId,
  )

  const aad = messageAdditionalData(envelope)

  const decrypted = await subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(base64ToBytes(envelope.iv)),
      additionalData: toArrayBuffer(aad),
      tagLength: 128,
    },
    key,
    toArrayBuffer(base64ToBytes(envelope.ciphertext)),
  )

  return new TextDecoder('utf-8', { fatal: true }).decode(decrypted)
}
