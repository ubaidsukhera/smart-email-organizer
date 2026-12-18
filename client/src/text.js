// subjects as people read them: forwarding and list tags removed from the front
export const cleanTitle = subject =>
  subject.replace(/^(?:\s*(?:\[[^\]]{1,30}\]|(?:re|fwd?|fw)\s*:))+\s*/i, '').trim() || subject

// a very long email is mostly layout; show the start, cut at a paragraph
export function shorten(text, limit = 3500) {
  if (text.length <= limit) return { text, cut: false }
  const end = text.lastIndexOf('\n\n', limit)
  return { text: text.slice(0, end > limit / 2 ? end : limit), cut: true }
}
