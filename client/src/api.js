import { CV_SKILLS, LEARN, OPPS, USER } from './mock-data.js'
import { today } from './dates.js'

// Mock API with the same shapes as docs/05-api.md. State lives in memory,
// so changes survive page changes but not a reload. Swap in fetch calls later.
const statuses = { 1: 'saved', 7: 'applied', 12: 'interview', 23: 'rejected' }
const categories = {}
let cv = { fileName: 'zara-ahmed-cv.pdf', uploadedAt: '2026-11-03T10:00:00.000Z', skills: [...CV_SKILLS] }

const item = o => ({
  id: o.id,
  subject: o.title,
  organisation: o.org,
  category: categories[o.id] || o.type,
  deadline: o.deadline || null,
  receivedAt: o.received,
  status: statuses[o.id] || 'none',
  skills: o.skills,
})

// the real sign-in check; null means signed out. Pages still use the mock getMe below until CP-20.
export async function getSignedInUser() {
  const res = await fetch('/api/me')
  if (res.status === 401) return null
  if (!res.ok) throw new Error(`GET /api/me failed with ${res.status}`)
  return res.json()
}

export const getMe = async () => ({
  email: USER.email,
  name: USER.name,
  lastSyncAt: new Date(today() - 2 * 6e4).toISOString(),
  hasCv: true,
})

export const getOpportunities = async () => ({ items: OPPS.map(item) })

export const getOpportunity = async id => {
  const o = OPPS.find(x => x.id === Number(id))
  return o ? { ...item(o), snippet: o.snippet } : null
}

export async function updateOpportunity(id, { status, category }) {
  if (status !== undefined) statuses[id] = status
  if (category !== undefined) categories[id] = category
  return getOpportunity(id)
}

export const getCv = async () => cv

export async function uploadCv(file) {
  cv = { fileName: file.name, uploadedAt: today().toISOString(), skills: [...CV_SKILLS] }
  return cv
}

export async function saveCvSkills(skills) {
  cv = { ...cv, skills }
  return cv
}

// month is 'YYYY-MM'; leave it out for all six months
export async function getStand(month) {
  const pool = OPPS.filter(o => o.skills.length && (!month || o.received.startsWith(month)))
  const counts = {}
  pool.forEach(o => o.skills.forEach(s => { counts[s] = (counts[s] || 0) + 1 }))
  const top = Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([name, count]) => ({ name, count, onCv: cv.skills.includes(name) }))
  const gaps = top.filter(s => !s.onCv).slice(0, 4).map(({ name, count }) => ({
    name,
    count,
    resource: LEARN[name] ? { name: LEARN[name][0], url: LEARN[name][1] } : null,
  }))
  return {
    months: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'],
    emails: pool.length,
    skills: top,
    coverage: top.length ? top.filter(s => s.onCv).length / top.length : null,
    gaps,
  }
}

export async function deleteAccount() {
  Object.keys(statuses).forEach(k => delete statuses[k])
  Object.keys(categories).forEach(k => delete categories[k])
  cv = { ...cv, skills: [...CV_SKILLS] }
  return { ok: true }
}
