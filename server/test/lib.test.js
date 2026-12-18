// Logic tests: sorting, extraction, skills, encryption. No database or network needed.
// Run from server/ with: npm test
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { decrypt, encrypt } from '../lib/crypto.js'
import { normalizeCvSkills } from '../lib/cv.js'
import { applyLinkOf, findDeadline, organisationOf } from '../lib/extract.js'
import { withoutTags } from '../lib/google.js'
import { skillsIn } from '../lib/skills.js'
import { sortEmail } from '../lib/sort.js'
import { snippetOf, splitForward } from '../lib/sync.js'

process.env.TOKEN_KEY ||= 'ab'.repeat(32)
const day = date => date && [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-')
const received = new Date('2026-11-01T09:00:00Z')

describe('sorting an email (FR-3, FR-8)', () => {
  it('a saved sender rule wins over everything', () => {
    const rules = new Map([['careers@acme.com', 'job']])
    const out = sortEmail({ subject: 'Summer internship', snippet: 'apply now', fromAddress: 'careers@acme.com' }, rules)
    assert.deepEqual(out, { category: 'job', categorySource: 'sender', confidence: null, needsReview: false })
  })

  it('a scholarship is recognised by its keyword rule', () => {
    const out = sortEmail({ subject: 'Fully funded scholarship 2027', snippet: 'Applications are open.', fromAddress: 'x@y.z' })
    assert.equal(out.category, 'scholarship')
    assert.equal(out.categorySource, 'keyword')
  })

  it('a clear internship and a clear job are sorted by the model', () => {
    const internship = sortEmail({ subject: 'Summer Internship Program 2027', snippet: 'We are looking for interns to join our engineering team for 8 weeks this summer. Apply by 15 December.', fromAddress: 'a@b.c' })
    const job = sortEmail({ subject: 'Hiring: Data Analyst (full-time)', snippet: 'We are hiring a full-time data analyst to join our team. Send your CV to careers@company.com.', fromAddress: 'a@b.c' })
    assert.equal(internship.category, 'internship')
    assert.equal(job.category, 'job')
  })

  it('an everyday message is not shown as an opportunity', () => {
    const out = sortEmail({ subject: 'Your electricity bill for November', snippet: 'Your bill of Rs 4,200 is due on the 20th. Pay online to avoid a late fee.', fromAddress: 'bills@power.pk' })
    assert.equal(out.category, 'other')
  })
})

describe('deadline, organisation and apply link (FR-4)', () => {
  it('reads a day-first date after a cue word (10/12 is 10 December)', () => {
    assert.equal(day(findDeadline('Please note the deadline: 10/12/2026 for all submissions.', received, 'internship')), '2026-12-10')
  })

  it('reads a written date after "apply by"', () => {
    assert.equal(day(findDeadline('Apply by 15 December 2026 through our portal.', received, 'job')), '2026-12-15')
  })

  it('ignores a date that has already passed', () => {
    assert.equal(findDeadline('Deadline: 5 January 2024', received, 'job'), null)
  })

  it('gives no deadline when the email states none', () => {
    assert.equal(findDeadline('We are a growing company with a friendly team.', received, 'job'), null)
  })

  it('an event with no cue uses its first coming date', () => {
    assert.equal(day(findDeadline('Join our workshop on 20 November 2026 at the main hall.', received, 'event')), '2026-11-20')
  })

  it('the organisation comes from the sender\'s domain, or the name for personal mail', () => {
    assert.equal(organisationOf('Indeed <noreply@indeed.com>', 'indeed.com'), 'Indeed')
    assert.equal(organisationOf('Career Office <career@nust.edu.pk>', 'nust.edu.pk'), 'NUST')
    assert.equal(organisationOf('Ayesha Khan <ayesha@gmail.com>', 'gmail.com'), 'Ayesha Khan')
  })

  it('the apply link is a form or apply page, never a homepage or unsubscribe link', () => {
    const links = [
      { url: 'https://acme.com', label: 'Acme home' },
      { url: 'https://acme.com/unsubscribe', label: 'Unsubscribe' },
      { url: 'https://forms.gle/abc123', label: 'Apply here' },
    ]
    assert.equal(applyLinkOf(links), 'https://forms.gle/abc123')
    assert.equal(applyLinkOf(links.slice(0, 2)), null)
  })

  it('only web links are used (a mailto link is not an apply button)', () => {
    assert.equal(applyLinkOf([{ url: 'mailto:jobs@acme.com', label: 'Apply by email' }]), null)
  })
})

describe('skills and the CV (FR-6, FR-9)', () => {
  it('finds the skills named in a text', () => {
    const found = skillsIn('We use Python, SQL and Power BI every day.')
    for (const skill of ['Python', 'SQL', 'Power BI']) assert.ok(found.includes(skill), skill)
  })

  it('does not mistake everyday phrases for skills', () => {
    const found = skillsIn('Students who excel in teamwork may react to feedback quickly.')
    assert.ok(!found.includes('Excel'))
    assert.ok(!found.includes('React'))
  })

  it('CV skills are trimmed and de-duplicated, and bad input is refused', () => {
    assert.deepEqual(normalizeCvSkills(['  python', 'PYTHON ', 'Go']), ['Python', 'Go'])
    for (const bad of ['Python', [''], [1], null, undefined]) assert.equal(normalizeCvSkills(bad), null)
  })
})

describe('what is stored from an email (privacy)', () => {
  it('the stored snippet is at most 200 characters', () => {
    assert.ok(snippetOf('word '.repeat(500)).length <= 200)
  })

  it('a forwarded email is split into the forwarder\'s note, the header and the message', () => {
    const text = 'Please see below.\n\n---------- Forwarded message ---------\nFrom: Careers <c@acme.com>\nSubject: Internship\n\nWe are hiring interns.'
    const { note, message } = splitForward(text)
    assert.match(note, /Please see below/)
    assert.match(message, /We are hiring interns/)
    assert.doesNotMatch(message, /Please see below/)
  })
})

describe('protecting the Google token (security)', () => {
  it('a token encrypts to something unreadable and decrypts back', () => {
    const secret = 'refresh-token-abc'
    const sealed = encrypt(secret)
    assert.ok(!sealed.includes(secret))
    assert.equal(decrypt(sealed), secret)
  })

  it('the same token encrypts differently each time', () => {
    assert.notEqual(encrypt('same'), encrypt('same'))
  })

  it('a changed ciphertext is detected and refused', () => {
    const [iv, tag, data] = encrypt('refresh-token').split(':')
    const flipped = data.slice(0, -1) + (data.endsWith('0') ? '1' : '0')
    assert.throws(() => decrypt([iv, tag, flipped].join(':')))
  })

  it('a missing or short key fails loudly', () => {
    const key = process.env.TOKEN_KEY
    process.env.TOKEN_KEY = 'short'
    assert.throws(() => encrypt('x'), /TOKEN_KEY/)
    process.env.TOKEN_KEY = key
  })
})

describe('reading an html email', () => {
  it('turns entities into text and drops invisible padding', () => {
    const html = '<p>Rs 15,&zwnj;000 &amp; more</p><div>&#8199;&#847;&shy;&#8199;&#847;&shy;</div><p>Apply by 5 Jan</p>'
    const text = withoutTags(html)
    assert.match(text, /Rs 15,000 & more/)
    assert.doesNotMatch(text, /&#|&shy;|&zwnj;/)
    assert.match(text, /Apply by 5 Jan/)
  })

  it('keeps list items on their own lines and table cells apart', () => {
    const text = withoutTags('<ul><li>Python</li><li>SQL</li></ul><table><tr><td>Salary</td><td>Rs 20,000</td></tr></table>')
    assert.match(text, /- Python\n+- SQL/)
    assert.match(text, /Salary Rs 20,000/)
  })

  it('ignores comments, the head and styles', () => {
    assert.equal(withoutTags('<head><title>x</title></head><!-- hidden --><style>p{}</style><p>Hello</p>').trim(), 'Hello')
  })
})
