import { Router } from 'express'

import { deleteAccountData } from '../lib/account.js'
import { beginAccountDeletion } from '../lib/accountactivity.js'
import { isCrossOrigin } from '../lib/origin.js'
import { Cv } from '../models/Cv.js'
import { User } from '../models/User.js'

export const accountRoutes = Router()

accountRoutes.get('/me', async (req, res) => {
  try {
    const user = await User.findById(req.session.userId)
    if (!user) return res.status(401).json({ error: 'Not signed in' })
    const hasCv = Boolean(await Cv.exists({ userId: user._id }))
    res.json({ email: user.email, name: user.name, lastSyncAt: user.lastSyncAt ?? null, hasCv })
  } catch (err) {
    console.error('[account/me]', err.name, err.code)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

// deletes the account's data, then asks Google to revoke access; 502 if only the revoke failed
accountRoutes.delete('/account', async (req, res) => {
  if (isCrossOrigin(req)) return res.status(403).json({ error: 'Delete your account from Opportune' })
  const userId = req.session.userId
  const finish = beginAccountDeletion(userId)
  if (!finish) return res.status(409).json({ error: 'An account update is in progress. Try again in a moment.' })
  try {
    const result = await deleteAccountData(userId)
    if (!result) return res.status(401).json({ error: 'Not signed in' })
    await new Promise((resolve, reject) => req.session.destroy(err => err ? reject(err) : resolve()))
    res.clearCookie('connect.sid')
    if (!result.revoked) {
      return res.status(502).json({ error: 'Your Opportune data was deleted, but Google access could not be revoked.' })
    }
    res.json({ ok: true })
  } catch (err) {
    console.error('[account/delete]', err.name, err.code)
    res.status(500).json({ error: 'Could not finish deleting your account' })
  } finally {
    finish()
  }
})
