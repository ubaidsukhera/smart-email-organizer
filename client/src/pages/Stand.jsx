import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { getStand } from '../api.js'
import { Bars } from '../components/Bars.jsx'
import { Shell } from '../components/Shell.jsx'

const monthName = month => new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })

export function Stand() {
  const [month, setMonth] = useState('all')
  const [result, setResult] = useState(null)

  useEffect(() => {
    let stale = false
    async function load() {
      try {
        const data = await getStand(month === 'all' ? undefined : month)
        if (!stale) setResult({ month, data })
      } catch {
        if (!stale) setResult(previous => ({ month, data: previous?.data, failed: true }))
      }
    }
    load()
    return () => { stale = true }
  }, [month])

  const data = result?.data
  const loading = result?.month !== month
  const ready = !loading && !result.failed
  const hasCoverage = data?.coverage != null

  return (
    <Shell page="stand">
      <div className="head">
        <div>
          <h1>Where you stand</h1>
          {ready && <p className="muted">
            From {data.emails} opportunity {data.emails === 1 ? 'email' : 'emails'} in your inbox
            {month === 'all' ? ' over the last 6 months' : ` in ${monthName(month)}`}.
          </p>}
        </div>
      </div>
      {data && <div className="seg" aria-label="Filter by month" role="group">
        {['all', ...data.months].map(m => (
          <button key={m} className={m === month ? 'on' : undefined} aria-pressed={m === month} onClick={() => setMonth(m)}>
            {m === 'all' ? 'All 6 months' : monthName(m)}
          </button>
        ))}
      </div>}
      {loading && <p className="muted" role="status">Loading…</p>}
      {!loading && result.failed && <p className="muted" role="alert">Could not load this page. Try refreshing.</p>}
      {ready && hasCoverage && <p>
        Your CV covers <b>{data.skills.filter(skill => skill.onCv).length} of the {data.skills.length}</b> skills asked for most.
      </p>}
      {ready && !hasCoverage && data.skills.length > 0 && <p>
        <Link to="/profile">Upload a CV</Link> to compare it with these skills.
      </p>}
      {ready && <div className={hasCoverage ? 'split wide' : undefined}>
        <div className="box">
          <h2>Skills asked for most</h2>
          {data.skills.length ? (
            <Bars rows={data.skills.map(({ name, count, onCv }) => ({
              label: name,
              value: count,
              mine: onCv,
              description: hasCoverage ? `${name}, ${onCv ? 'on your CV' : 'not on your CV yet'}` : undefined,
            }))} />
          ) : <p className="muted">No skills found in this period. Try another month or sync your inbox from the dashboard.</p>}
          {hasCoverage && <p className="legend"><i className="have" />on your CV <i className="miss" />not on your CV yet</p>}
        </div>
        {hasCoverage && <div className="box">
          <h2>Worth working on</h2>
          <ul className="gaps">
            {data.gaps.length > 0 ? data.gaps.map(gap => (
              <li key={gap.name}>
                <b>{gap.name}</b>, asked for in {gap.count} {gap.count === 1 ? 'email' : 'emails'}<br />
                {gap.resource
                  ? <a href={gap.resource.url} target="_blank" rel="noopener noreferrer">{gap.resource.name}</a>
                  : <span className="muted">Best learnt through projects and societies.</span>}
              </li>
            )) : <li className="muted">Your CV already has every skill in this list.</li>}
          </ul>
        </div>}
      </div>}
    </Shell>
  )
}
