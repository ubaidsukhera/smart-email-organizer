import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { getMe, getOpportunities } from '../api.js'

export function Sync() {
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Reading your inbox · Opportune'
    let stale = false
    Promise.all([getMe(), getOpportunities()])
      .then(([me, opportunities]) => {
        if (!stale) setData({ email: me.email, count: opportunities.items.length })
      })
      .catch(() => { if (!stale) setFailed(true) })
    return () => { stale = true }
  }, [])

  useEffect(() => {
    if (!data) return
    const timer = setTimeout(() => navigate('/dashboard', { replace: true }), 4200)
    return () => clearTimeout(timer)
  }, [data, navigate])

  return (
    <div className="center">
      <div className="box">
        <Link className="wordmark" to="/">opportune</Link>
        <h1 className="connect-title">Reading your inbox</h1>
        <p className="muted">The first time takes a minute or two. After that, only new mail is fetched.</p>
        <p className="muted note">This preview uses sample data. No Gmail messages are being read.</p>
        {failed || !data ? (
          <p className="muted" role="status">{failed ? 'Could not load the preview. Go back and try again.' : 'Loading…'}</p>
        ) : (
          <ul className="sync" id="steps">
            <li className="done">Sample account: {data.email}, read-only</li>
            <li className="done">{data.count} sample emails from the last 6 months might be opportunities</li>
            <li className="done">{data.count} sorted into internships, jobs, scholarships, events and other</li>
            <li className="done">Sample deadlines and apply links ready</li>
          </ul>
        )}
        {data && <Link className="btn" to="/dashboard">Go to my opportunities</Link>}
        {failed && <Link className="btn ghost" to="/connect">Go back</Link>}
      </div>
    </div>
  )
}
