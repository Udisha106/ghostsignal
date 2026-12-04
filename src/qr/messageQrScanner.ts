
import type { IScannerControls } from '@zxing/browser'
import { receiveMessage } from '../messaging/messageService'
import type { ReceivedMessage } from '../messaging/types'
import { startQRScanner } from './qrScanner'

export type MessageQRScannerOptions = {
  onMessage: (message: ReceivedMessage) => void
  onError: (error: Error) => void
}

/**
 * Scans a message QR code and authenticates, decrypts and stores it.
 * Invalid messages do not permanently stop the scanner.
 */
export async function startMessageQRScanner(
  videoElement: HTMLVideoElement,
  options: MessageQRScannerOptions,
  deviceId?: string,
): Promise<IScannerControls> {
  return startQRScanner(
    videoElement,
    {
      onScan: async (payload) => {
        let received: ReceivedMessage

        try {
          received = await receiveMessage(payload)
        } catch (error) {
          options.onError(
            error instanceof Error
              ? error
              : new Error(String(error)),
          )

          return false
        }

        options.onMessage(received)
        return true
      },
    },
    deviceId,
  )
}
