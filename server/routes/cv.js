import { Router } from 'express'
import multer from 'multer'

import { accountWrite } from '../lib/accountactivity.js'
import { CV_MAX_BYTES } from '../lib/constants.js'
import { normalizeCvSkills, readCv, readPdfText, saveCv, updateCvSkills } from '../lib/cv.js'
import { isCrossOrigin } from '../lib/origin.js'

const pdfHeader = Buffer.from('%PDF-')
const cvSummary = ({ fileName, uploadedAt, skills }) => ({ fileName, uploadedAt, skills })
const receiveFile = multer({
  storage: multer.memoryStorage(),
  defParamCharset: 'utf8',
  limits: { fileSize: CV_MAX_BYTES + 1, files: 1, fields: 0, parts: 1 },
}).single('file')

export const cvRoutes = Router()

cvRoutes.get('/', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store')
    const cv = await readCv(req.session.userId)
    if (!cv) return res.status(404).json({ error: 'No CV uploaded' })
    res.json(cvSummary(cv))
  } catch (err) {
    console.error('[cv/get]', err.name, err.code)
    res.status(500).json({ error: 'Something went wrong' })
  }
})

cvRoutes.post('/', accountWrite(async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store')
    if (isCrossOrigin(req)) {
      return res.status(403).json({ error: 'Upload your CV from Opportune' })
    }
    try {
      await new Promise((resolve, reject) => receiveFile(req, res, err => (err ? reject(err) : resolve())))
    } catch (err) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'The PDF must be 2 MB or smaller' : 'Upload one PDF file'
      return res.status(400).json({ error: message })
    }

    const file = req.file
    if (!file || !file.buffer.subarray(0, pdfHeader.length).equals(pdfHeader)) {
      return res.status(400).json({ error: 'Upload one PDF file' })
    }
    const text = await readPdfText(file.buffer).catch(() => null)
    if (text === null) return res.status(400).json({ error: 'Could not read the PDF' })

    const cv = await saveCv(req.session.userId, file.originalname, text)
    res.json(cvSummary(cv))
  } catch (err) {
    console.error('[cv/upload]', err.name, err.code)
    res.status(500).json({ error: 'Something went wrong' })
  }
}))

cvRoutes.put('/skills', accountWrite(async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store')
    if (isCrossOrigin(req)) return res.status(403).json({ error: 'Edit your CV from Opportune' })
    const skills = normalizeCvSkills(req.body?.skills)
    if (skills === null) return res.status(400).json({ error: 'Use a list of non-empty skill names' })

    const cv = await updateCvSkills(req.session.userId, skills)
    if (!cv) return res.status(404).json({ error: 'No CV uploaded' })
    res.json(cvSummary(cv))
  } catch (err) {
    console.error('[cv/skills]', err.name, err.code)
    res.status(500).json({ error: 'Something went wrong' })
  }
}))
