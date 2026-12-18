// Test helpers: the real routes, with the database replaced by small in-memory stand-ins.
// The wiring below mirrors server/index.js (headers, session, auth check, JSON parsing, routes, 404s).
process.env.TOKEN_KEY ||= 'ab'.repeat(32)
process.env.GOOGLE_CLIENT_ID ||= 'test-client-id'
process.env.GOOGLE_CLIENT_SECRET ||= 'test-client-secret'
process.env.GOOGLE_REDIRECT_URI ||= 'http://localhost:5173/auth/google/callback'

import express from 'express'
import session from 'express-session'
import mongoose from 'mongoose'

import { requireAuth } from '../lib/requireAuth.js'
import { Cv } from '../models/Cv.js'
import { Opportunity } from '../models/Opportunity.js'
import { SenderRule } from '../models/SenderRule.js'
import { User } from '../models/User.js'
import { accountRoutes } from '../routes/account.js'
import { authRoutes } from '../routes/auth.js'
import { cvRoutes } from '../routes/cv.js'
import { opportunityRoutes } from '../routes/opportunities.js'
import { standRoutes } from '../routes/stand.js'
import { syncRoutes } from '../routes/sync.js'

export const db = { users: [], opportunities: [], cvs: [], rules: [], sessionsDeleted: 0 }
export const flags = { revokeOk: true }
export const newId = () => new mongoose.Types.ObjectId()
const same = (a, b) => String(a) === String(b)
const query = value => Object.assign(Promise.resolve(value), { lean: () => Promise.resolve(value), sort: () => query(value) })

export function resetDb() {
  Object.assign(db, { users: [], opportunities: [], cvs: [], rules: [], sessionsDeleted: 0 })
  flags.revokeOk = true
}

function matches(o, f) {
  if (f.userId !== undefined && !same(o.userId, f.userId)) return false
  if (f.status?.$in && !f.status.$in.includes(o.status)) return false
  if (f.$or && !f.$or.some(c => ('deadline' in c && c.deadline === null ? o.deadline == null : o.deadline && o.deadline >= c.deadline.$gte))) return false
  if (f.category?.$ne && o.category === f.category.$ne) return false
  if (f.receivedAt && !(o.receivedAt >= f.receivedAt.$gte && o.receivedAt < f.receivedAt.$lt)) return false
  if (f['skills.0'] && !o.skills?.length) return false
  return true
}

// stand-ins for the Mongoose calls the routes make
User.findById = id => query(db.users.find(u => same(u._id, id)) ?? null)
User.exists = async f => (db.users.some(u => same(u._id, f._id)) ? { _id: f._id } : null)
User.deleteOne = async f => { db.users = db.users.filter(u => !same(u._id, f._id)) }
Opportunity.find = f => query(db.opportunities.filter(o => matches(o, f)))
Opportunity.findOne = async f => db.opportunities.find(o => same(o._id, f._id) && same(o.userId, f.userId)) ?? null
Opportunity.findOneAndUpdate = async (f, update) => {
  const o = db.opportunities.find(x => same(x._id, f._id) && same(x.userId, f.userId))
  return o ? Object.assign(o, update.$set) : null
}
Opportunity.distinct = async (field, f) => [...new Set(db.opportunities
  .filter(o => same(o.userId, f.userId) && o.fromAddress === f.fromAddress && !same(o._id, f._id.$ne))
  .map(o => o[field]))]
