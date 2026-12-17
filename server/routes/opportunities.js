import { Router } from 'express'
import mongoose from 'mongoose'

import { accountWrite } from '../lib/accountactivity.js'
import { CATEGORIES, STATUSES } from '../lib/constants.js'
import { decrypt } from '../lib/crypto.js'
import { gmailFor, isTokenExpired, readEmail } from '../lib/google.js'
import { isCrossOrigin } from '../lib/origin.js'
import { requirementsOf } from '../lib/requirements.js'
import { splitForward } from '../lib/sync.js'
import { Opportunity } from '../models/Opportunity.js'
import { SenderRule } from '../models/SenderRule.js'
import { User } from '../models/User.js'

export const opportunityRoutes = Router()

// organisation comes from extraction; the sender's domain is the fallback
const toItem = o => ({
  id: String(o._id),
  subject: o.subject,
  organisation: o.organisation || o.fromDomain,
  category: o.category,
  deadline: o.deadline,
  receivedAt: o.receivedAt,
  status: o.status,
  skills: o.skills,
  needsReview: o.needsReview,
})

// authuser opens the right account when several are signed in to Gmail
const gmailLink = (o, email) => `https://mail.google.com/mail/?authuser=${encodeURIComponent(email)}#all/${o.gmailId}`

const toDetail = (o, email) => ({
  ...toItem(o),
  gmailLink: gmailLink(o, email),
  from: o.from,
  categorySource: o.categorySource,
  confidence: o.confidence,
  // only a web address is ever sent as a link
  applyLink: /^https?:\/\//i.test(o.applyLink) ? o.applyLink : null,
  howToApply: o.howToApply,
  requirements: o.requirements ?? [],
  snippet: o.snippet,
})

// open means no deadline, or a deadline that has not passed
opportunityRoutes.get('/', async (req, res) => {
  try {
    const startOfToday = new Date()
    startOfToday.setUTCHours(0, 0, 0, 0)
    const filter = { userId: req.session.userId }
    if (req.query.tracked === '1') filter.status = { $in: STATUSES.filter(status => status !== 'none') }
    else filter.$or = [{ deadline: null }, { deadline: { $gte: startOfToday } }]
    const items = await Opportunity.find(filter).sort({ receivedAt: -1 })
    res.json({ items: items.map(toItem) })
  } catch (err) {
    console.error('[opportunities/list]', err.name, err.code)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

opportunityRoutes.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
    const opp = await Opportunity.findOne({ _id: req.params.id, userId: req.session.userId })
    if (!opp) return res.status(404).json({ error: 'Not found' })
    const user = await User.findById(req.session.userId, 'email')
    res.json(toDetail(opp, user.email))
  } catch (err) {
    console.error('[opportunities/get]', err.name, err.code)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

// drops the *bold* marks and long runs of blank lines left by the html
const tidy = text => text.replace(/\*/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()

// the whole email, read from Gmail when the detail page opens; nothing of it is stored
opportunityRoutes.get('/:id/email', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
    const opp = await Opportunity.findOne({ _id: req.params.id, userId: req.session.userId })
    if (!opp) return res.status(404).json({ error: 'Not found' })
    const user = await User.findById(req.session.userId)
    if (!user?.encryptedRefreshToken) return res.status(401).json({ error: 'Google sign-in expired' })
    const { note, header, message } = splitForward(await readEmail(gmailFor(decrypt(user.encryptedRefreshToken)), opp.gmailId))
    res.json({
      message: tidy(message),
      note: tidy(note),
      originalFrom: header.match(/From:\s*(.*)/i)?.[1].trim() || null,
      requirements: opp.requirements?.length ? opp.requirements : requirementsOf(message),
    })
  } catch (err) {
    if (isTokenExpired(err)) return res.status(401).json({ error: 'Google sign-in expired' })
    console.error('[opportunities/email]', err.name, err.code)
    res.status(502).json({ error: 'Could not read the email from Gmail' })
  }
})

// a sender rule is saved only if the sender's other emails agree with it, so a forwarder who sends every kind of mail gets none
async function saveSenderRule(opp, category) {
  if (!opp.fromAddress) return false
  const others = await Opportunity.distinct('category', { userId: opp.userId, fromAddress: opp.fromAddress, _id: { $ne: opp._id } })
  if (others.some(other => other !== category && other !== 'other')) return false
  await SenderRule.updateOne({ userId: opp.userId, fromAddress: opp.fromAddress }, { $set: { category } }, { upsert: true })
  return true
}

// a category sent back unchanged confirms a Maybe item; a changed one is a correction
opportunityRoutes.patch('/:id', accountWrite(async (req, res) => {
  try {
    if (isCrossOrigin(req)) return res.status(403).json({ error: 'Update your opportunity from Opportune' })
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
    const { status, category } = req.body ?? {}
    if (status !== undefined && !STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status' })
    if (category !== undefined && !CATEGORIES.includes(category)) return res.status(400).json({ error: 'Unknown type' })
    const opp = await Opportunity.findOne({ _id: req.params.id, userId: req.session.userId })
    if (!opp) return res.status(404).json({ error: 'Not found' })
    const ruleSaved = category !== undefined && category !== opp.category && (await saveSenderRule(opp, category))
    const changes = {}
    if (status !== undefined) changes.status = status
    if (category !== undefined) Object.assign(changes, { category, categorySource: 'user', needsReview: false })
    const updated = await Opportunity.findOneAndUpdate({ _id: opp._id, userId: req.session.userId }, { $set: changes }, { returnDocument: 'after' })
    if (!updated) return res.status(404).json({ error: 'Not found' })
    const user = await User.findById(req.session.userId, 'email')
    res.json({ ...toDetail(updated, user.email), ruleSaved })
  } catch (err) {
    console.error('[opportunities/patch]', err.name, err.code)
    res.status(500).json({ error: 'Something went wrong' })
  }
}))
