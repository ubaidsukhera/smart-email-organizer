import '../lib/dns.js'
import mongoose from 'mongoose'

import { Opportunity } from '../models/Opportunity.js'
import { User } from '../models/User.js'

// development only: clears one user's stored mail so the next sync reads the last 2 weeks again
const email = process.argv[2]
if (!email || process.env.NODE_ENV === 'production') {
  console.error('Usage: node --env-file=.env scripts/reset.js you@example.com  (not for production)')
  process.exit(1)
}

await mongoose.connect(process.env.MONGODB_URI)
const user = await User.findOne({ email })
if (!user) {
  console.log('No user with that email. Sign in once first.')
} else {
  const { deletedCount } = await Opportunity.deleteMany({ userId: user._id })
  await User.updateOne({ _id: user._id }, { $unset: { lastSyncAt: '', syncStage: '' } })
  console.log(`Removed ${deletedCount} opportunities and cleared lastSyncAt.`)
}
await mongoose.disconnect()
