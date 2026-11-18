import { useEffect, useState } from 'react'

import { getCv, saveCvSkills, uploadCv } from '../api.js'
import { Shell } from '../components/Shell.jsx'
import { ago, fmt } from '../dates.js'
import { toast } from '../toast.js'

export function Profile() {
  const [cv, setCv] = useState(null)
  const [failed, setFailed] = useState(false)
  const [newSkill, setNewSkill] = useState('')

  useEffect(() => {
    getCv().then(setCv).catch(() => setFailed(true))
  }, [])

  async function run(action, message) {
    try {
      const next = await action()
      setCv(next)
      toast(message(next))
    } catch (err) {
      console.error('[profile]', err)
      toast('Could not save that change. Try again.')
    }
  }

  function upload(e) {
    const file = e.target.files[0]
    if (!file) return
    run(() => uploadCv(file), next => `Read ${file.name}. Found ${next.skills.length} skills.`)
  }

  function addSkill(e) {
    e.preventDefault()
    const skill = newSkill.trim()
    if (!skill || cv.skills.includes(skill)) return
    setNewSkill('')
    run(() => saveCvSkills([...cv.skills, skill]), () => `Added ${skill}`)
  }

  if (failed || !cv) {
    return (
      <Shell page="profile">
        <p className="muted">{failed ? 'Could not load your CV. Try refreshing the page.' : 'Loading…'}</p>
      </Shell>
    )
  }

  const uploaded = ago(cv.uploadedAt) === 'just now' ? 'just now' : fmt(cv.uploadedAt)

  return (
    <Shell page="profile">
      <div className="head">
        <div>
          <h1>Profile and CV</h1>
          <p className="muted">These skills decide the For you list and Where you stand.</p>
        </div>
      </div>
      <div className="stack narrow">
        <div className="box cvbox">
          <div>
            <h2 className="flush">CV</h2>
            <span className="muted">{cv.fileName}, uploaded {uploaded}</span>
          </div>
          <label className="btn ghost" htmlFor="cv">Replace CV</label>
          <input type="file" id="cv" accept=".pdf" hidden onChange={upload} />
        </div>
        <div className="box">
          <h2>Skills found in your CV</h2>
          <div>
            {cv.skills.map(skill => (
              <span className="tagx" key={skill}>
                {skill}
                <button
                  aria-label={`Remove ${skill}`}
                  onClick={() => run(() => saveCvSkills(cv.skills.filter(s => s !== skill)), () => `Removed ${skill}`)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <form className="addform" onSubmit={addSkill}>
            <input
              type="text"
              placeholder="Add a skill"
              aria-label="Add a skill"
              value={newSkill}
              onChange={e => setNewSkill(e.target.value)}
            />
            <button className="btn ghost">Add</button>
          </form>
        </div>
      </div>
    </Shell>
  )
}
