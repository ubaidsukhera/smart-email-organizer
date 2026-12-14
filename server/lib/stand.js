import { Cv } from '../models/Cv.js'
import { Opportunity } from '../models/Opportunity.js'
import { SKILLS } from './skills.js'

const STAND_MONTHS = 6
const resources = new Map(SKILLS.map(({ name, resource }) => [name.toLowerCase(), resource]))

export async function skillCounts(userId, month) {
  const currentMonth = new Date()
  currentMonth.setUTCDate(1)
  currentMonth.setUTCHours(0, 0, 0, 0)
  const months = []
  for (let offset = STAND_MONTHS - 1; offset >= 0; offset -= 1) {
    const date = new Date(currentMonth)
    date.setUTCMonth(date.getUTCMonth() - offset)
    months.push(date.toISOString().slice(0, 7))
  }

  const start = new Date(`${month ?? months[0]}-01T00:00:00Z`)
  const end = new Date(`${month ?? months.at(-1)}-01T00:00:00Z`)
  end.setUTCMonth(end.getUTCMonth() + 1)

  const [opportunities, cv] = await Promise.all([
    Opportunity.find({
      userId,
      category: { $ne: 'other' },
      receivedAt: { $gte: start, $lt: end },
      'skills.0': { $exists: true },
    }, 'skills -_id').lean(),
    Cv.findOne({ userId }, 'skills -_id').lean(),
  ])
  const cvSkills = new Set(cv?.skills?.map(name => name.toLowerCase()))

  const counts = new Map()
  for (const { skills } of opportunities) {
    for (const name of new Set(skills)) counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  const skills = [...counts]
    .sort(([a, aCount], [b, bCount]) => bCount - aCount || a.localeCompare(b))
    .slice(0, 10)
    .map(([name, count]) => ({ name, count, onCv: cvSkills.has(name.toLowerCase()) }))

  const missing = skills.filter(skill => !skill.onCv)
  const coverage = cv && skills.length ? (skills.length - missing.length) / skills.length : null
  const gaps = coverage === null ? [] : missing.slice(0, 4).map(({ name, count }) => ({
    name,
    count,
    resource: resources.get(name.toLowerCase()) ?? null,
  }))

  return { months, skills, emails: opportunities.length, coverage, gaps }
}
