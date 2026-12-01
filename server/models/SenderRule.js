import mongoose from 'mongoose'

import { CATEGORIES } from '../lib/constants.js'

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fromAddress: { type: String, required: true }, // the full address: one domain can send every kind of mail
  category: { type: String, enum: CATEGORIES, required: true },
})

schema.index({ userId: 1, fromAddress: 1 }, { unique: true })

export const SenderRule = mongoose.model('SenderRule', schema)
