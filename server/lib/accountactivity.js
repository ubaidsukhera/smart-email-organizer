import { User } from '../models/User.js'

// in this server process only: writes running per user, and users being deleted
const writes = new Map()
const deleting = new Set()

export function beginAccountWrite(userId) {
  const id = String(userId)
  if (deleting.has(id)) return null
  writes.set(id, (writes.get(id) ?? 0) + 1)
  return () => {
    const remaining = writes.get(id) - 1
    if (remaining) writes.set(id, remaining)
    else writes.delete(id)
  }
}

// wraps a write route: 409 while the account is being deleted, 401 if the user no longer exists
export function accountWrite(handler) {
  return async (req, res) => {
    const userId = req.session.userId
    const finish = beginAccountWrite(userId)
    if (!finish) return res.status(409).json({ error: 'Account deletion is in progress' })
    try {
      if (!await User.exists({ _id: userId })) return res.status(401).json({ error: 'Not signed in' })
      await handler(req, res)
    } catch (err) {
      console.error('[account/write]', err.name, err.code)
      res.status(500).json({ error: 'Something went wrong' })
    } finally {
      finish()
    }
  }
}

export function beginAccountDeletion(userId) {
  const id = String(userId)
  if (writes.has(id) || deleting.has(id)) return null
  deleting.add(id)
  return () => deleting.delete(id)
}
