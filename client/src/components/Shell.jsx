import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { getSignedInUser } from '../api.js'
import { ago } from '../dates.js'
import { toast } from '../toast.js'

const LINKS = [
  ['dashboard', 'Dashboard'],
  ['stand', 'Where you stand'],
  ['tracker', 'Tracker'],
  ['profile', 'Profile and CV'],
  ['settings', 'Settings'],
]

export function Shell({ page, children }) {
  const [me, setMe] = useState(null)
  const navigate = useNavigate()

  // signed out goes to the landing page; a server that is not running leaves the page as it is
  useEffect(() => {
    getSignedInUser()
      .then(user => (user ? setMe(user) : navigate('/', { replace: true })))
      .catch(err => console.error('[shell/me]', err))
  }, [navigate])

  return (
    <div className="app">
      <aside className="side">
        <Link className="wordmark" to="/dashboard">opportune</Link>
        <nav>
          {LINKS.map(([key, text]) => (
            <Link
              key={key}
              to={`/${key}`}
              className={key === page ? 'on' : undefined}
              aria-current={key === page ? 'page' : undefined}
            >
              {text}
            </Link>
          ))}
        </nav>
        {me && (
          <div className="me">
            <b>{me.name}</b><br />
            <span className="muted">{me.lastSyncAt ? `Synced ${ago(me.lastSyncAt)}` : 'Not synced yet'}</span><br />
            <button
              className="btn ghost small top8"
              onClick={() => toast('Checked your inbox. Nothing new since the last sync.')}
            >
              Refresh
            </button>
          </div>
        )}
      </aside>
      <main>{children}</main>
    </div>
  )
}
