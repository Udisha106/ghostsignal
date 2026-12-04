
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { IScannerControls } from '@zxing/browser'
import { receiveMessage } from '../../src/messaging/messageService'
import { startQRScanner } from '../../src/qr/qrScanner'
import { startMessageQRScanner } from '../../src/qr/messageQrScanner'

vi.mock('../../src/messaging/messageService', () => ({
  receiveMessage: vi.fn(),
}))

vi.mock('../../src/qr/qrScanner', () => ({
  startQRScanner: vi.fn(),
}))

describe('Message QR scanner', () => {
  const video = {} as HTMLVideoElement
  const controls = { stop: vi.fn() } as unknown as IScannerControls

  let scannedCallback: ((text: string) => void) | undefined

  beforeEach(() => {
    vi.clearAllMocks()
    scannedCallback = undefined

    vi.mocked(startQRScanner).mockImplementation(
      async (_video, options) => {
        scannedCallback = options.onScan
        return controls
      },
    )
  })

  it('starts the existing QR scanner', async () => {
    const onMessage = vi.fn()
    const onError = vi.fn()

    const result = await startMessageQRScanner(video, {
      onMessage,
      onError,
    })

    expect(result).toBe(controls)
    expect(startQRScanner).toHaveBeenCalled()
  })

  it('passes scanned QR data to receiveMessage', async () => {
    const received = {
      envelope: {} as never,
      text: 'Emergency message',
    }

    vi.mocked(receiveMessage).mockResolvedValue(received)

    const onMessage = vi.fn()
    const onError = vi.fn()

    await startMessageQRScanner(video, {
      onMessage,
      onError,
    })

    scannedCallback?.('encrypted-message-payload')

    await vi.waitFor(() => {
      expect(receiveMessage).toHaveBeenCalledWith(
        'encrypted-message-payload',
      )
      expect(onMessage).toHaveBeenCalledWith(received)
    })

    expect(onError).not.toHaveBeenCalled()
  })

  it('reports invalid or rejected messages through onError', async () => {
    vi.mocked(receiveMessage).mockRejectedValue(
      new Error('Message signature verification failed.'),
    )

    const onMessage = vi.fn()
    const onError = vi.fn()

    await startMessageQRScanner(video, {
      onMessage,
      onError,
    })

    scannedCallback?.('invalid-payload')

    await vi.waitFor(() => {
      expect(onError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Message signature verification failed.',
        }),
      )
    })

    expect(onMessage).not.toHaveBeenCalled()
  })
})
