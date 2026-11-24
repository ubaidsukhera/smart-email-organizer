import { Opportunity } from '../models/Opportunity.js'
import { User } from '../models/User.js'
import { BATCH_SIZE, SNIPPET_LENGTH, SYNC_DAYS, SYNC_TERMS } from './constants.js'
import { decrypt } from './crypto.js'
import { fetchMessage, gmailFor, isTokenExpired, listMessageIds } from './google.js'

const running = new Map()

// first sync looks back 2 weeks; later ones start a day before the last sync, and duplicates are skipped anyway
function searchQuery(user) {
  if (!user.lastSyncAt) return `newer_than:${SYNC_DAYS}d (${SYNC_TERMS})`
  return `after:${Math.floor(user.lastSyncAt.getTime() / 1000) - 86400} (${SYNC_TERMS})`
}

const domainOf = from => from.match(/@([^>\s]+)/)?.[1].toLowerCase() || ''
export const snippetOf = text => text.replace(/\s+/g, ' ').trim().slice(0, SNIPPET_LENGTH)

async function progress(user, stage, counts = {}) {
  const set = { syncStage: stage }
  for (const [name, value] of Object.entries(counts)) set[`syncCounts.${name}`] = value
  await User.updateOne({ _id: user._id }, { $set: set })
}

async function run(user) {
  const gmail = gmailFor(decrypt(user.encryptedRefreshToken))
  await progress(user, 'searching', { found: 0, stored: 0, sorted: 0 })
  const ids = await listMessageIds(gmail, searchQuery(user))
  await progress(user, 'reading', { found: ids.length })

  const known = new Set(await Opportunity.find({ userId: user._id, gmailId: { $in: ids } }).distinct('gmailId'))
  const fresh = ids.filter(id => !known.has(id))
  let stored = 0
  let failed = 0
  for (let i = 0; i < fresh.length; i += BATCH_SIZE) {
    const results = await Promise.allSettled(fresh.slice(i, i + BATCH_SIZE).map(id => fetchMessage(gmail, id)))
    const messages = []
    for (const result of results) {
      if (result.status === 'fulfilled') messages.push(result.value)
      else if (isTokenExpired(result.reason)) throw result.reason // every later fetch would fail too
      else {
        failed++ // skip this one; log only the code and message, never the email
        console.error('[sync/message]', result.reason?.code, result.reason?.message)
      }
    }
    // only the short snippet is kept; the full text is dropped when this loop moves on
    await Opportunity.insertMany(
      messages.map(m => ({
        userId: user._id,
        gmailId: m.id,
        from: m.from,
        fromDomain: domainOf(m.from),
        subject: m.subject,
        snippet: snippetOf(m.text),
        receivedAt: m.receivedAt,
      })),
    )
    stored += messages.length
    await progress(user, 'reading', { stored })
  }

  // if any message failed, keep the old lastSyncAt so the next sync looks at the same days again (stored ones are skipped)
  const set = { syncStage: 'done' }
  if (!failed) set.lastSyncAt = new Date()
  await User.updateOne({ _id: user._id }, { $set: set })
  const total = await Opportunity.countDocuments({ userId: user._id })
  return { added: stored, failed, total, lastSyncAt: set.lastSyncAt ?? user.lastSyncAt ?? null }
}

// a second request while one is running (a double click, a page reload) waits for the same run
export function syncUser(user) {
  const key = String(user._id)
  if (!running.has(key)) running.set(key, run(user).finally(() => running.delete(key)))
  return running.get(key)
}
