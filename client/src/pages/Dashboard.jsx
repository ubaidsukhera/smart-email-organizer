import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { getCv, getOpportunities } from '../api.js'
import { Bars } from '../components/Bars.jsx'
import { OppRow } from '../components/OppRow.jsx'
import { Shell } from '../components/Shell.jsx'
import { CLOSING_SOON_DAYS } from '../constants.js'
import { daysLeft, fmt, today } from '../dates.js'
import { cleanTitle } from '../text.js'

const TABS = [
  ['all', 'All'],
  ['internship', 'Internships'],
  ['job', 'Jobs'],
  ['scholarship', 'Scholarships'],
  ['event', 'Events'],
  ['other', 'Other'],
  ['maybe', 'Maybe'],
  ['foryou', 'For you'],
]

const byReceived = (a, b) => (b.receivedAt || '').localeCompare(a.receivedAt || '')
const byDeadline = (a, b) => (a.deadline || '9').localeCompare(b.deadline || '9') || byReceived(a, b)

export function Dashboard() {
  const [items, setItems] = useState(null)
  const [mySkills, setMySkills] = useState([])
  const [cvFailed, setCvFailed] = useState(false)
  const [failed, setFailed] = useState(false)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('deadline')

  useEffect(() => {
    Promise.all([getOpportunities(), getCv().catch(err => {
      if (err.status !== 404) setCvFailed(true)
      return { skills: [] }
    })])
      .then(([data, cv]) => {
        setItems(data.items)
        setMySkills(cv.skills)
      })
      .catch(() => setFailed(true))
  }, [])

  if (failed || !items) {
    return (
      <Shell page="dashboard">
        <p className="muted" role={failed ? 'alert' : 'status'}>{failed ? 'Could not load your opportunities. Try refreshing the page.' : 'Loading…'}</p>
      </Shell>
    )
  }

  const open = items.filter(o => !o.deadline || daysLeft(o.deadline) >= 0)
  const fit = o => o.skills.filter(s => mySkills.includes(s)).length
  // Maybe: the model was not sure of the type; opening one lets you confirm or change it
  const inTab = (o, t) => t === 'all' || (t === 'foryou' ? fit(o) > 0 : t === 'maybe' ? o.needsReview : o.category === t)

  const q = query.trim().toLowerCase()
  const list = open.filter(o => inTab(o, tab) && [o.subject, o.organisation, ...o.skills].join(' ').toLowerCase().includes(q))
  if (tab === 'foryou') list.sort((a, b) => fit(b) - fit(a))
  else if (sort === 'deadline') list.sort(byDeadline)
  else list.sort(byReceived)

  const soon = open.filter(o => o.deadline && daysLeft(o.deadline) <= CLOSING_SOON_DAYS).sort(byDeadline)
  const week = o => Math.max(1, Math.ceil(daysLeft(o.deadline) / 7))
  const weeks = [1, 2, 3, 4].map(w => ({
    label: w === 1 ? 'This week' : `In ${w} weeks`,
    value: open.filter(o => o.deadline && week(o) === w).length,
  }))

  const count = list.length === open.length ? `${open.length} open` : `${list.length} of ${open.length} open`

  return (
    <Shell page="dashboard">
      <div className="head">
        <div>
          <h1>Opportunities</h1>
          <p className="muted">{count} on {fmt(today())}</p>
        </div>
        <div id="tools">
          <input
            type="search"
            id="q"
            placeholder="Search title, organisation or skill"
            aria-label="Search"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <select id="sort" aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="deadline">Deadline first</option>
            <option value="new">Newest first</option>
          </select>
        </div>
      </div>
      <div className="closing">
        <h2>Closing this week</h2>
        {soon.length > 0 ? (
          <ul>
            {soon.slice(0, 3).map(o => (
              <li key={o.id}>
                <Link to={`/opportunity/${o.id}`}>{cleanTitle(o.subject)}</Link>
                <span className="mono soon">{fmt(o.deadline)}</span>
              </li>
            ))}
          </ul>
        ) : <p className="muted flush">No deadlines this week.</p>}
        {soon.length > 3 && <p className="muted flush">and {soon.length - 3} more</p>}
      </div>
      <div className="tabs">
        {TABS.map(([key, label]) => (
          <button key={key} className={key === tab ? 'on' : undefined} aria-pressed={key === tab} onClick={() => setTab(key)}>
            {label} <span className="muted">{open.filter(o => inTab(o, key)).length}</span>
          </button>
        ))}
      </div>
      <div className="split">
        <div className="rows">
          {list.length > 0
            ? list.map(opp => <OppRow key={opp.id} opp={opp} mySkills={mySkills} />)
            : <p className="muted empty">
              {tab === 'foryou' && cvFailed ? 'Could not load your CV skills. Try refreshing the page.'
                : tab === 'foryou' && !mySkills.length ? <>Add skills to your <Link to="/profile">CV profile</Link> to find matches.</>
                : <>Nothing {q ? `matches "${query.trim()}"` : 'here yet'}.</>}
            </p>}
        </div>
        <div className="box">
          <h3>Deadlines ahead</h3>
          <div><Bars rows={weeks} /></div>
        </div>
      </div>
    </Shell>
  )
}
