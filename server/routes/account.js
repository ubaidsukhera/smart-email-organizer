import { Router } from 'express'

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
    console.error('[account/me]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})
