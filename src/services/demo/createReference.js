// No 0/O or 1/I, so a reference is easy to read out over the phone.
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const LENGTH = 6

export function createReference() {
  const bytes = crypto.getRandomValues(new Uint8Array(LENGTH))
  return `RL-${Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('')}`
}
