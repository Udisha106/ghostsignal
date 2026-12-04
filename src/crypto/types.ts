export type IdentityKeyPairs = {
  signing: CryptoKeyPair
  agreement: CryptoKeyPair
}

export type PublicIdentityKeys = {
  signing: JsonWebKey
  agreement: JsonWebKey
}

export type ImportedPublicIdentityKeys = {
  signing: CryptoKey
  agreement: CryptoKey
}