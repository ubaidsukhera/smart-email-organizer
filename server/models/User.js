import mongoose from 'mongoose'

const schema = new mongoose.Schema(
  {
    googleId: { type: String, required: true, unique: true },
    email: String,
    name: String,
    encryptedRefreshToken: String,
    lastSyncAt: Date,
    syncStage: String,
    syncCounts: {
      found: { type: Number, default: 0 },
      stored: { type: Number, default: 0 },
      sorted: { type: Number, default: 0 },
    },
  },
  { timestamps: { updatedAt: false } },
)

export const User = mongoose.model('User', schema)
