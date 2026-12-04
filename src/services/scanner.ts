export type ScanErrorKind = 'permission_denied' | 'no_camera' | 'unsupported' | 'unknown'

export class ScannerError extends Error {
  kind: ScanErrorKind
  constructor(kind: ScanErrorKind) {
    super(kind)
    this.kind = kind
  }
}

// TODO Milestone 9: start Developer 2's scanner here. It asks for camera permission,
// reports decoded payloads, and throws ScannerError (or an equivalent) on failure.
export async function startScanner(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 700))
}

export function stopScanner(): void {
  // TODO Milestone 9: stop Developer 2's scanner and release the camera.
}