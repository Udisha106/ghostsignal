
import {
  BrowserQRCodeReader,
  type IScannerControls,
} from '@zxing/browser'

export type QRScannerOptions = {
  /**
   * Return false to continue scanning.
   * Return true or void to stop after this scan.
   */
  onScan: (text: string) => void | boolean | Promise<void | boolean>
}

/**
 * Starts the device camera and scans QR codes.
 */
export async function startQRScanner(
  videoElement: HTMLVideoElement,
  options: QRScannerOptions,
  deviceId?: string,
): Promise<IScannerControls> {
  if (!videoElement) {
    throw new Error('A video element is required.')
  }

  const reader = new BrowserQRCodeReader()

  let controls: IScannerControls | undefined
  let hasScanned = false
  let isProcessing = false

  try {
    const startedControls = await reader.decodeFromVideoDevice(
      deviceId ?? undefined,
      videoElement,
      (result) => {
        if (!result || hasScanned || isProcessing) return

        isProcessing = true

        void (async () => {
          try {
            const shouldStop = await options.onScan(result.getText())

            if (shouldStop !== false) {
              hasScanned = true
              controls?.stop()
            }
          } catch {
            // Allow another scan if processing fails.
          } finally {
            if (!hasScanned) {
              isProcessing = false
            }
          }
        })()
      },
    )

    controls = startedControls

    // Handles a scan that completed before controls were assigned.
    if (hasScanned) {
      controls.stop()
    }

    return controls
  } catch (error) {
    throw new Error(
      `Unable to start QR scanner: ${
        error instanceof Error ? error.message : String(error)
      }`,
    )
  }
}

/**
 * Stops the camera scanner.
 */
export function stopQRScanner(controls: IScannerControls): void {
  controls.stop()
}
