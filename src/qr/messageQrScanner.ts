
import type { IScannerControls } from '@zxing/browser'
import { receiveMessage } from '../messaging/messageService'
import type { ReceivedMessage } from '../messaging/types'
import { startQRScanner } from './qrScanner'

export type MessageQRScannerOptions = {
  onMessage: (message: ReceivedMessage) => void
  onError: (error: Error) => void
}

/**
 * Scans a message QR code, then authenticates, decrypts and stores it.
 */
export async function startMessageQRScanner(
  videoElement: HTMLVideoElement,
  options: MessageQRScannerOptions,
  deviceId?: string,
): Promise<IScannerControls> {
  return startQRScanner(
    videoElement,
    {
      onScan: (payload) => {
        void receiveMessage(payload)
          .then(options.onMessage)
          .catch((error: unknown) => {
            options.onError(
              error instanceof Error
                ? error
                : new Error(String(error)),
            )
          })
      },
    },
    deviceId,
  )
}
