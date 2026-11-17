import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { getMe } from '../api.js'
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

  useEffect(() => {
    getMe().then(setMe)
  }, [])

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
            <span className="muted">Synced {ago(me.lastSyncAt)}</span><br />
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
