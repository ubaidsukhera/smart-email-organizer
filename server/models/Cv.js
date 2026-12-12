import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  fileName: String,
  text: { type: String, select: false },
  skills: { type: [String], default: [] },
  uploadedAt: { type: Date, default: Date.now },
})

export const Cv = mongoose.model('Cv', schema)
