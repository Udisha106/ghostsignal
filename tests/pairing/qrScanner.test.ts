
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { mockStop, mockDecode } = vi.hoisted(() => ({
  mockStop: vi.fn(),
  mockDecode: vi.fn(),
}))

vi.mock('@zxing/browser', () => ({
  BrowserQRCodeReader: class {
    decodeFromVideoDevice = mockDecode
  },
}))

import {
  startQRScanner,
  stopQRScanner,
} from '../../src/qr/qrScanner'

let scanCallback: ((...args: any[]) => void) | undefined

describe('QR scanner', () => {
  beforeEach(() => {
    mockStop.mockReset()
    mockDecode.mockReset()
    scanCallback = undefined
  })

  it('starts scanning and returns scanner controls', async () => {
    mockDecode.mockResolvedValue({ stop: mockStop })

    const video = {} as HTMLVideoElement
    const onScan = vi.fn()

    const controls = await startQRScanner(video, { onScan })

    expect(mockDecode).toHaveBeenCalled()
    expect(controls).toBeDefined()
  })

  it('processes only the first successful scan', async () => {
    mockDecode.mockImplementation(async (...args: unknown[]) => {
      scanCallback = args[2] as (...callbackArgs: any[]) => void
      return { stop: mockStop }
    })

    const onScan = vi.fn()
    const video = {} as HTMLVideoElement

    await startQRScanner(video, { onScan })

    const result = { getText: () => 'ghostsignal-test-payload' }

    scanCallback?.(result, undefined, { stop: mockStop })
    scanCallback?.(result, undefined, { stop: mockStop })

    expect(onScan).toHaveBeenCalledOnce()
    expect(onScan).toHaveBeenCalledWith('ghostsignal-test-payload')
  })

  it('stops the camera scanner', () => {
    stopQRScanner({ stop: mockStop } as never)

    expect(mockStop).toHaveBeenCalledOnce()
  })

  it('rejects a missing video element', async () => {
    await expect(
      startQRScanner(null as unknown as HTMLVideoElement, {
        onScan: vi.fn(),
      }),
    ).rejects.toThrow('A video element is required.')
  })

  it('reports camera startup errors', async () => {
    mockDecode.mockRejectedValue(new Error('Permission denied'))

    const video = {} as HTMLVideoElement

    await expect(
      startQRScanner(video, { onScan: vi.fn() }),
    ).rejects.toThrow('Unable to start QR scanner: Permission denied')
  })
})
