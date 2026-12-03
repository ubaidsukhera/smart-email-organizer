import '../lib/dns.js'
import mongoose from 'mongoose'

import { Cv } from '../models/Cv.js'
import { Opportunity } from '../models/Opportunity.js'
import { SenderRule } from '../models/SenderRule.js'
import { User } from '../models/User.js'

const [id, expected] = process.argv.slice(2)
if (!mongoose.isObjectIdOrHexString(id) || !['before', 'after'].includes(expected)) {
  console.error('Usage: node --env-file=.env scripts/checkaccount.js <test-user-object-id> <before|after>')
  process.exit(1)
}

try {
  await mongoose.connect(process.env.MONGODB_URI, {
    autoCreate: false,
    autoIndex: false,
    serverSelectionTimeoutMS: 5000,
  })
  const userId = new mongoose.Types.ObjectId(id)
  const owner = new RegExp(`[{,]\\s*"userId"\\s*:\\s*"${userId}"`)
  const sessions = mongoose.connection.collection('sessions')
  const counts = {
    users: await User.countDocuments({ _id: userId }),
    opportunities: await Opportunity.countDocuments({ userId }),
    cvs: await Cv.countDocuments({ userId }),
    senderRules: await SenderRule.countDocuments({ userId }),
    sessions: await sessions.countDocuments({ session: owner }),
  }
  console.table(counts)
  const matches = Object.values(counts).every(count => expected === 'before' ? count > 0 : count === 0)
  if (!matches) {
    console.error(expected === 'before' ? 'Populate all five collections for the test account.' : 'Test account records remain.')
    process.exitCode = 1
  }
} catch {
  console.error('Could not count account records. Check the MongoDB connection.')
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
