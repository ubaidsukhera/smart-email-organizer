import { readFileSync } from 'node:fs'

// logistic regression from training/export_model.ipynb: one weight per vector number and type, then softmax
const model = JSON.parse(readFileSync(new URL('../model/classifier.json', import.meta.url), 'utf8'))
export const { threshold, rules, keywordTypes } = model

export function classify(vector) {
  const scores = model.coef.map((weights, k) => weights.reduce((sum, w, j) => sum + w * vector[j], model.intercept[k]))
  const top = Math.max(...scores)
  const exps = scores.map(s => Math.exp(s - top)) // minus the top score keeps exp from overflowing
  const total = exps.reduce((a, b) => a + b)
  // the top score became exp(0) = 1, so its position is the answer and 1 / total is its probability
  const best = exps.indexOf(1)
  return { category: model.classes[best], confidence: 1 / total }
}
