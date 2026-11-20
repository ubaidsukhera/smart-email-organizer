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

  useEffect(() => {
    getMe().then(setMe)
  }, [])

  async function signOut() {
    try {
      await logout()
      navigate('/')
    } catch (err) {
      console.error('[settings/logout]', err)
      toast('Could not sign out. Try again.')
    }
  }

  function cancel() {
    setAsking(false)
    toast('Nothing was deleted')
  }

  async function confirm() {
    try {
      await deleteAccount()
      navigate('/?deleted=1')
    } catch (err) {
      console.error('[settings/delete]', err)
      setAsking(false)
      toast('Could not delete everything. Try again.')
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
      <div className={`modal${asking ? ' open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="mt">
        <div className="box">
          <h2 id="mt">Delete everything?</h2>
          <p>Your Google connection, opportunities, tracker and CV will be removed for good.</p>
          <div className="actions">
            <button className="btn ghost" onClick={cancel}>Cancel</button>
            <button className="btn danger" onClick={confirm}>Delete</button>
          </div>
        </div>
      </div>
    </Shell>
  )
}
