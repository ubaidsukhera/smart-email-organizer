import mongoose from 'mongoose'

import { CATEGORIES, STATUSES } from '../lib/constants.js'

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gmailId: { type: String, required: true },
  from: String,
  fromDomain: String,
  subject: String,
  snippet: String,
  receivedAt: Date,
  category: { type: String, enum: CATEGORIES, default: 'other' },
  categorySource: { type: String, enum: ['rule', 'user'], default: 'rule' },
  deadline: { type: Date, default: null },
  organisation: { type: String, default: null },
  applyLink: { type: String, default: null },
  skills: { type: [String], default: [] },
  status: { type: String, enum: STATUSES, default: 'none' },
})

// one row per email per user; also makes every query by userId fast
schema.index({ userId: 1, gmailId: 1 }, { unique: true })

export const Opportunity = mongoose.model('Opportunity', schema)
