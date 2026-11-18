import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { getOpportunities, updateOpportunity } from '../api.js'
import { Shell } from '../components/Shell.jsx'
import { STATUSES, STATUS_LABELS } from '../constants.js'
import { toast } from '../toast.js'

export function Tracker() {
  const [items, setItems] = useState(null)
  const [failed, setFailed] = useState(false)

  const load = () => getOpportunities().then(data => setItems(data.items)).catch(() => setFailed(true))
  useEffect(() => {
    load()
  }, [])

  async function move(id, status) {
    try {
      await updateOpportunity(id, { status })
      await load()
      toast(status === 'none' ? 'Removed from your tracker' : `Moved to ${status}`)
    } catch (err) {
      console.error('[tracker/move]', err)
      toast('Could not save that change. Try again.')
    }
  }

  return (
    <Shell page="tracker">
      <div className="head">
        <div>
          <h1>Tracker</h1>
          <p className="muted">Change a status to move an application to another column.</p>
        </div>
      </div>
      {failed || !items ? (
        <p className="muted">{failed ? 'Could not load your tracker. Try refreshing the page.' : 'Loading…'}</p>
      ) : (
        <div className="board">
          {STATUSES.map(column => {
            const inColumn = items.filter(o => o.status === column)
            return (
              <section key={column}>
                <h2>{STATUS_LABELS[column]} <span className="muted">{inColumn.length}</span></h2>
                <div className="rows">
                  {inColumn.length > 0 ? inColumn.map(opp => (
                    <div className="item" key={opp.id}>
                      <Link to={`/opportunity/${opp.id}`}>{opp.subject}</Link>
                      <p className="muted">{opp.organisation}</p>
                      <select
                        value={column}
                        aria-label={`Status of ${opp.subject}`}
                        onChange={e => move(opp.id, e.target.value)}
                      >
                        {STATUSES.map(s => <option key={s}>{s}</option>)}
                        <option value="none">remove</option>
                      </select>
                    </div>
                  )) : <p className="muted item flush">Nothing here yet.</p>}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </Shell>
  )
}
