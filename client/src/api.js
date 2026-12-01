import { CV_SKILLS, LEARN, OPPS } from './mock-data.js'
import { today } from './dates.js'

// Real calls for the account, sync and opportunities. The CV, Where you stand and delete
// stay on mock data below until their checkpoints; they keep the same shapes as docs/05-api.md.
async function request(path, options) {
  const res = await fetch(path, options)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.error || `${path} failed with ${res.status}`), { status: res.status })
  }
  return res.json()
}

const send = (method, path, body) =>
  request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

// null means signed out
export async function getMe() {
  try {
    return await request('/api/me')
  } catch (err) {
    if (err.status === 401) return null
    throw err
  }
}

export const logout = () => send('POST', '/auth/logout')
export const startSync = () => send('POST', '/api/sync')
export const getSyncStatus = () => request('/api/sync/status')
export const getOpportunities = () => request('/api/opportunities')

export async function getOpportunity(id) {
  try {
    return await request(`/api/opportunities/${id}`)
  } catch (err) {
    if (err.status === 404) return null
    throw err
  }
}

export const getOpportunityEmail = id => request(`/api/opportunities/${id}/email`)
export const updateOpportunity = (id, changes) => send('PATCH', `/api/opportunities/${id}`, changes)

let cv = { fileName: 'zara-ahmed-cv.pdf', uploadedAt: '2026-11-03T10:00:00.000Z', skills: [...CV_SKILLS] }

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
  cv = { ...cv, skills: [...CV_SKILLS] }
  return { ok: true }
}