Opportunity.deleteMany = async f => { db.opportunities = db.opportunities.filter(o => !same(o.userId, f.userId)) }
Cv.findOne = f => query(db.cvs.find(c => same(c.userId, f.userId)) ?? null)
Cv.exists = async f => (db.cvs.some(c => same(c.userId, f.userId)) ? { _id: 1 } : null)
Cv.findOneAndUpdate = (f, update, options = {}) => {
  let cv = db.cvs.find(c => same(c.userId, f.userId))
  if (!cv && !options.upsert) return query(null)
  if (!cv) db.cvs.push((cv = { userId: f.userId }))
  return query(Object.assign(cv, update.$set))
}
Cv.deleteMany = async f => { db.cvs = db.cvs.filter(c => !same(c.userId, f.userId)) }
SenderRule.updateOne = async (f, update) => {
  const rule = db.rules.find(r => same(r.userId, f.userId) && r.fromAddress === f.fromAddress)
  if (rule) Object.assign(rule, update.$set)
  else db.rules.push({ ...f, ...update.$set })
}
SenderRule.deleteMany = async f => { db.rules = db.rules.filter(r => !same(r.userId, f.userId)) }
mongoose.connection.collection = () => ({ deleteMany: async () => { db.sessionsDeleted += 1 } })

// Google's revoke endpoint is the only outside call in these tests
const realFetch = globalThis.fetch
globalThis.fetch = (url, options) =>
  String(url).startsWith('https://oauth2.googleapis.com/revoke')
    ? Promise.resolve(new Response('{}', { status: flags.revokeOk ? 200 : 400 }))
    : realFetch(url, options)

export function addUser(extra = {}) {
  const user = { _id: newId(), googleId: String(Math.random()), email: 'student@example.com', name: 'Student', ...extra }
  db.users.push(user)
  return user
}

export function addOpportunity(userId, extra = {}) {
  const o = {
    _id: newId(), userId, subject: 'Summer internship', from: 'Acme <jobs@acme.com>', fromDomain: 'acme.com',
    fromAddress: 'jobs@acme.com', category: 'internship', categorySource: 'keyword', status: 'none', skills: [],
    deadline: null, receivedAt: new Date(), needsReview: false, snippet: 'We are hiring.', gmailId: 'g' + Math.random(), ...extra,
  }
  db.opportunities.push(o)
  return o
}

export async function startApp() {
  const app = express()
  app.use(['/auth', '/api'], (req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
    next()
  })
  app.use(session({ secret: 'test', resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax' } }))
  app.post('/__login', express.json(), (req, res) => { req.session.userId = req.body.userId; res.json({ ok: true }) }) // test only
  app.get('/api/health', (req, res) => res.json({ ok: true }))
  app.use('/auth', authRoutes)
  app.use('/api', requireAuth, express.json(), (err, req, res, next) => {
    if (err.type && err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'Invalid JSON request' })
    next(err)
  })
  app.use('/api', accountRoutes)
  app.use('/api/sync', syncRoutes)
  app.use('/api/opportunities', opportunityRoutes)
  app.use('/api/stand', standRoutes)
  app.use('/api/cv', cvRoutes)
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))
  const server = await new Promise(resolve => { const s = app.listen(0, () => resolve(s)) })
  return { server, base: `http://127.0.0.1:${server.address().port}` }
}

// a tiny browser: remembers the session cookie between requests
export function browser(base) {
  let cookie = ''
  const send = async (method, path, { json, body, headers = {} } = {}) => {
    const init = { method, redirect: 'manual', headers: { ...headers, ...(cookie && { cookie }) } }
    if (json !== undefined) { init.body = JSON.stringify(json); init.headers['content-type'] = 'application/json' }
    if (body !== undefined) init.body = body
    const res = await fetch(base + path, init)
    const set = res.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0]
    const text = await res.text()
    let data = null
    try { data = JSON.parse(text) } catch { /* not JSON */ }
    return { status: res.status, headers: res.headers, data, text }
  }
  send.login = userId => send('POST', '/__login', { json: { userId: String(userId) } })
  return send
}

// the smallest valid PDF with one line of text, for the CV upload test
export function makePdf(line) {
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    null,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  const stream = `BT /F1 12 Tf 72 720 Td (${line}) Tj ET`
  objs[3] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  let pdf = '%PDF-1.4\n'
  const offsets = []
  objs.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n` })
  const xref = pdf.length
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return Buffer.from(pdf)
}
