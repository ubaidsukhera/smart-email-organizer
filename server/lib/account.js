import mongoose from 'mongoose'

import { Cv } from '../models/Cv.js'
import { Opportunity } from '../models/Opportunity.js'
import { SenderRule } from '../models/SenderRule.js'
import { User } from '../models/User.js'
import { decrypt } from './crypto.js'

export async function deleteAccountData(userId) {
  const user = await User.findById(userId, 'encryptedRefreshToken').lean()
  if (!user) return null

  await Opportunity.deleteMany({ userId })
  await Cv.deleteMany({ userId })
  await SenderRule.deleteMany({ userId })
  // connect-mongo stores the session as JSON. User._id is a validated ObjectId.
  const owner = new RegExp(`[{,]\\s*"userId"\\s*:\\s*"${user._id}"`)
  await mongoose.connection.collection('sessions').deleteMany({ session: owner })
  await User.deleteOne({ _id: userId })

  if (!user.encryptedRefreshToken) return { revoked: true }

  try {
    const response = await fetch('https://oauth2.googleapis.com/revoke', {
      method: 'POST',
      body: new URLSearchParams({ token: decrypt(user.encryptedRefreshToken) }),
      signal: AbortSignal.timeout(8000),
    })
    if (response.ok) return { revoked: true }
    console.error('[account/revoke]', response.status)
  } catch (err) {
    console.error('[account/revoke]', err.name)
  }
  return { revoked: false }
}
