// sender rules first, then trusted keyword rules, then the model; see docs/12-sorting-plan.md
let model = null
try {
  const [{ embed }, classifier] = await Promise.all([import('./embed.js'), import('./classify.js')])
  model = { embed, ...classifier }
} catch (err) {
  console.warn('[sort] model files not loaded, using keyword rules only:', err.code || err.message)
}

const FALLBACK_RULES = {
  scholarship: 'scholarship|fellowship|bursary|financial aid|fully funded',
  internship: '\\bintern(?:ship)?s?\\b|trainee|apprentice',
  job: '\\bjobs?\\b|vacanc|hiring|career|full[- ]time|part[- ]time|recruit',
  event: '\\bevent\\b|workshop|seminar|webinar|competition|hackathon|conference|bootcamp|contest|registration|ceremony|summit|symposium',
}
// with the model only its trusted rules run first; without it every rule is used
const ruleSource = model ? model.rules : FALLBACK_RULES
const keywordRules = (model ? model.keywordTypes : Object.keys(FALLBACK_RULES)).map(type => [type, new RegExp(ruleSource[type], 'i')])

// the same text the model was trained on: subject, then the stored snippet
export const docOf = email => `${email.subject || ''}. ${email.snippet || ''}`

// senderRules: Map of fromAddress -> category, from the user's corrections
export function sortEmail(email, senderRules = new Map()) {
  const fromSender = senderRules.get(email.fromAddress)
  if (fromSender) return { category: fromSender, categorySource: 'sender', confidence: null, needsReview: false }
  const doc = docOf(email)
  const hit = keywordRules.find(([, rx]) => rx.test(doc))
  if (hit) return { category: hit[0], categorySource: 'keyword', confidence: null, needsReview: false }
  if (!model) return { category: 'other', categorySource: 'keyword', confidence: null, needsReview: false }
  const { category, confidence } = model.classify(model.embed(doc))
  return { category, categorySource: 'model', confidence, needsReview: confidence < model.threshold }
}
