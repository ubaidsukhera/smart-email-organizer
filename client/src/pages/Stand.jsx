import { useEffect, useState } from 'react'

import { getStand } from '../api.js'
import { Bars } from '../components/Bars.jsx'
import { Shell } from '../components/Shell.jsx'

const monthName = month => new Date(`${month}-01`).toLocaleDateString('en-GB', { month: 'short' })

export function Stand() {
  const [month, setMonth] = useState('all')
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let stale = false
    getStand(month === 'all' ? undefined : month)
      .then(result => { if (!stale) setData(result) })
      .catch(() => setFailed(true))
    return () => { stale = true }
  }, [month])

  if (failed || !data) {
    return (
      <Shell page="stand">
        <p className="muted">{failed ? 'Could not load this page. Try refreshing.' : 'Loading…'}</p>
      </Shell>
    )
  }

  const onCv = data.skills.filter(s => s.onCv).length

  return (
    <Shell page="stand">
      <div className="head">
        <div>
          <h1>Where you stand</h1>
          <p className="muted">
            From {data.emails} opportunity emails in your inbox
            {month === 'all' ? ' over the last 6 months' : ` in ${monthName(month)}`}.
          </p>
        </div>
      </div>
      <div className="seg">
        {['all', ...data.months].map(m => (
          <button key={m} className={m === month ? 'on' : undefined} onClick={() => setMonth(m)}>
            {m === 'all' ? 'All 6 months' : monthName(m)}
          </button>
        ))}
      </div>
      <p>
        {data.skills.length > 0
          ? <>Your CV covers <b>{onCv} of the {data.skills.length}</b> skills asked for most.</>
          : 'No skills mentioned this month.'}
      </p>
      <div className="split wide">
        <div className="box">
          <h2>Skills asked for most</h2>
          <div>
            <Bars rows={data.skills.map(s => ({ label: s.name, value: s.count, mine: s.onCv }))} />
          </div>
          <p className="legend"><i className="have" />on your CV <i className="miss" />not on your CV yet</p>
        </div>
        <div className="box">
          <h2>Worth working on</h2>
          <ul className="gaps">
            {data.gaps.length > 0 ? data.gaps.map(gap => (
              <li key={gap.name}>
                <b>{gap.name}</b>, asked for in {gap.count} emails<br />
                {gap.resource
                  ? <a href={gap.resource.url} target="_blank" rel="noopener">{gap.resource.name}</a>
                  : <span className="muted">Best learnt through projects and societies.</span>}
              </li>
            )) : <li className="muted">Your CV already has every skill in this list.</li>}
          </ul>
        </div>
      </div>
    </Shell>
  )
}
