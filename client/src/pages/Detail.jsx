import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { getCv, getOpportunity, getOpportunityEmail, updateOpportunity } from '../api.js'
import { Due } from '../components/Due.jsx'
import { Shell } from '../components/Shell.jsx'
import { CATEGORIES, CATEGORY_LABELS, STATUS_LABELS } from '../constants.js'
import { fmt } from '../dates.js'
import { toast } from '../toast.js'

// web addresses in the email text become links; split with a capture group puts them at the odd places
const WEB = /(https?:\/\/[^\s<>"')\]]+)/
const Linked = ({ text }) =>
  text.split(WEB).map((part, i) => (i % 2 ? <a key={i} href={part} target="_blank" rel="noreferrer">{part}</a> : part))

export function Detail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [opp, setOpp] = useState(undefined)
  const [mySkills, setMySkills] = useState([])
  const [email, setEmail] = useState(undefined) // the full email, read from Gmail; null if that failed
  const [showNote, setShowNote] = useState(false)

  useEffect(() => {
    let stale = false
    setOpp(undefined)
    setEmail(undefined)
    setShowNote(false)
    getOpportunity(id).then(result => {
      if (!stale) setOpp(result)
    }).catch(() => { if (!stale) setOpp(null) })
    getCv().then(cv => {
      if (!stale) setMySkills(cv.skills)
    }).catch(() => { if (!stale) setMySkills([]) })
    getOpportunityEmail(id).then(result => {
      if (!stale) setEmail(result)
    }).catch(err => {
      if (stale) return
      if (err.status === 401 && err.message === 'Google sign-in expired') navigate('/connect?error=expired', { replace: true })
      else setEmail(null)
    })
    return () => { stale = true }
  }, [id, navigate])

  useEffect(() => {
    if (opp) document.title = `${opp.subject} · Opportune`
  }, [opp])

  // message can be a function of the saved result, which says whether a sender rule was saved
  async function save(changes, message) {
    try {
      const saved = await updateOpportunity(id, changes)
      setOpp(saved)
      toast(typeof message === 'function' ? message(saved) : message)
    } catch {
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
  const requirements = opp.requirements?.length ? opp.requirements : email?.requirements ?? []

  return (
    <Shell page="dashboard">
      <Link className="back" to="/dashboard">Back to opportunities</Link>
      <div className="split">
        <div className="stack">
          <div>
            <h1>{opp.subject}</h1>
            <p className="muted">{opp.organisation}</p>
            {opp.applyLink
              ? <a className="btn" href={opp.applyLink} target="_blank" rel="noreferrer">Apply on their site</a>
              : <a className="btn" href={opp.gmailLink} target="_blank" rel="noreferrer">Apply as the email says</a>}{' '}
            {opp.applyLink && <a className="btn ghost" href={opp.gmailLink} target="_blank" rel="noreferrer">Open the original email</a>}
            {opp.howToApply && <p className="muted">{opp.howToApply}</p>}
          </div>
          {opp.needsReview && (
            <div className="box">
              <h2>Not sure about the type</h2>
              <p className="muted">We sorted this as {CATEGORY_LABELS[opp.category].toLowerCase()}, but not with much confidence. Confirm it, or change the type on the right.</p>
              <button className="btn" onClick={() => save({ category: opp.category }, 'Thanks, confirmed')}>Yes, that is right</button>
            </div>
          )}
          {requirements.length > 0 && <div className="box">
            <h2>Requirements from the email</h2>
            <ul className="mail flush">{requirements.map((line, index) => <li key={index}>{line}</li>)}</ul>
          </div>}
          <div className="box">
            <h2>The email</h2>
            {email?.note && (
              <p className="muted">
                Forwarded by {opp.from.replace(/<.*>/, '').trim() || opp.from}{' '}
                <button className="btn ghost" onClick={() => setShowNote(!showNote)}>{showNote ? 'Hide their note' : 'Show their note'}</button>
              </p>
            )}
            {showNote && email?.note && <p className="quote mail">{email.note}</p>}
            {email?.originalFrom && <p className="muted">From {email.originalFrom}</p>}
            {email ? <p className="mail"><Linked text={email.message} /></p> : <p className="quote">{opp.snippet}</p>}
            <p className="muted note">
              {email === undefined
                ? 'Loading the full email…'
                : email === null
                  ? 'Could not read the full email from Gmail, so this is the short snippet we keep.'
                  : 'Read from Gmail just now. Opportune keeps a short snippet and extracted details.'}
            </p>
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
                saved => saved.ruleSaved
                  ? `Saved. Future mail from this sender will be sorted as ${CATEGORY_LABELS[e.target.value].toLowerCase()}.`
                  : 'Saved for this email. This sender sends different kinds of mail, so no rule was made.',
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
