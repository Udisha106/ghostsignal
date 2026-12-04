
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

let scanCallback:
  | ((result: { getText: () => string } | undefined) => void)
  | undefined

describe('QR scanner', () => {
  beforeEach(() => {
    mockStop.mockReset()
    mockDecode.mockReset()
    scanCallback = undefined
  })

  it('starts scanning and returns scanner controls', async () => {
    mockDecode.mockResolvedValue({ stop: mockStop })

    const controls = await startQRScanner(
      {} as HTMLVideoElement,
      { onScan: vi.fn() },
    )

    expect(mockDecode).toHaveBeenCalled()
    expect(controls).toBeDefined()
  })

  it('processes only the first accepted scan', async () => {
    mockDecode.mockImplementation(async (...args: unknown[]) => {
      scanCallback = args[2] as typeof scanCallback
      return { stop: mockStop }
    })

    const onScan = vi.fn()
    await startQRScanner({} as HTMLVideoElement, { onScan })

    const result = { getText: () => 'valid-payload' }

    scanCallback?.(result)

    await vi.waitFor(() => {
      expect(onScan).toHaveBeenCalledOnce()
      expect(mockStop).toHaveBeenCalledOnce()
    })

    scanCallback?.(result)
    expect(onScan).toHaveBeenCalledOnce()
  })

  it('continues scanning after a rejected scan', async () => {
    mockDecode.mockImplementation(async (...args: unknown[]) => {
      scanCallback = args[2] as typeof scanCallback
      return { stop: mockStop }
    })

    const onScan = vi.fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true)

    await startQRScanner({} as HTMLVideoElement, { onScan })

    scanCallback?.({ getText: () => 'invalid-payload' })

    await vi.waitFor(() => {
      expect(onScan).toHaveBeenCalledTimes(1)
    })

    expect(mockStop).not.toHaveBeenCalled()

    scanCallback?.({ getText: () => 'valid-payload' })

    await vi.waitFor(() => {
      expect(onScan).toHaveBeenCalledTimes(2)
      expect(mockStop).toHaveBeenCalledOnce()
    })
  })

  it('stops the camera scanner manually', () => {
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

    await expect(
      startQRScanner({} as HTMLVideoElement, {
        onScan: vi.fn(),
      }),
    ).rejects.toThrow(
      'Unable to start QR scanner: Permission denied',
    )
  })
})
