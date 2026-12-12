import * as chrono from 'chrono-node'

import { requirementsOf } from './requirements.js'
import { skillsIn } from './skills.js'

// fields for an email sorted as an opportunity; the full text is read here and then dropped (see docs/12-sorting-plan.md)
const DEADLINE_CUE = /deadline|apply (by|before)|last date|closes|closing date|due|register (by|before)|registration|submi(t|ssion)|until|no later than|before/i
const APPLY_CUE = /apply|application|register|registration|sign ?up|form|join|send (your )?(cv|resume)/i
const SKIP_LINK = /unsubscribe|preferences|privacy|\.(png|jpe?g|gif)\b/i
const PERSONAL_MAIL = new Set(['gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'live.com'])
const DOMAIN_ENDINGS = new Set(['com', 'org', 'net', 'edu', 'gov', 'pk', 'co', 'uk', 'io', 'ac', 'ca', 'us', 'info', 'email', 'mail'])
const DAY = 86400000

// a date with a cue word just before it ("Deadline: 15 December"); for events, the first coming date
export function findDeadline(text, receivedAt, category) {
  const dates = chrono.en.GB // day before month (10/12 is 10 December), as in Pakistani mail
    .parse(text.slice(0, 5000), receivedAt, { forwardDate: true })
    .filter(found => found.start.isCertain('day') || found.start.isCertain('weekday'))
    .map(found => ({ date: (found.end ?? found.start).date(), before: text.slice(Math.max(0, found.index - 60), found.index) }))
    .filter(({ date }) => date >= receivedAt - DAY && date - receivedAt < 2 * 365 * DAY)
  const cued = dates.find(({ before }) => DEADLINE_CUE.test(before))
  return (cued ?? (category === 'event' ? dates[0] : null))?.date ?? null
}

// the main word of the sender's domain (Indeed, NUST); for personal mail, the sender's name
export function organisationOf(from, domain) {
  const name = from.replace(/<[^>]*>/, '').replace(/["']/g, '').trim()
  if (!domain || PERSONAL_MAIL.has(domain)) return name || null
  const word = domain.split('.').filter(part => !DOMAIN_ENDINGS.has(part)).pop() || domain
  return word.length <= 5 ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1)
}

// only a web link the email presents as the way to apply (a form, a registration page); a homepage or social link
// that is merely there is never used, and other ways to apply (email a CV) are left to the "how to apply" line
export function applyLinkOf(links) {
  return (
    links.find(
      link => /^https?:\/\//i.test(link.url) && !SKIP_LINK.test(link.url) && !SKIP_LINK.test(link.label) &&
        (APPLY_CUE.test(link.label) || /forms\.gle|docs\.google\.com\/forms|apply/i.test(link.url)),
    )?.url ?? null
  )
}

const HOW_CUE = /how to apply|to apply|apply (by|via|through|at|here|online|now)|send (your )?(cv|resume)|submit (your )?(cv|resume|application)|please submit|register (here|via|at|through|by|now)|registration (link|form)/i

// paragraphs are separated by blank lines; a paragraph wrapped over several lines is joined back, and *bold* marks dropped
const paragraphsOf = text => text.replace(/\*/g, '').split(/\n\s*\n/).map(p => p.replace(/\s+/g, ' ').replace(/ ([.,;:])/g, '$1').trim()).filter(Boolean)

// the email's own words about applying, at most 300 characters
export function howToApplyOf(text) {
  const paragraphs = paragraphsOf(text)
  const at = paragraphs.findIndex(p => HOW_CUE.test(p))
  if (at < 0) return null
  let first = paragraphs[at]
  if (first.length > 300) first = first.slice(first.lastIndexOf('. ', first.search(HOW_CUE)) + 1).trim() // start at the cue's sentence
  const parts = [first]
  // a heading ("How to Apply", "Please submit:") takes the short lines after it; a sentence stands alone
  if (first.endsWith(':') || (first.length < 40 && !/[.!?"']$/.test(first))) {
    for (const next of paragraphs.slice(at + 1, at + 8)) {
      if (next.length >= 100) break
      parts.push(next)
    }
  }
  const words = parts.join(' ')
  return words.length > 300 ? `${words.slice(0, 299)}…` : words
}

export function extract(email, text, links, originalMessage = text) {
  const opportunity = email.category !== 'other'
  return {
    organisation: organisationOf(email.from || '', email.fromDomain),
    deadline: opportunity ? findDeadline(`${email.subject}\n${text}`, email.receivedAt, email.category) : null,
    applyLink: opportunity ? applyLinkOf(links) : null,
    howToApply: opportunity ? howToApplyOf(text) : null,
    requirements: opportunity ? requirementsOf(originalMessage) : [],
    skills: opportunity ? skillsIn(`${email.subject}\n${text}`) : [],
  }
}
