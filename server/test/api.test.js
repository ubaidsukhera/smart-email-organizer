// Route tests: real Express routes and validation, database stand-ins (see helpers.js).
// Run from server/ with: npm test
import assert from 'node:assert/strict'
import { after, before, beforeEach, describe, it } from 'node:test'

import { addOpportunity, addUser, browser, db, flags, makePdf, newId, resetDb, startApp } from './helpers.js'
import { encrypt } from '../lib/crypto.js'
import { SKILLS } from '../lib/skills.js'

let app, base
before(async () => { ({ server: app, base } = await startApp()) })
after(() => app.close())
beforeEach(resetDb)

async function signedIn(extra) {
  const user = addUser(extra)
  const http = browser(base)
  await http.login(user._id)
  return { user, http }
}

describe('server-side security: signed-out visitors (FR-1)', () => {
  it('health check is public', async () => {
    const res = await browser(base)('GET', '/api/health')
    assert.equal(res.status, 200)
    assert.deepEqual(res.data, { ok: true })
  })

  for (const [method, path] of [['GET', '/api/me'], ['GET', '/api/opportunities'], ['GET', '/api/stand'], ['GET', '/api/cv'],
    ['POST', '/api/sync'], ['PATCH', '/api/opportunities/abc'], ['DELETE', '/api/account']]) {
    it(`${method} ${path} is refused with 401`, async () => {
      const res = await browser(base)(method, path)
      assert.equal(res.status, 401)
      assert.deepEqual(res.data, { error: 'Not signed in' })
    })
  }

  it('API responses are never cached and send no referrer', async () => {
    const res = await browser(base)('GET', '/api/health')
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.equal(res.headers.get('referrer-policy'), 'no-referrer')
  })

  it('Google sign-in asks for read-only Gmail and nothing that can change mail', async () => {
    const res = await browser(base)('GET', '/auth/google')
    assert.equal(res.status, 302)
    const url = new URL(res.headers.get('location'))
    assert.equal(url.hostname, 'accounts.google.com')
    const scopes = url.searchParams.get('scope').split(' ')
    assert.ok(scopes.includes('https://www.googleapis.com/auth/gmail.readonly'))
    assert.ok(!scopes.some(s => /gmail\.(modify|send|compose|insert|labels)|mail\.google\.com\/$/.test(s)))
    assert.ok(url.searchParams.get('state'), 'a state value guards against forged callbacks')
  })

  it('a callback with a wrong state is refused', async () => {
    const res = await browser(base)('GET', '/auth/google/callback?code=abc&state=forged')
    assert.equal(res.status, 302)
    assert.equal(res.headers.get('location'), '/connect?error=failed')
  })

  it('cancelling on the Google screen returns a friendly message', async () => {
    const res = await browser(base)('GET', '/auth/google/callback?error=access_denied')
    assert.equal(res.headers.get('location'), '/connect?error=cancelled')
  })
})

