import './lib/dns.js'
import MongoStore from 'connect-mongo'
import express from 'express'
import session from 'express-session'
import mongoose from 'mongoose'

import { requireAuth } from './lib/requireAuth.js'
import { SenderRule } from './models/SenderRule.js'
import { accountRoutes } from './routes/account.js'
import { authRoutes } from './routes/auth.js'
import { opportunityRoutes } from './routes/opportunities.js'
import { syncRoutes } from './routes/sync.js'

// a stray failed promise is logged (code and message only) instead of stopping the server
process.on('unhandledRejection', err => console.error('[server] unhandled', err?.code, err?.message))

const port = process.env.PORT || 3000
const production = process.env.NODE_ENV === 'production'

const required = [
  'MONGODB_URI',
  'SESSION_SECRET',
  'TOKEN_KEY',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_REDIRECT_URI',
]
for (const name of required) {
  if (!process.env[name]) {
    console.error(`[server] ${name} is missing. Copy .env.example to .env and fill it in.`)
    process.exit(1)
  }
}

try {
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('[server] connected to MongoDB')
  // sender rules moved from domain to full address (CP-38); this drops the old unique index on the domain
  await SenderRule.syncIndexes()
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
app.use('/auth', authRoutes)
app.use('/api', requireAuth)
app.use('/api', accountRoutes)
app.use('/api/sync', syncRoutes)
app.use('/api/opportunities', opportunityRoutes)
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

app.listen(port, () => console.log(`[server] listening on http://localhost:${port}`))
