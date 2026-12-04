
import QRCode from 'qrcode'

const fingerprint = `GS1-${Array(16).fill('ABCD').join(' ')}`

function createEnvelope(messageLength) {
  return {
    type: 'ghostsignal-message',
    version: 1,
    messageId: '123e4567-e89b-12d3-a456-426614174000',
    senderFingerprint: fingerprint,
    recipientFingerprint: fingerprint,
    timestamp: Date.now(),
    priority: 'normal',
    ephemeralPublicKey: {
      kty: 'EC',
      crv: 'P-256',
      x: 'A'.repeat(43),
      y: 'A'.repeat(43),
    },
    salt: Buffer.alloc(32).toString('base64'),
    iv: Buffer.alloc(12).toString('base64'),
    ciphertext: Buffer.alloc(messageLength + 16).toString('base64'),
    signature: Buffer.alloc(64).toString('base64'),
  }
}

function fitsInQR(messageLength) {
  const payload = JSON.stringify(createEnvelope(messageLength))

  try {
    QRCode.create(payload, {
      errorCorrectionLevel: 'M',
    })

    return true
  } catch {
    return false
  }
}

let low = 0
let high = 2000

while (low < high) {
  const middle = Math.ceil((low + high) / 2)

  if (fitsInQR(middle)) {
    low = middle
  } else {
    high = middle - 1
  }
}

console.log('QR error correction: M')
console.log('Maximum ASCII message bytes:', low)
console.log('Fits at measured limit:', fitsInQR(low))
console.log('Fits one byte above:', fitsInQR(low + 1))
