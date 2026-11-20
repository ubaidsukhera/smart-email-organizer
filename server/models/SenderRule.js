import mongoose from 'mongoose'

import { CATEGORIES } from '../lib/constants.js'

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fromDomain: { type: String, required: true },
  category: { type: String, enum: CATEGORIES, required: true },
})

schema.index({ userId: 1, fromDomain: 1 }, { unique: true })

export const SenderRule = mongoose.model('SenderRule', schema)
