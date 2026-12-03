const HEADING = /^(?:(?:minimum|basic|essential|preferred|job|academic|candidate|required)\s+)?(?:requirements?|qualifications?|eligibility(?: criteria)?|who can apply)(?:\s*[:–—]\s*(.*))?$/i
const NEXT_SECTION = /^(?:how to apply|to apply|apply now|application\b|please (?:submit|apply|send)|deadline\b|responsibilities\b|duties\b|what you.ll do|benefits\b|about (?:us|the role)|location\b|salary\b|contact\b|thanks\b|regards\b|https?:\/\/)/i
const BULLET = /^(?:[-*•–]|\d+[.)])\s+/
const CONTINUATION = /^(?:must\b|at least\b|minimum\b|experience\b|proficiency\b|proficient\b|knowledge\b|degree\b|enrolled\b|eligible\b|ability\b|strong\b|fluent\b|\d+\s*\+?\s*years?\b)/i
const MAX_LINES = 4
const MAX_TEXT = 300

export function requirementsOf(text) {
  const requirements = []
  let inSection = false
  let afterBlank = false
  let remaining = MAX_TEXT

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\*\*/g, '').trim().replace(/^\*(?=\S)|\*$/g, '')
    if (!line) {
      afterBlank = true
      continue
    }
    const bullet = BULLET.test(line)
    const cleaned = line.replace(BULLET, '').replace(/\s+/g, ' ')
    const heading = cleaned.match(HEADING)
    if (heading) {
      inSection = true
      afterBlank = false
    }
    if (!inSection) continue
    const requirement = heading ? heading[1]?.trim() : cleaned
    if (!requirement) continue
    if (NEXT_SECTION.test(requirement) || (afterBlank && requirements.length && !bullet && !CONTINUATION.test(requirement))) break
    if (requirement.length > remaining || requirements.length === MAX_LINES) break
    requirements.push(requirement)
    remaining -= requirement.length
    afterBlank = false
  }

  return requirements
}