describe('opportunities: list, edit, and isolation between users (FR-5, FR-8, FR-12)', () => {
  it('lists only the signed-in user\'s opportunities', async () => {
    const { user, http } = await signedIn()
    const other = addUser()
    addOpportunity(user._id, { subject: 'Mine' })
    addOpportunity(other._id, { subject: 'Theirs' })
    const res = await http('GET', '/api/opportunities')
    assert.equal(res.status, 200)
    assert.deepEqual(res.data.items.map(i => i.subject), ['Mine'])
  })

  it('hides opportunities whose deadline has passed and keeps ones without a deadline', async () => {
    const { user, http } = await signedIn()
    addOpportunity(user._id, { subject: 'Old', deadline: new Date('2020-01-01') })
    addOpportunity(user._id, { subject: 'Open', deadline: new Date(Date.now() + 5 * 86400000) })
    addOpportunity(user._id, { subject: 'No date', deadline: null })
    const res = await http('GET', '/api/opportunities')
    assert.deepEqual(res.data.items.map(i => i.subject).sort(), ['No date', 'Open'])
  })

  it('a status change is saved', async () => {
    const { user, http } = await signedIn()
    const opp = addOpportunity(user._id)
    const res = await http('PATCH', `/api/opportunities/${opp._id}`, { json: { status: 'applied' } })
    assert.equal(res.status, 200)
    assert.equal(res.data.status, 'applied')
    assert.equal(db.opportunities[0].status, 'applied')
  })

  it('rejects an unknown status and an unknown type with 400', async () => {
    const { user, http } = await signedIn()
    const opp = addOpportunity(user._id)
    const a = await http('PATCH', `/api/opportunities/${opp._id}`, { json: { status: 'hired' } })
    const b = await http('PATCH', `/api/opportunities/${opp._id}`, { json: { category: 'party' } })
    assert.equal(a.status, 400)
    assert.equal(a.data.error, 'Unknown status')
    assert.equal(b.status, 400)
    assert.equal(b.data.error, 'Unknown type')
  })

  it('a malformed id and a missing id both give 404', async () => {
    const { http } = await signedIn()
    assert.equal((await http('PATCH', '/api/opportunities/not-an-id', { json: { status: 'saved' } })).status, 404)
    assert.equal((await http('PATCH', `/api/opportunities/${newId()}`, { json: { status: 'saved' } })).status, 404)
  })

  it('cannot edit another user\'s opportunity', async () => {
    const { http } = await signedIn()
    const other = addUser()
    const theirs = addOpportunity(other._id)
    const res = await http('PATCH', `/api/opportunities/${theirs._id}`, { json: { status: 'saved' } })
    assert.equal(res.status, 404)
    assert.equal(db.opportunities[0].status, 'none')
  })

  it('a request from another site is refused (cross-site protection)', async () => {
    const { user, http } = await signedIn()
    const opp = addOpportunity(user._id)
    const res = await http('PATCH', `/api/opportunities/${opp._id}`, { json: { status: 'saved' }, headers: { 'Sec-Fetch-Site': 'cross-site' } })
    assert.equal(res.status, 403)
    assert.equal(db.opportunities[0].status, 'none')
  })

  it('broken JSON gives a plain 400, not a crash', async () => {
    const { user, http } = await signedIn()
    const opp = addOpportunity(user._id)
    const res = await http('PATCH', `/api/opportunities/${opp._id}`, { body: '{bad', headers: { 'content-type': 'application/json' } })
    assert.equal(res.status, 400)
    assert.equal(res.data.error, 'Invalid JSON request')
  })

  it('correcting a type saves a sender rule when the sender\'s other mail agrees', async () => {
    const { user, http } = await signedIn()
    const opp = addOpportunity(user._id, { category: 'other', fromAddress: 'careers@acme.com' })
    const res = await http('PATCH', `/api/opportunities/${opp._id}`, { json: { category: 'job' } })
    assert.equal(res.status, 200)
    assert.equal(res.data.category, 'job')
    assert.equal(res.data.ruleSaved, true)
    assert.deepEqual(db.rules.map(r => [r.fromAddress, r.category]), [['careers@acme.com', 'job']])
  })

  it('no sender rule is saved when the sender sends other kinds of mail too', async () => {
    const { user, http } = await signedIn()
    addOpportunity(user._id, { category: 'event', fromAddress: 'forwarder@uni.edu' })
    const opp = addOpportunity(user._id, { category: 'other', fromAddress: 'forwarder@uni.edu' })
    const res = await http('PATCH', `/api/opportunities/${opp._id}`, { json: { category: 'job' } })
    assert.equal(res.data.ruleSaved, false)
    assert.equal(db.rules.length, 0)
  })

  it('confirming a "Maybe" item clears the flag and saves no rule', async () => {
    const { user, http } = await signedIn()
    const opp = addOpportunity(user._id, { category: 'job', needsReview: true })
    const res = await http('PATCH', `/api/opportunities/${opp._id}`, { json: { category: 'job' } })
    assert.equal(res.data.needsReview, false)
    assert.equal(res.data.ruleSaved, false)
  })
})

