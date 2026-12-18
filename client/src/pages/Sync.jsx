import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { getMe, getSyncStatus, startSync } from '../api.js'

const emails = n => `${n} ${n === 1 ? 'email' : 'emails'}`

export function Sync() {
  const [email, setEmail] = useState(null)
  const [status, setStatus] = useState(null)
  const [result, setResult] = useState(null)
  const [failed, setFailed] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Reading your inbox · Opportune'
    let stale = false
    const readStatus = () =>
      getSyncStatus()
        .then(next => { if (!stale) setStatus(next) })
        .catch(() => {}) // the next poll tries again

    getMe()
      .then(me => {
        if (stale) return
        if (me) setEmail(me.email)
        else navigate('/', { replace: true })
      })
      .catch(() => {})
    startSync()
      .then(data => {
        if (stale) return
        setResult(data)
        readStatus()
      })
      .catch(err => {
        if (stale) return
        if (err.status === 401) navigate(err.message === 'Google sign-in expired' ? '/connect?error=expired' : '/', { replace: true })
        else setFailed(true)
      })
    const timer = setInterval(readStatus, 2000)
    return () => {
      stale = true
      clearInterval(timer)
    }
  }, [navigate])

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => navigate('/dashboard', { replace: true }), 1500)
    return () => clearTimeout(timer)
  }, [result, navigate])

  const found = status && status.stage && status.stage !== 'searching' ? status.found : null

  return (
    <div className="center">
      <div className="box">
        <Link className="wordmark" to="/">opportune</Link>
        <h1 className="connect-title">Reading your inbox</h1>
        <p className="muted">The first time takes a minute or two. After that, only new mail is fetched.</p>
        {failed ? (
          <p className="muted" role="status">Something went wrong while reading your inbox. Go back and try again.</p>
        ) : (
          <ul className="sync" id="steps">
            <li className={email ? 'done' : undefined}>
              {email ? `Connected to ${email}, read-only` : 'Connecting…'}
            </li>
            <li className={found !== null ? 'done' : undefined}>
              {found !== null ? `${emails(found)} from the last 2 weeks might be ${found === 1 ? 'an opportunity' : 'opportunities'}` : 'Searching your inbox…'}
            </li>
            <li className={result ? 'done' : undefined}>
              {result ? `Saved ${result.added} new ${result.added === 1 ? 'email' : 'emails'}, ${result.total} in your list` : 'Reading and saving them…'}
            </li>
          </ul>
        )}
        {result && <Link className="btn" to="/dashboard">Go to my opportunities</Link>}
        {failed && <Link className="btn ghost" to="/connect">Go back</Link>}
      </div>
    </div>
  )
}
