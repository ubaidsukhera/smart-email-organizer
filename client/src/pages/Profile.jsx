import { useEffect, useRef, useState } from 'react'

import { getCv, saveCvSkills, uploadCv } from '../api.js'
import { Shell } from '../components/Shell.jsx'
import { CV_MAX_BYTES } from '../constants.js'
import { ago, fmt } from '../dates.js'
import { toast } from '../toast.js'

export function Profile() {
  const [cv, setCv] = useState(undefined)
  const [loadFailed, setLoadFailed] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [skillName, setSkillName] = useState('')
  const [savingSkills, setSavingSkills] = useState(false)
  const [skillError, setSkillError] = useState('')
  const fileInput = useRef(null)
  const busy = uploading || savingSkills

  useEffect(() => {
    let stale = false
    async function load() {
      try {
        const result = await getCv()
        if (!stale) setCv(result)
      } catch (err) {
        if (stale) return
        if (err.status === 404) setCv(null)
        else setLoadFailed(true)
      }
    }
    load()
    return () => { stale = true }
  }, [])

  async function upload(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file || busy) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadError('Choose a PDF file.')
      return
    }
    if (file.size > CV_MAX_BYTES) {
      setUploadError('Choose a PDF that is 2 MB or smaller.')
      return
    }

    setUploadError('')
    setUploading(true)
    try {
      const saved = await uploadCv(file)
      setCv(saved)
      setSkillName('')
      setSkillError('')
      const count = saved.skills.length
      toast(`CV saved. Found ${count} ${count === 1 ? 'skill' : 'skills'}.`)
    } catch (err) {
      setUploadError(err.status === 400 ? 'Could not read that PDF. Try another file.' : 'Could not save your CV. Try again.')
    } finally {
      setUploading(false)
    }
  }

  async function saveSkills(skills, message) {
    if (busy) return false
    setSkillError('')
    setSavingSkills(true)
    try {
      setCv(await saveCvSkills(skills))
      toast(message)
      return true
    } catch {
      setSkillError('Could not save your skills. Try again.')
      return false
    } finally {
      setSavingSkills(false)
    }
  }

  async function addSkill(event) {
    event.preventDefault()
    const name = skillName.trim()
    if (!name) {
      setSkillError('Enter a skill name.')
      return
    }
    if (cv.skills.some(skill => skill.toLowerCase() === name.toLowerCase())) {
      setSkillError('That skill is already on your list.')
      return
    }
    if (await saveSkills([...cv.skills, name], 'Skill added.')) setSkillName('')
  }

  const uploaded = cv && (ago(cv.uploadedAt) === 'just now' ? 'just now' : fmt(cv.uploadedAt))

  return (
    <Shell page="profile">
      <div className="head">
        <div>
          <h1>Profile and CV</h1>
          <p className="muted">Upload a PDF to see the skills Opportune finds.</p>
        </div>
      </div>
      {loadFailed && <p className="muted" role="alert">Could not load your CV. Try refreshing the page.</p>}
      {!loadFailed && cv === undefined && <p className="muted" role="status">Loading…</p>}
      {cv !== undefined && <div className="stack narrow">
        <div className="box cvbox">
          <div>
            <h2 className="flush">CV</h2>
            <span className="muted">{cv ? `${cv.fileName}, uploaded ${uploaded}` : 'No CV uploaded.'}</span>
          </div>
          <button type="button" className="btn ghost" onClick={() => fileInput.current.click()} disabled={busy}>
            {uploading ? 'Reading PDF…' : cv ? 'Replace CV' : 'Upload CV'}
          </button>
          <input ref={fileInput} type="file" accept=".pdf,application/pdf" hidden onChange={upload} />
        </div>
        {uploadError && <p className="muted" role="alert">{uploadError}</p>}
        {cv && <div className="box cv-skills">
          <h2>CV skills</h2>
          {cv.skills.length ? cv.skills.map(skill => (
            <span className="tagx" key={skill}>
              {skill}
              <button
                type="button"
                aria-label={`Remove ${skill}`}
                disabled={busy}
                onClick={() => saveSkills(cv.skills.filter(name => name !== skill), 'Skill removed.')}
              >×</button>
            </span>
          )) : (
            <p className="muted flush">No skills saved yet.</p>
          )}
          <form className="addform" onSubmit={addSkill}>
            <input
              type="text"
              aria-label="Add a skill"
              placeholder="Add a skill"
              value={skillName}
              disabled={busy}
              onChange={event => setSkillName(event.target.value)}
            />
            <button className="btn ghost" disabled={busy}>Add</button>
          </form>
          {savingSkills && <p className="muted top8" role="status">Saving skills…</p>}
          {skillError && <p className="muted top8" role="alert">{skillError}</p>}
        </div>}
      </div>}
    </Shell>
  )
}
