import express from 'express'
import mongoose from 'mongoose'

const app = express()
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ ok: true }))

const port = process.env.PORT || 3000

if (!process.env.MONGODB_URI) {
  console.error('[server] MONGODB_URI is missing. Copy .env.example to .env and fill it in.')
  process.exit(1)
}

try {
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('[server] connected to MongoDB')
  app.listen(port, () => console.log(`[server] listening on http://localhost:${port}`))
} catch {
  console.error('[server] could not connect to MongoDB. Check MONGODB_URI and Atlas network access.')
  process.exit(1)
}
