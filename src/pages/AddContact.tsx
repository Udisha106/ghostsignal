import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { IScannerControls } from '@zxing/browser'
import { Button, Card, Input, Notification, QRContainer } from '../components'
import { useContacts } from '../hooks/useContacts'
import { useIdentity } from '../hooks/useIdentity'
import { createIdentityQR, scanIdentityQR } from '../services/qrService'
import { storedContactToContact } from '../services/contacts'
import type { IdentityPayload } from '../pairing/identityPayload'

type ScanPhase = 'idle' | 'scanning' | 'importing' | 'error'

export default function AddContact() {
  const navigate = useNavigate()
  const { identity } = useIdentity()
  const { addContact } = useContacts()

  // --- Identity QR image ---
  const [identityQR, setIdentityQR] = useState<string | null>(null)
  const [qrError, setQrError] = useState<string | null>(null)

  useEffect(() => {
    if (!identity?.publicIdentityPayload) return

    let active = true

    async function generate() {
      try {
        const payload = JSON.parse(identity!.publicIdentityPayload) as IdentityPayload
        const dataUrl = await createIdentityQR(payload)
        if (active) setIdentityQR(dataUrl)
      } catch (error) {
        if (active) {
          setQrError(
            error instanceof Error ? error.message : 'Could not generate identity QR.',
          )
        }
      }
    }

    void generate()

    return () => {
      active = false
    }
  }, [identity?.publicIdentityPayload])

  // --- Camera scanner ---
  const videoRef = useRef<HTMLVideoElement>(null)
  const controlsRef = useRef<IScannerControls | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [scanPhase, setScanPhase] = useState<ScanPhase>('idle')
  const [scanError, setScanError] = useState<string | null>(null)

  // Stop camera tracks whenever we leave scanning phase or unmount.
  useEffect(() => {
    return () => {
      controlsRef.current?.stop()
      controlsRef.current = null
    }
  }, [])

  function stopScanner() {
    controlsRef.current?.stop()
    controlsRef.current = null
    setScanPhase('idle')
  }

  async function handleStartScan() {
    const name = displayName.trim()
    if (!name) return

    if (!videoRef.current) {
      setScanError('Camera element not ready. Please try again.')
      setScanPhase('error')
      return
    }

    setScanPhase('scanning')
    setScanError(null)

    try {
      const controls = await scanIdentityQR(
        videoRef.current,
        name,
        (storedContact) => {
          // Scanner succeeded — convert to frontend type, add to context, and navigate.
          const contact = storedContactToContact(storedContact)
          setScanPhase('importing')
          addContact(contact)
          navigate(`/contacts/${contact.id}`)
        },
        (error) => {
          setScanPhase('error')
          setScanError(error.message)
          controlsRef.current?.stop()
          controlsRef.current = null
        },
      )
      controlsRef.current = controls
    } catch (error) {
      setScanPhase('error')
      setScanError(
        error instanceof Error ? error.message : 'Could not start camera.',
      )
    }
  }

  const nameError =
    displayName.length > 0 && displayName.trim().length < 2
      ? 'Name must be at least 2 characters.'
      : undefined

  const canScan = displayName.trim().length >= 2 && scanPhase !== 'scanning' && scanPhase !== 'importing'

  return (
    <div className="space-y-4">
      <h1 className="font-mono text-xl uppercase tracking-wider text-pager-500">
        Add contact
      </h1>

      <Notification tone="info" title="Pair in person">
        New contacts are always unverified until you compare fingerprints and confirm.
      </Notification>

      <QRContainer
        title="1. Show your pairing QR"
        caption={`Let your contact scan this. You are ${identity?.displayName ?? 'unknown'}.`}
      >
        {qrError ? (
          <span className="text-center font-mono text-xs text-red-500">{qrError}</span>
        ) : identityQR ? (
          <img
            src={identityQR}
            alt="Your identity QR code"
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-center font-mono text-xs text-ink-800">
            {identity ? 'Generating…' : 'No identity loaded'}
          </span>
        )}
      </QRContainer>

      <Card title="2. Scan their pairing QR">
        <Input
          label="Their display name"
          placeholder="e.g. Alex"
          hint="A local label for this contact on your device."
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          error={nameError}
        />

        {/* Video element is always mounted so we can pass the ref to the scanner. */}
        <div className={`mt-4 overflow-hidden rounded-md bg-black ${scanPhase === 'scanning' ? 'block' : 'hidden'}`}>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            ref={videoRef}
            className="w-full"
            autoPlay
            playsInline
            muted
          />
        </div>

        {scanPhase === 'error' && scanError && (
          <div className="mt-3">
            <Notification tone="error" title="Scan failed">
              {scanError}
            </Notification>
          </div>
        )}

        <div className="mt-3 flex gap-3">
          {scanPhase !== 'scanning' ? (
            <Button
              fullWidth
              onClick={() => void handleStartScan()}
              disabled={!canScan}
            >
              {scanPhase === 'importing' ? 'Importing…' : 'Start camera scan'}
            </Button>
          ) : (
            <Button variant="secondary" fullWidth onClick={stopScanner}>
              Cancel scan
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}
