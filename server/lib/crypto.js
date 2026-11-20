import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

// read at call time so a missing or wrong key fails loudly here, not silently later
function key() {
  const bytes = Buffer.from(process.env.TOKEN_KEY || '', 'hex')
  if (bytes.length !== 32) throw new Error('TOKEN_KEY must be 64 hex characters')
  return bytes
}

// output is iv:tag:data in hex; the tag lets decrypt notice any change
export function encrypt(text) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(), iv)
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  return [iv, cipher.getAuthTag(), data].map(part => part.toString('hex')).join(':')
}

export function decrypt(payload) {
  const [iv, tag, data] = payload.split(':').map(part => Buffer.from(part, 'hex'))
  const decipher = createDecipheriv('aes-256-gcm', key(), iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
}