describe('where you stand (FR-6, FR-11)', () => {
  const name = n => SKILLS.find(s => s.name.toLowerCase() === n).name

  it('counts skills, ignores "other" mail, and reports coverage and gaps with a resource', async () => {
    const { user, http } = await signedIn()
    db.cvs.push({ userId: user._id, fileName: 'cv.pdf', skills: [name('python')] })
    addOpportunity(user._id, { skills: [name('python'), name('sql')] })
    addOpportunity(user._id, { category: 'job', skills: [name('python')] })
    addOpportunity(user._id, { category: 'event', skills: [name('react')] })
    addOpportunity(user._id, { category: 'other', skills: [name('python')] }) // not counted
    const res = await http('GET', '/api/stand')
    assert.equal(res.status, 200)
    assert.equal(res.data.emails, 3)
    assert.deepEqual(res.data.skills.map(s => [s.name, s.count, s.onCv]), [['Python', 2, true], ['React', 1, false], ['SQL', 1, false]])
    assert.ok(Math.abs(res.data.coverage - 1 / 3) < 1e-9)
    assert.deepEqual(res.data.gaps.map(g => g.name), ['React', 'SQL'])
    assert.ok(res.data.gaps.every(g => g.resource?.url?.startsWith('https://')), 'every gap names a free resource')
    assert.equal(res.data.months.length, 6)
  })

  it('without a CV there is no coverage figure and no gap list', async () => {
    const { user, http } = await signedIn()
    addOpportunity(user._id, { skills: [name('python')] })
    const res = await http('GET', '/api/stand')
    assert.equal(res.data.coverage, null)
    assert.deepEqual(res.data.gaps, [])
  })

  for (const bad of ['2026-13', '2026-00', 'abc', '0000-01', '2026-1', '2026-01-01']) {
    it(`month=${bad} is refused with 400`, async () => {
      const { http } = await signedIn()
      const res = await http('GET', `/api/stand?month=${bad}`)
      assert.equal(res.status, 400)
      assert.equal(res.data.error, 'Use YYYY-MM for month')
    })
  }
})

describe('CV upload and editing (FR-9)', () => {
  const upload = (http, blob, name = 'cv.pdf') => {
    const form = new FormData()
    form.set('file', blob, name)
    return http('POST', '/api/cv', { body: form })
  }

  it('a PDF is read and its skills are found', async () => {
    const { http } = await signedIn()
    const res = await upload(http, new Blob([makePdf('I know Python and SQL and React')], { type: 'application/pdf' }))
    assert.equal(res.status, 200)
    assert.equal(res.data.fileName, 'cv.pdf')
    for (const skill of ['Python', 'SQL', 'React']) assert.ok(res.data.skills.includes(skill), skill)
    assert.equal(db.cvs.length, 1)
  })

  it('a file that is not a PDF is refused', async () => {
    const { http } = await signedIn()
    const res = await upload(http, new Blob(['just some text'], { type: 'text/plain' }), 'cv.txt')
    assert.equal(res.status, 400)
    assert.equal(res.data.error, 'Upload one PDF file')
    assert.equal(db.cvs.length, 0)
  })

  it('a PDF over 2 MB is refused with a clear message', async () => {
    const { http } = await signedIn()
    const big = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(2 * 1024 * 1024 + 10, 32)])
    const res = await upload(http, new Blob([big], { type: 'application/pdf' }))
    assert.equal(res.status, 400)
    assert.equal(res.data.error, 'The PDF must be 2 MB or smaller')
  })

  it('a damaged PDF is refused instead of crashing the server', async () => {
    const { http } = await signedIn()
    const res = await upload(http, new Blob(['%PDF-1.4 this is not really a pdf'], { type: 'application/pdf' }))
    assert.equal(res.status, 400)
    assert.equal(res.data.error, 'Could not read the PDF')
  })

  it('reading a CV that was never uploaded gives 404', async () => {
    const { http } = await signedIn()
    assert.equal((await http('GET', '/api/cv')).status, 404)
  })

  it('edited skills are trimmed, de-duplicated and saved', async () => {
    const { user, http } = await signedIn()
    db.cvs.push({ userId: user._id, fileName: 'cv.pdf', skills: ['Python'] })
    const res = await http('PUT', '/api/cv/skills', { json: { skills: [' python ', 'PYTHON', 'Rust'] } })
    assert.equal(res.status, 200)
    assert.deepEqual(res.data.skills, ['Python', 'Rust'])
    assert.deepEqual(db.cvs[0].skills, ['Python', 'Rust'])
  })

  for (const [label, skills] of [['not a list', 'Python'], ['an empty name', ['Python', '  ']], ['a non-text entry', [42]], ['missing', undefined]]) {
    it(`skills ${label} give 400`, async () => {
      const { user, http } = await signedIn()
      db.cvs.push({ userId: user._id, skills: [] })
      const res = await http('PUT', '/api/cv/skills', { json: { skills } })
      assert.equal(res.status, 400)
      assert.equal(res.data.error, 'Use a list of non-empty skill names')
    })
  }

  it('editing skills with no CV uploaded gives 404', async () => {
    const { http } = await signedIn()
    assert.equal((await http('PUT', '/api/cv/skills', { json: { skills: ['Python'] } })).status, 404)
  })
})

