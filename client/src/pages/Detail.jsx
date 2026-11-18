import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { getCv, getOpportunity, updateOpportunity } from '../api.js'
import { Due } from '../components/Due.jsx'
import { Shell } from '../components/Shell.jsx'
import { CATEGORIES, CATEGORY_LABELS, STATUS_LABELS } from '../constants.js'
import { fmt } from '../dates.js'
import { toast } from '../toast.js'

export function Detail() {
  const { id } = useParams()
  const [opp, setOpp] = useState(undefined)
  const [mySkills, setMySkills] = useState([])

  useEffect(() => {
    getOpportunity(id).then(setOpp).catch(() => setOpp(null))
    getCv().then(cv => setMySkills(cv.skills)).catch(() => setMySkills([]))
  }, [id])

  useEffect(() => {
    if (opp) document.title = `${opp.subject} · Opportune`
  }, [opp])

  async function save(changes, message) {
    try {
      setOpp(await updateOpportunity(id, changes))
      toast(message)
    } catch (err) {
      console.error('[detail/save]', err)
      toast('Could not save that change. Try again.')
    }
  }

  if (!opp) {
    return (
      <Shell page="dashboard">
        <Link className="back" to="/dashboard">Back to opportunities</Link>
        <p className="muted">{opp === null ? 'We could not find that opportunity.' : 'Loading…'}</p>
      </Shell>
    )
  }

  const got = opp.skills.filter(s => mySkills.includes(s))
  const missing = opp.skills.filter(s => !mySkills.includes(s))

  return (
    <Shell page="dashboard">
      <Link className="back" to="/dashboard">Back to opportunities</Link>
      <div className="split">
        <div className="stack">
          <div>
            <h1>{opp.subject}</h1>
            <p className="muted">{opp.organisation}</p>
            <button className="btn" onClick={() => toast(`This opens ${opp.organisation}'s own application page`)}>
              Apply on their site
            </button>{' '}
            <button className="btn ghost" onClick={() => toast('This opens the original email in Gmail')}>
              Open the original email
            </button>
          </div>
          <div className="box">
            <h2>From the email</h2>
            <p className="quote">{opp.snippet}</p>
            <p className="muted note">We keep this short snippet only, never the full email.</p>
          </div>
          <div className="box">
            <h2>Skills it asks for</h2>
            <div>
              {opp.skills.length > 0 ? (
                <>
                  <p>On your CV: {got.join(', ') || 'none of them'}</p>
                  <p className="muted flush">Not on your CV yet: {missing.join(', ') || 'none'}</p>
                </>
              ) : (
                <p className="muted flush">The email does not mention any skills.</p>
              )}
            </div>
          </div>
        </div>
        <div className="stack">
          <div className="box">
            <dl>
              <dt>Deadline</dt>
              <dd>
                {opp.deadline
                  ? <>{fmt(opp.deadline)} {new Date(opp.deadline).getFullYear()}<br /><Due deadline={opp.deadline} /></>
                  : 'Not stated'}
              </dd>
              <dt>Type</dt>
              <dd><span className={`tag ${opp.category}`}>{CATEGORY_LABELS[opp.category]}</span></dd>
              <dt>Received</dt>
              <dd>{fmt(opp.receivedAt)}</dd>
            </dl>
          </div>
          <div className="box">
            <label className="f" htmlFor="status">Your status</label>
            <select
              id="status"
              className="full"
              value={opp.status}
              onChange={e => save(
                { status: e.target.value },
                e.target.value === 'none' ? 'Removed from your tracker' : `Marked as ${e.target.value}`,
              )}
            >
              {Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <label className="f next" htmlFor="cat">Sorted wrongly? Change the type</label>
            <select
              id="cat"
              className="full"
              value={opp.category}
              onChange={e => save(
                { category: e.target.value },
                `Saved. Future mail from ${opp.organisation} will be sorted as ${CATEGORY_LABELS[e.target.value].toLowerCase()}.`,
              )}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
            </select>
          </div>
        </div>
      </div>
    </Shell>
  )
}
