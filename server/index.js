import './lib/dns.js'
import { existsSync } from 'node:fs'
import { extname, resolve } from 'node:path'

import MongoStore from 'connect-mongo'
import express from 'express'
import session from 'express-session'
import mongoose from 'mongoose'

import { requireAuth } from './lib/requireAuth.js'
import { Cv } from './models/Cv.js'
import { SenderRule } from './models/SenderRule.js'
import { accountRoutes } from './routes/account.js'
import { authRoutes } from './routes/auth.js'
import { cvRoutes } from './routes/cv.js'
import { opportunityRoutes } from './routes/opportunities.js'
import { standRoutes } from './routes/stand.js'
import { syncRoutes } from './routes/sync.js'

process.on('unhandledRejection', () => console.error('[server] unhandled rejection'))

const port = process.env.PORT || 3000
const production = process.env.NODE_ENV === 'production'
const clientDist = resolve(import.meta.dirname, '../client/dist')
const clientIndex = resolve(clientDist, 'index.html')

if (production && !existsSync(clientIndex)) {
  console.error('[server] client build is missing. Build the client before starting in production.')
  process.exit(1)
}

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
  // sender rules use the full address now; this drops the old unique index on the domain
  await SenderRule.syncIndexes()
  await Cv.init()
} catch (err) {
  console.error('[server] could not initialise MongoDB.', err.name, err.code)
  process.exit(1)
}

const app = express()
if (production) app.set('trust proxy', 1) // Render sits in front of the app
app.use((req, res, next) => {
  // safe headers for every response, pages included
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Strict-Transport-Security': 'max-age=15552000'
  })
  next()
})
app.use(['/auth', '/api'], (req, res, next) => {
  res.set({
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer'
  })
  next()
})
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
// every /api route below needs a signed-in user; a broken JSON body gets a plain 400
app.use('/api', requireAuth, express.json(), (err, req, res, next) => {
  if (err.type && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Invalid JSON request' })
  }
  next(err)
})
app.use('/api', accountRoutes)
app.use('/api/sync', syncRoutes)
app.use('/api/opportunities', opportunityRoutes)
app.use('/api/stand', standRoutes)
app.use('/api/cv', cvRoutes)
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))
app.use('/auth', (req, res) => res.status(404).json({ error: 'Not found' }))

// in production one process serves the built client and the API
if (production) {
  app.use(express.static(clientDist, { index: false }))
  app.get(/.*/, (req, res, next) => {
    if (extname(req.path) || !req.accepts('html')) return next()
    res.sendFile(clientIndex)
  })
}

app.use((err, req, res, next) => {
  if (res.headersSent) return res.destroy()
  console.error('[server/request] failed')
  res.status(500).json({ error: 'Something went wrong' })
})

app.listen(port, () => console.log(`[server] listening on http://localhost:${port}`))
