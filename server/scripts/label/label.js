import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import express from 'express'

import { shuffled } from './shuffle.js'

// one-off labelling page for this computer only: node scripts/label/label.js, then open http://localhost:4000
if (process.env.NODE_ENV === 'production') process.exit(1)

const TYPES = ['internship', 'job', 'scholarship', 'event', 'other']
const dir = new URL('../../../local/', import.meta.url)
const read = (name, fallback) => (existsSync(new URL(name, dir)) ? JSON.parse(readFileSync(new URL(name, dir), 'utf8')) : fallback)
// write to a temporary file and rename it, so a stop in the middle cannot leave half a file
const write = (name, data) => {
  writeFileSync(new URL(`${name}.tmp`, dir), JSON.stringify(data, null, 1))
  renameSync(new URL(`${name}.tmp`, dir), new URL(name, dir))
}

const mails = shuffled(read('mails.json', []), 11)
if (!mails.length) {
  console.error('local/mails.json is empty. Run scripts/label/pull.js first.')
  process.exit(1)
}
const labels = read('labels.json', {}) // id -> one of TYPES, or 'private' (left out)

const app = express()
app.use(express.json())
app.get('/', (req, res) => res.sendFile(fileURLToPath(new URL('label.html', import.meta.url))))
app.get('/api/data', (req, res) => res.json({ mails, labels }))

app.post('/api/label', (req, res) => {
  const { ids, type } = req.body
  if (!Array.isArray(ids) || (type !== null && ![...TYPES, 'private'].includes(type))) return res.status(400).json({ error: 'Bad label' })
  for (const id of ids) {
    if (type === null) delete labels[id]
    else labels[id] = type
  }
  write('labels.json', labels)
  res.json({ ok: true })
})

// about 30% of each type becomes the test set; an email that already has a split keeps it
app.post('/api/lock', (req, res) => {
  const before = Object.fromEntries(read('labelled.json', []).map(row => [row.id, row.split]))
  const rows = mails
    .filter(m => TYPES.includes(labels[m.id]))
    .map(m => ({ ...m, type: labels[m.id], split: before[m.id] }))
  const counts = {}
  for (const type of TYPES) {
    const ofType = rows.filter(row => row.type === type)
    const wantTest = Math.round(ofType.length * 0.3) - ofType.filter(row => row.split === 'test').length
    shuffled(ofType.filter(row => !row.split), 5).forEach((row, i) => (row.split = i < wantTest ? 'test' : 'train'))
    counts[type] = { train: ofType.filter(row => row.split === 'train').length, test: ofType.filter(row => row.split === 'test').length }
  }
  write('labelled.json', rows)
  res.json({ saved: rows.length, counts })
})

app.listen(4000, '127.0.0.1', () => console.log('Labelling page: http://localhost:4000 (this computer only)'))
