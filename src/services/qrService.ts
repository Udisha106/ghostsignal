import type { IScannerControls } from '@zxing/browser'

import type { IdentityPayload } from '../pairing/identityPayload'
import type { MessageEnvelope, ReceivedMessage } from '../messaging/types'

import { generateIdentityQRCode } from '../qr/qrGenerator'
import { generateMessageQRCode } from '../qr/messageQrGenerator'
import { startQRScanner } from '../qr/qrScanner'
import { startMessageQRScanner } from '../qr/messageQrScanner'

import { addContactFromQR } from './contactService'

/**
 * Generates a QR code for a public identity.
 */
export async function createIdentityQR(
  payload: IdentityPayload,
): Promise<string> {
  return generateIdentityQRCode(payload)
}

/**
 * Generates a QR code for an encrypted message.
 */
export async function createMessageQR(
  envelope: MessageEnvelope,
): Promise<string> {
  return generateMessageQRCode(envelope)
}

/**
 * Starts scanning identity QR codes.
 * Imported contacts are saved as unverified.
 */
export async function scanIdentityQR(
  videoElement: HTMLVideoElement,
  displayName: string,
  onContactImported: (contact: Awaited<ReturnType<typeof addContactFromQR>>) => void,
  onError: (error: Error) => void,
  deviceId?: string,
): Promise<IScannerControls> {
  return startQRScanner(
    videoElement,
    {
      onScan: async (payload) => {
        try {
          const contact = await addContactFromQR(payload, displayName)
          onContactImported(contact)
          return true
        } catch (error) {
          onError(
            error instanceof Error ? error : new Error(String(error)),
          )
          return false
        }
      },
    },
    deviceId,
  )
}

/**
 * Starts scanning encrypted message QR codes.
 */
export async function scanMessageQR(
  videoElement: HTMLVideoElement,
  onMessage: (message: ReceivedMessage) => void,
  onError: (error: Error) => void,
  deviceId?: string,
): Promise<IScannerControls> {
  return startMessageQRScanner(
    videoElement,
    {
      onMessage,
      onError,
    },
    deviceId,
  )
}