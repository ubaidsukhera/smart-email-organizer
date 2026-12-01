import '../../lib/dns.js'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import mongoose from 'mongoose'

import { BATCH_SIZE, SYNC_TERMS } from '../../lib/constants.js'
import { decrypt } from '../../lib/crypto.js'
import { fetchMessage, gmailFor, isTokenExpired, listMessageIds } from '../../lib/google.js'
import { snippetOf } from '../../lib/sync.js'
import { User } from '../../models/User.js'
import { shuffled } from './shuffle.js'

// one-off, for hand labelling: reads the last N days of mail into local/mails.json. Nothing is written to the database.
// Every email our search finds, plus 100 random emails it does not, so we can see what the search misses.
const [email, days = '90', mode] = process.argv.slice(2) // mode 'refresh' re-reads the text of emails already saved, adds none
if (!email || process.env.NODE_ENV === 'production') {
  console.error('Usage: node --env-file=.env scripts/label/pull.js you@example.com [days] [refresh]  (not for production)')
  process.exit(1)
}

const OTHERS = 100
const EXCERPT = 1500 // characters of the body kept for labelling and for the comparison; local only
const dir = new URL('../../../local/', import.meta.url)
const file = new URL('mails.json', dir)
mkdirSync(dir, { recursive: true })

await mongoose.connect(process.env.MONGODB_URI)
const user = await User.findOne({ email })
await mongoose.disconnect()
if (!user?.encryptedRefreshToken) {
  console.log('No signed-in user with that email. Sign in once first.')
  process.exit(1)
}
const gmail = gmailFor(decrypt(user.encryptedRefreshToken))

// sent mail and drafts are our own writing, so they are left out
const base = `newer_than:${days}d -in:sent -in:drafts`
const matched = new Set(await listMessageIds(gmail, `${base} (${SYNC_TERMS})`, 5000))
const everything = await listMessageIds(gmail, base, 5000)
const others = shuffled(everything.filter(id => !matched.has(id)).sort(), 7).slice(0, OTHERS)
const wanted = [...matched, ...others]

const mails = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
const have = new Set(mails.map(m => m.id))
const withText = new Set(mails.filter(m => m.text).map(m => m.id))
const excerptOf = text => text.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim().slice(0, EXCERPT)
const category = labels => labels.find(l => l.startsWith('CATEGORY_'))?.slice(9).toLowerCase() || 'none'

async function fetchAll(ids) {
  const failed = []
  for (let i = 0; i < ids.length; i += BATCH_SIZE) {
    const batch = ids.slice(i, i + BATCH_SIZE)
    const results = await Promise.allSettled(batch.map(id => fetchMessage(gmail, id)))
    results.forEach((result, k) => {
      if (result.status === 'fulfilled') {
        const m = result.value
        const mail = {
          id: m.id, from: m.from, subject: m.subject, snippet: snippetOf(m.text), text: excerptOf(m.text),
          receivedAt: m.receivedAt, gmailCategory: category(m.labels), inQuery: matched.has(m.id),
        }
        const at = mails.findIndex(x => x.id === m.id)
        if (at < 0) mails.push(mail)
        else mails[at] = { ...mails[at], snippet: mail.snippet, text: mail.text } // keep the saved fields, add the text
      } else if (isTokenExpired(result.reason)) {
        throw result.reason
      } else {
        failed.push(batch[k])
        console.error('[pull]', result.reason?.code, result.reason?.message)
      }
    })
    writeFileSync(file, JSON.stringify(mails)) // saved after every batch, so a stop loses nothing
    process.stdout.write(`\r${mails.length} saved, ${todo.length} to read`)
  }
  return failed
}

// refresh re-reads saved emails that have no text yet; otherwise only emails not saved yet are read
const todo = mode === 'refresh' ? everything.filter(id => have.has(id) && !withText.has(id)) : wanted.filter(id => !have.has(id))
let failed = await fetchAll(todo)
if (failed.length) {
  console.log(`\n${failed.length} failed, trying them once more in 30 seconds`)
  await new Promise(resolve => setTimeout(resolve, 30000))
  failed = await fetchAll(failed)
}
console.log(`\nSaved ${mails.length} emails to local/mails.json (${matched.size} found by our search, ${others.length} random others).`)
if (failed.length) console.log(`${failed.length} could not be read. Run the same command again to add them.`)
const count = {}
for (const m of mails) count[m.gmailCategory] = (count[m.gmailCategory] || 0) + 1
console.log('By Gmail category:', count)
