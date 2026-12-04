
import {
  BrowserQRCodeReader,
  type IScannerControls,
} from '@zxing/browser'

export type QRScannerOptions = {
  onScan: (text: string) => void
}

/**
 * Starts the device camera and scans for a QR code.
 * Returns controls that can stop the camera.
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
  let hasScanned = false

  try {
    const controls = await reader.decodeFromVideoDevice(
      deviceId ?? undefined,
      videoElement,
      (result) => {
        // Only accept the first successful scan.
        if (result && !hasScanned) {
          hasScanned = true
          options.onScan(result.getText())
        }
      },
    )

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
