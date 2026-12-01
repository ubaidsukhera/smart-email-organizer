import '../lib/dns.js'
import mongoose from 'mongoose'

import { Cv } from '../models/Cv.js'
import { Opportunity } from '../models/Opportunity.js'
import { SenderRule } from '../models/SenderRule.js'
import { User } from '../models/User.js'

// saves test documents, tries to save each one twice, then removes them all
const rejectsDuplicate = async (label, save) => {
  try {
    await save()
    console.log('FAIL:', label, 'was saved twice')
    process.exitCode = 1
  } catch (err) {
    console.log(err.code === 11000 ? `ok: duplicate ${label} rejected` : `FAIL: ${label}: ${err.message}`)
    if (err.code !== 11000) process.exitCode = 1
  }
}

await mongoose.connect(process.env.MONGODB_URI)
await Promise.all([User, Opportunity, Cv, SenderRule].map(model => model.init()))

const user = await User.create({ googleId: `check-${Date.now()}`, email: 'check@example.com', name: 'Check' })
try {
  const userId = user._id
  const mail = { userId, gmailId: 'check-1', from: 'a@example.com', subject: 'Test', receivedAt: new Date() }
  await Opportunity.create(mail)
  await Cv.create({ userId, fileName: 'check.pdf' })
  await SenderRule.create({ userId, fromDomain: 'example.com', category: 'job' })
  console.log('ok: one of each saved')

  await rejectsDuplicate('userId + gmailId', () => Opportunity.create(mail))
  await rejectsDuplicate('Cv userId', () => Cv.create({ userId }))
  await rejectsDuplicate('userId + fromDomain', () => SenderRule.create({ userId, fromDomain: 'example.com', category: 'job' }))
  await rejectsDuplicate('googleId', () => User.create({ googleId: user.googleId }))
} finally {
  await Promise.all([Opportunity, Cv, SenderRule].map(model => model.deleteMany({ userId: user._id })))
  await user.deleteOne()
  await mongoose.disconnect()
}
