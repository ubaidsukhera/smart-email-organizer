import { readFileSync } from 'node:fs'

// turns an email into one vector: the same recipe as training/export_model.ipynb, step 5
const dir = new URL('../model/', import.meta.url)
const { lowercase, prefix, dim, tokens } = JSON.parse(readFileSync(new URL('tokens.json', dir), 'utf8'))
const vocab = new Map(tokens.map((piece, id) => [piece, id]))

// vectors.bin: one float scale per row, then every row as whole numbers from -127 to 127
const file = readFileSync(new URL('vectors.bin', dir))
const scales = new Float32Array(file.buffer.slice(file.byteOffset, file.byteOffset + 4 * tokens.length))
const values = new Int8Array(file.buffer.slice(file.byteOffset + 4 * tokens.length, file.byteOffset + file.length))

// runs of letters and digits, and single punctuation marks, without accents
export function words(text) {
  if (lowercase) text = text.toLowerCase()
  return text.normalize('NFD').replace(/\p{Mn}/gu, '').match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) || []
}

// each word cut into the longest pieces in the vocabulary; a word that cannot be cut is skipped
export function pieceIds(text) {
  const ids = []
  for (const word of words(text)) {
    const chars = Array.from(word)
    if (chars.length > 100) continue
    const pieces = []
    let start = 0
    while (start < chars.length) {
      let end = chars.length
      while (end > start && !vocab.has((start ? prefix : '') + chars.slice(start, end).join(''))) end--
      if (end === start) break
      pieces.push(vocab.get((start ? prefix : '') + chars.slice(start, end).join('')))
      start = end
    }
    if (start === chars.length) ids.push(...pieces)
  }
  return ids.slice(0, 512)
}

// the average of the piece vectors, scaled to length 1
export function embed(text) {
  const ids = pieceIds(text)
  const v = new Float64Array(dim)
  // fround matches Python, which multiplies in 32-bit floats
  for (const id of ids) for (let j = 0; j < dim; j++) v[j] += Math.fround(values[id * dim + j] * scales[id])
  const norm = Math.hypot(...v) || 1 // scaling to length 1 makes dividing by the count unnecessary
  return v.map(x => x / norm)
}
