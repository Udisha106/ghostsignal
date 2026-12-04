
import { openDB, type DBSchema } from 'idb'
import type { PublicIdentityKeys } from '../crypto/types'

export type StoredIdentity = {
  id: 'local'
  signingPrivateKey: CryptoKey
  agreementPrivateKey: CryptoKey
  publicKeys: PublicIdentityKeys
  fingerprint: string
  createdAt: number
}


export type StoredContact = {
  id: string
  displayName: string
  publicKeys: PublicIdentityKeys
  fingerprint: string
  createdAt: number
  verifiedAt: number | null
}

interface GhostSignalDB extends DBSchema {
  identities: {
    key: string
    value: StoredIdentity
  }
  contacts: {
    key: string
    value: StoredContact
    indexes: {
      'by-fingerprint': string
    }
  }
}

export const DB_NAME = 'ghostsignal-db'
export const DB_VERSION = 3

export async function openDatabase() {
  return openDB<GhostSignalDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (!db.objectStoreNames.contains('identities')) {
        db.createObjectStore('identities', {
          keyPath: 'id',
        })
      }

      if (!db.objectStoreNames.contains('contacts')) {
        const contacts = db.createObjectStore('contacts', {
          keyPath: 'id',
        })

        contacts.createIndex('by-fingerprint', 'fingerprint', {
          unique: true,
        })
      } else if (oldVersion < 3) {
        const transaction = db.transaction('contacts', 'versionchange')
        const contacts = transaction.objectStore('contacts')

        if (!contacts.indexNames.contains('by-fingerprint')) {
          contacts.createIndex('by-fingerprint', 'fingerprint', {
            unique: true,
          })
        }
      }
    },
  })
}
