import { Router } from 'express'
import mongoose from 'mongoose'

import { CATEGORIES, STATUSES } from '../lib/constants.js'
import { Opportunity } from '../models/Opportunity.js'

export const opportunityRoutes = Router()

// until organisation is extracted from the email (CP-30), the sender's domain stands in
const toItem = o => ({
  id: String(o._id),
  subject: o.subject,
  organisation: o.organisation || o.fromDomain,
  category: o.category,
  deadline: o.deadline,
  receivedAt: o.receivedAt,
  status: o.status,
  skills: o.skills,
})

const toDetail = o => ({
  ...toItem(o),
  from: o.from,
  categorySource: o.categorySource,
  applyLink: o.applyLink,
  snippet: o.snippet,
})

// open means no deadline, or a deadline that has not passed
opportunityRoutes.get('/', async (req, res) => {
  try {
    const startOfToday = new Date()
    startOfToday.setUTCHours(0, 0, 0, 0)
    const items = await Opportunity.find({
      userId: req.session.userId,
      $or: [{ deadline: null }, { deadline: { $gte: startOfToday } }],
    }).sort({ receivedAt: -1 })
    res.json({ items: items.map(toItem) })
  } catch (err) {
    console.error('[opportunities/list]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

opportunityRoutes.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
    const opp = await Opportunity.findOne({ _id: req.params.id, userId: req.session.userId })
    if (!opp) return res.status(404).json({ error: 'Not found' })
    res.json(toDetail(opp))
  } catch (err) {
    console.error('[opportunities/get]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

// the sender rule that a category change should also save is added in CP-38
opportunityRoutes.patch('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
    const { status, category } = req.body ?? {}
    if (status !== undefined && !STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status' })
    if (category !== undefined && !CATEGORIES.includes(category)) return res.status(400).json({ error: 'Unknown type' })
    const changes = {}
    if (status !== undefined) changes.status = status
    if (category !== undefined) Object.assign(changes, { category, categorySource: 'user' })
    const opp = await Opportunity.findOneAndUpdate(
      { _id: req.params.id, userId: req.session.userId },
      { $set: changes },
      { returnDocument: 'after' },
    )
    if (!opp) return res.status(404).json({ error: 'Not found' })
    res.json(toDetail(opp))
  } catch (err) {
    console.error('[opportunities/patch]', err)
    res.status(500).json({ error: 'Something went wrong' })
  }
})
