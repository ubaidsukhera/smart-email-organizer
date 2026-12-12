import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { getCv, getOpportunities } from '../api.js'
import { Bars } from '../components/Bars.jsx'
import { OppRow } from '../components/OppRow.jsx'
import { toast } from '../toast.js'

export function Landing() {
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const [params] = useSearchParams()
  const deleted = params.get('deleted') === '1'
  const googleRevokeFailed = params.get('deleted') === 'google'

  useEffect(() => {
    document.title = 'Opportune · Never miss an opportunity'
    let stale = false
    Promise.all([getOpportunities(), getCv().catch(() => ({ skills: [] }))])
      .then(([opportunities, cv]) => {
        if (!stale) setData({ items: opportunities.items, skills: cv.skills })
      })
      .catch(() => { if (!stale) setFailed(true) })
    return () => { stale = true }
  }, [])

  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(() => toast('Your connection and all your data have been deleted.'), 0)
    return () => clearTimeout(timer)
  }, [deleted])

  const counts = {}
  data?.items.forEach(opp => opp.skills.forEach(skill => { counts[skill] = (counts[skill] || 0) + 1 }))
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([label, value]) => ({ label, value, mine: data.skills.includes(label) }))

  return (
    <div className="site">
      {googleRevokeFailed && <p role="alert">
        Your Opportune data was deleted. Remove Opportune from your <a href="https://myaccount.google.com/connections">Google account connections</a> to finish disconnecting it.
      </p>}
      <header className="topbar">
        <Link className="wordmark" to="/">opportune</Link>
        <nav>
          <a href="#how">How it works</a>
          <a href="#stand">Where you stand</a>
          <a href="#privacy">Privacy</a>
          <Link className="btn" to="/connect">Continue with Google</Link>
        </nav>
      </header>
      <section className="intro">
        <h1>Never miss an opportunity.</h1>
        <p className="lead">Opportune reads your Gmail, finds the internships, jobs, scholarships and events buried in it, and lists them in one place, sorted by deadline.</p>
        <Link className="btn" to="/connect">Continue with Google</Link>
        <p className="muted intro-note">Free for students. Read-only access.</p>
      </section>
      <div className="rows preview" id="preview" aria-hidden="true" inert>
        {data ? [6, 3, 1, 5].map(id => data.items.find(opp => opp.id === id)).filter(Boolean)
          .map(opp => <OppRow key={opp.id} opp={opp} mySkills={data.skills} />)
          : <p className="muted empty">{failed ? 'Could not load the preview. Try refreshing.' : 'Loading…'}</p>}
        {data && data.items.length === 0 && <p className="muted empty">No sample opportunities to show.</p>}
      </div>
      <section className="section" id="how">
        <h2>Filter your mail. Apply from one place.</h2>
        <ol>
          <li>Sign in with Google and allow read-only access. There is no new password.</li>
          <li>Opportune looks through the last two weeks of your mail, sorts out the opportunities, and finds the deadline and apply link where the email gives them.</li>
          <li>You see what closes soon, track what you have applied to, and apply on each organisation's own site.</li>
        </ol>
      </section>
      <section className="section" id="stand">
        <h2>See where you stand</h2>
        <div>
          <p>Opportune counts the skills your opportunity emails ask for and compares them with your CV, so you can see what your field wants and what to learn next.</p>
          <div id="standbars" className="stand-preview"><Bars rows={rows} /></div>
          <p className="legend"><i className="have" />on your CV <i className="miss" />not on your CV yet</p>
        </div>
      </section>
      <section className="section" id="privacy">
        <h2>Your mail stays yours</h2>
        <ul>
          <li>Read-only access. Opportune cannot send, change or delete your mail.</li>
          <li>Nothing from your mail is made public or shown to another user.</li>
          <li>We keep a short snippet of each opportunity email, never the full email.</li>
          <li>One button disconnects your account and deletes everything.</li>
        </ul>
      </section>
      <section className="section">
        <h2>You miss all the shots you don't take.</h2>
        <div>
          <p>Never miss an opportunity with Opportune.</p>
          <Link className="btn" to="/connect">Continue with Google</Link>
        </div>
      </section>
      <footer>opportune · read-only Gmail access, built for students</footer>
    </div>
  )
}
