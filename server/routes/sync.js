import { Router } from 'express'

import { isTokenExpired } from '../lib/google.js'
import { syncUser } from '../lib/sync.js'
import { User } from '../models/User.js'

export const syncRoutes = Router()

syncRoutes.post('/', async (req, res) => {
  try {
    const user = await User.findById(req.session.userId)
    if (!user?.encryptedRefreshToken) return res.status(401).json({ error: 'Google sign-in expired' })
    res.json(await syncUser(user))
  } catch (err) {
    if (isTokenExpired(err)) return res.status(401).json({ error: 'Google sign-in expired' })
    console.error('[sync/run]', err.code, err.message)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

syncRoutes.get('/status', async (req, res) => {
  try {
    const user = await User.findById(req.session.userId)
    if (!user) return res.status(401).json({ error: 'Not signed in' })
    const { found, stored, sorted } = user.syncCounts
    res.json({ stage: user.syncStage ?? null, found, stored, sorted, done: user.syncStage === 'done' })
  } catch (err) {
    console.error('[sync/status]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})
