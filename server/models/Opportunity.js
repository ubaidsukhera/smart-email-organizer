import mongoose from 'mongoose'

import { CATEGORIES, STATUSES } from '../lib/constants.js'

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  gmailId: { type: String, required: true },
  from: String,
  fromDomain: String,
  fromAddress: String,
  subject: String,
  snippet: String,
  receivedAt: Date,
  category: { type: String, enum: CATEGORIES, default: 'other' },
  categorySource: { type: String, enum: ['sender', 'keyword', 'model', 'user'], default: 'keyword' },
  confidence: { type: Number, default: null }, // the model's probability for its answer; null when a rule decided
  needsReview: { type: Boolean, default: false }, // the model was unsure: shown in the Maybe list
  deadline: { type: Date, default: null },
  organisation: { type: String, default: null },
  applyLink: { type: String, default: null },
  howToApply: { type: String, default: null }, // the email's own line about applying, at most 300 characters
  requirements: { type: [String], default: [] },
  skills: { type: [String], default: [] },
  status: { type: String, enum: STATUSES, default: 'none' },
})

// one row per email per user; also makes every query by userId fast
schema.index({ userId: 1, gmailId: 1 }, { unique: true })

export const Opportunity = mongoose.model('Opportunity', schema)
