import { randomBytes } from 'node:crypto'

import { decrypt, encrypt } from '../lib/crypto.js'

process.env.TOKEN_KEY = randomBytes(32).toString('hex')
const token = 'a-fake-refresh-token'
const sealed = encrypt(token)

const fails = (label, run) => {
  try {
    run()
    console.log('FAIL:', label)
    process.exitCode = 1
  } catch {
    console.log('ok:', label)
  }
}

console.log(decrypt(sealed) === token ? 'ok: round trip returns the original' : 'FAIL: round trip')
console.log(encrypt(token) !== sealed ? 'ok: same text encrypts differently each time' : 'FAIL: repeated output')
console.log(sealed.includes(token) ? 'FAIL: token visible' : 'ok: token not visible in the output')

const goodKey = process.env.TOKEN_KEY
process.env.TOKEN_KEY = randomBytes(32).toString('hex')
fails('wrong key is rejected', () => decrypt(sealed))
process.env.TOKEN_KEY = goodKey
fails('changed data is rejected', () => decrypt(sealed.slice(0, -1) + (sealed.endsWith('0') ? '1' : '0')))
process.env.TOKEN_KEY = 'short'
fails('bad key length is rejected', () => encrypt(token))