describe('sync and expired sign-in (FR-2, CP-41)', () => {
  it('a user whose Google token is gone is sent back to sign in (401)', async () => {
    const { http } = await signedIn({ encryptedRefreshToken: undefined })
    const res = await http('POST', '/api/sync')
    assert.equal(res.status, 401)
    assert.equal(res.data.error, 'Google sign-in expired')
  })

  it('sync status reports the stored counts', async () => {
    const { http } = await signedIn({ syncStage: 'done', syncCounts: { found: 9, stored: 7, sorted: 5 } })
    const res = await http('GET', '/api/sync/status')
    assert.deepEqual(res.data, { stage: 'done', found: 9, stored: 7, sorted: 5, done: true })
  })
})

describe('delete everything (FR-7)', () => {
  it('removes the user\'s data, revokes Google access and ends the session', async () => {
    const { user, http } = await signedIn({ encryptedRefreshToken: encrypt('refresh-token') })
    const other = addUser()
    addOpportunity(user._id); addOpportunity(other._id)
    db.cvs.push({ userId: user._id, skills: [] }, { userId: other._id, skills: [] })
    db.rules.push({ userId: user._id, fromAddress: 'a@b.c', category: 'job' }, { userId: other._id, fromAddress: 'a@b.c', category: 'job' })

    const res = await http('DELETE', '/api/account')
    assert.equal(res.status, 200)
    assert.deepEqual(res.data, { ok: true })
    assert.deepEqual(db.users.map(u => String(u._id)), [String(other._id)])
    assert.equal(db.opportunities.length, 1)
    assert.equal(db.cvs.length, 1)
    assert.equal(db.rules.length, 1)
    assert.equal(db.sessionsDeleted, 1)
    assert.equal((await http('GET', '/api/me')).status, 401, 'the session is gone')
  })

  it('still deletes the data and says so when Google cannot revoke', async () => {
    const { user, http } = await signedIn({ encryptedRefreshToken: encrypt('refresh-token') })
    addOpportunity(user._id)
    flags.revokeOk = false
    const res = await http('DELETE', '/api/account')
    assert.equal(res.status, 502)
    assert.match(res.data.error, /data was deleted/)
    assert.equal(db.users.length, 0)
    assert.equal(db.opportunities.length, 0)
  })

  it('a request from another site is refused and nothing is deleted', async () => {
    const { user, http } = await signedIn()
    addOpportunity(user._id)
    const res = await http('DELETE', '/api/account', { headers: { Origin: 'https://evil.example' } })
    assert.equal(res.status, 403)
    assert.equal(db.opportunities.length, 1)
  })

  it('/api/me shows the profile and whether a CV exists', async () => {
    const { user, http } = await signedIn()
    db.cvs.push({ userId: user._id, skills: [] })
    const res = await http('GET', '/api/me')
    assert.deepEqual(res.data, { email: 'student@example.com', name: 'Student', lastSyncAt: null, hasCv: true })
  })
})

describe('unknown routes', () => {
  it('an unknown API path gives a JSON 404', async () => {
    const { http } = await signedIn()
    const res = await http('GET', '/api/nothing-here')
    assert.equal(res.status, 404)
    assert.deepEqual(res.data, { error: 'Not found' })
  })
})
