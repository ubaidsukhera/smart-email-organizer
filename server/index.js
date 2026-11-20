import MongoStore from 'connect-mongo'
import express from 'express'
import session from 'express-session'
import mongoose from 'mongoose'

import { requireAuth } from './lib/requireAuth.js'
import { accountRoutes } from './routes/account.js'

const port = process.env.PORT || 3000
const production = process.env.NODE_ENV === 'production'

for (const name of ['MONGODB_URI', 'SESSION_SECRET']) {
  if (!process.env[name]) {
    console.error(`[server] ${name} is missing. Copy .env.example to .env and fill it in.`)
    process.exit(1)
  }
}

try {
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('[server] connected to MongoDB')
} catch {
  console.error('[server] could not connect to MongoDB. Check MONGODB_URI and Atlas network access.')
  process.exit(1)
}

const app = express()
if (production) app.set('trust proxy', 1) // Render sits in front of the app
app.use(express.json())
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient() }),
    cookie: { httpOnly: true, sameSite: 'lax', secure: production, maxAge: 7 * 24 * 60 * 60 * 1000 },
  }),
)

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api', requireAuth, accountRoutes)

app.listen(port, () => console.log(`[server] listening on http://localhost:${port}`))
