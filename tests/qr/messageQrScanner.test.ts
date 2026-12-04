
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

  let scannedCallback:
    | ((text: string) => void | boolean | Promise<void | boolean>)
    | undefined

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
    const result = await startMessageQRScanner(video, {
      onMessage: vi.fn(),
      onError: vi.fn(),
    })

    expect(result).toBe(controls)
    expect(startQRScanner).toHaveBeenCalledOnce()
  })

  it('accepts a valid received message and stops scanning', async () => {
    const received = {
      envelope: {} as never,
      text: 'Emergency message',
    }

    vi.mocked(receiveMessage).mockResolvedValue(received)

    const onMessage = vi.fn()
    const onError = vi.fn()

    await startMessageQRScanner(video, { onMessage, onError })

    const result = await scannedCallback?.('valid-payload')

    expect(result).toBe(true)
    expect(receiveMessage).toHaveBeenCalledWith('valid-payload')
    expect(onMessage).toHaveBeenCalledWith(received)
    expect(onError).not.toHaveBeenCalled()
  })

  it('rejects an invalid message but allows another scan', async () => {
    vi.mocked(receiveMessage).mockRejectedValue(
      new Error('Message signature verification failed.'),
    )

    const onMessage = vi.fn()
    const onError = vi.fn()

    await startMessageQRScanner(video, { onMessage, onError })

    const result = await scannedCallback?.('invalid-payload')

    expect(result).toBe(false)
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Message signature verification failed.',
      }),
    )
    expect(onMessage).not.toHaveBeenCalled()
  })
})
