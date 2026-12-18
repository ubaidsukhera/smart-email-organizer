import { Router } from 'express'

import { skillCounts } from '../lib/stand.js'

export const standRoutes = Router()

standRoutes.get('/', async (req, res) => {
  try {
    const { month } = req.query
    if (month !== undefined) {
      // YYYY-MM only, with the month from 01 to 12
      const validMonth = typeof month === 'string' && month.length === 7 && /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(month)
      if (!validMonth) return res.status(400).json({ error: 'Use YYYY-MM for month' })
    }
    res.json(await skillCounts(req.session.userId, month))
  } catch (err) {
    console.error('[stand/counts]', err.name, err.code)
    res.status(500).json({ error: 'Something went wrong' })
  }
})
