import { PDFParse } from 'pdf-parse'

import { Cv } from '../models/Cv.js'
import { SKILLS, skillsIn } from './skills.js'

const summaryFields = 'fileName uploadedAt skills -_id'
const skillNames = new Map(SKILLS.map(({ name }) => [name.toLowerCase(), name]))

export function readCv(userId) {
  return Cv.findOne({ userId }, summaryFields).lean()
}

// trims names, drops repeats ignoring case, keeps a known skill's usual spelling; null if the list is not valid
export function normalizeCvSkills(skills) {
  if (!Array.isArray(skills)) return null
  const names = new Map()
  for (const skill of skills) {
    if (typeof skill !== 'string' || !skill.trim()) return null
    const name = skill.trim()
    const key = name.toLowerCase()
    if (!names.has(key)) names.set(key, skillNames.get(key) ?? name)
  }
  return [...names.values()]
}

export function updateCvSkills(userId, skills) {
  return Cv.findOneAndUpdate(
    { userId },
    { $set: { skills } },
    { returnDocument: 'after', projection: summaryFields },
  ).lean()
}

export async function readPdfText(buffer) {
  const parser = new PDFParse({ data: new Uint8Array(buffer), isEvalSupported: false, verbosity: 0 })
  try {
    const { pages } = await parser.getText()
    return pages.map(page => page.text).join('\n\n').trim()
  } finally {
    await parser.destroy()
  }
}

export function saveCv(userId, fileName, text) {
  const skills = skillsIn(text.replace(/\s+/g, ' '))
  return Cv.findOneAndUpdate(
    { userId },
    { $set: { fileName, text, skills, uploadedAt: new Date() } },
    { upsert: true, returnDocument: 'after', projection: summaryFields },
  ).lean()
}
