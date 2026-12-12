import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { deleteAccount, getMe, logout } from '../api.js'
import { Shell } from '../components/Shell.jsx'
import { ago } from '../dates.js'
import { toast } from '../toast.js'

export function Settings() {
  const navigate = useNavigate()
  const [me, setMe] = useState(null)
  const [asking, setAsking] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    getMe().then(setMe).catch(() => setMe(null))
  }, [])

  async function signOut() {
    try {
      await logout()
      navigate('/')
    } catch {
      toast('Could not sign out. Try again.')
    }
  }

  function cancel() {
    if (deleting) return
    setAsking(false)
    toast('Nothing was deleted')
  }

  async function confirm() {
    if (deleting) return
    setDeleting(true)
    try {
      await deleteAccount()
      navigate('/?deleted=1', { replace: true })
    } catch (err) {
      if (err.status === 502 && err.message === 'Your Opportune data was deleted, but Google access could not be revoked.') {
        navigate('/?deleted=google', { replace: true })
        return
      }
      setAsking(false)
      toast(err.status === 409 ? 'An account update is in progress. Try again in a moment.' : 'Could not delete everything. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Shell page="settings">
      <div className="head"><div><h1>Settings</h1></div></div>
      <div className="stack narrow">
        <div className="box">
          <h2>Connected account</h2>
          {me && (
            <p className="flush">
              {me.email}<br />
              <span className="muted">
                Read-only Gmail access. {me.lastSyncAt ? `Last synced ${ago(me.lastSyncAt)}.` : 'Not synced yet.'} Reads mail from the last 2 weeks.
              </span>
            </p>
          )}
          <button className="btn ghost small top8" onClick={signOut}>Sign out</button>
        </div>
        <div className="box">
          <h2>What we keep</h2>
          <dl>
            <dt>We keep</dt>
            <dd>Sender, subject, date and a short snippet of each opportunity email, the deadline, organisation and link we find, and your CV.</dd>
            <dt>We never</dt>
            <dd>Keep full emails, send mail, show your data to anyone else, or pass your mail to outside AI services.</dd>
          </dl>
        </div>
        <div className="box">
          <h2>Delete everything</h2>
          <p className="muted">Disconnects Google and removes your opportunities, tracker and CV. This cannot be undone.</p>
          <button className="btn danger" onClick={() => setAsking(true)}>Delete everything</button>
        </div>
      </div>
      {asking && <div className="modal open" role="dialog" aria-modal="true" aria-labelledby="mt" onKeyDown={event => {
        if (event.key === 'Escape') cancel()
      }}>
        <div className="box">
          <h2 id="mt">Delete everything?</h2>
          <p>Your Google connection, opportunities, tracker and CV will be removed for good.</p>
          <div className="actions">
            <button className="btn ghost" autoFocus disabled={deleting} onClick={cancel}>Cancel</button>
            <button className="btn danger" disabled={deleting} onClick={confirm}>{deleting ? 'Deleting…' : 'Delete'}</button>
          </div>
        </div>
      </div>}
    </Shell>
  )
}
