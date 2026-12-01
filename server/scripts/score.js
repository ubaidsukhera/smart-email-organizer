import { existsSync, readFileSync } from 'node:fs'

// local only: node scripts/score.js. Checks the sorter on the labelled mail in local/ (CP-27, CP-28, CP-28a).
const before = process.memoryUsage().rss
const t0 = performance.now()
const { pieceIds } = await import('../lib/embed.js')
const { docOf, sortEmail } = await import('../lib/sort.js')
const loadMs = performance.now() - t0
const loadMb = (process.memoryUsage().rss - before) / 1e6

const local = name => new URL(`../../local/${name}`, import.meta.url)
const rows = JSON.parse(readFileSync(local('labelled.json'), 'utf8'))
const sorted = rows.map(row => ({ ...row, ...sortEmail(row) }))

// 1. Node gives the same answers as Python (reference.json comes from training/export_model.ipynb)
if (existsSync(local('reference.json'))) {
  const ref = new Map(JSON.parse(readFileSync(local('reference.json'), 'utf8')).map(r => [r.id, r]))
  const both = sorted.filter(row => ref.has(row.id))
  const sameIds = both.filter(row => JSON.stringify(pieceIds(docOf(row))) === JSON.stringify(ref.get(row.id).ids)).length
  const sameType = both.filter(row => row.category === ref.get(row.id).type).length
  const gap = Math.max(...both.map(row => Math.abs((row.confidence ?? 1) - ref.get(row.id).confidence)))
  console.log(`1. Same as Python: word pieces ${sameIds} of ${both.length}, type ${sameType} of ${both.length}, largest confidence gap ${gap.toExponential(1)}`)
} else console.log('1. local/reference.json not found, so the Python check is skipped')

// 2. scores on the locked test rows
const test = sorted.filter(row => row.split === 'test')
const TYPES = ['internship', 'job', 'scholarship', 'event', 'other']
console.log('\n2. Test rows:', test.length)
console.log('type          precision  recall  F1    rows')
const f1 = {}
const recall = {}
for (const type of TYPES) {
  const right = test.filter(row => row.type === type && row.category === type).length
  const predicted = test.filter(row => row.category === type).length
  const actual = test.filter(row => row.type === type).length
  const p = predicted ? right / predicted : 0
  recall[type] = actual ? right / actual : 0
  f1[type] = p + recall[type] ? (2 * p * recall[type]) / (p + recall[type]) : 0
  console.log(`${type.padEnd(13)} ${p.toFixed(2).padStart(9)}  ${recall[type].toFixed(2).padStart(6)}  ${f1[type].toFixed(2)}  ${actual}`)
}
const macro = ['internship', 'job', 'event', 'other'].reduce((sum, type) => sum + f1[type], 0) / 4
const meets = macro >= 0.75 && ['internship', 'job', 'event'].every(type => recall[type] >= 0.7)
const maybe = test.filter(row => row.needsReview).length
console.log(`macro-F1 (4 types) ${macro.toFixed(2)}; to Maybe ${maybe} of ${test.length}; meets target: ${meets}`)

// 3. memory and time
const t1 = performance.now()
for (let i = 0; i < 10; i++) for (const row of rows) sortEmail(row)
const msPer1000 = ((performance.now() - t1) / (10 * rows.length)) * 1000
console.log(`\n3. Model load ${loadMs.toFixed(0)} ms, about ${loadMb.toFixed(0)} MB; sorting ${msPer1000.toFixed(0)} ms per 1000 emails; process now ${(process.memoryUsage().rss / 1e6).toFixed(0)} MB`)
