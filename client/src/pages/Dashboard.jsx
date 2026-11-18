import { useEffect, useState } from 'react'

import { getCv, getOpportunities } from '../api.js'
import { Bars } from '../components/Bars.jsx'
import { OppRow } from '../components/OppRow.jsx'
import { Shell } from '../components/Shell.jsx'

export function Dashboard() {
  const [items, setItems] = useState([])
  const [mySkills, setMySkills] = useState([])

  useEffect(() => {
    getOpportunities().then(data => setItems(data.items))
    getCv().then(cv => setMySkills(cv.skills))
  }, [])

  return (
    <Shell page="dashboard">
      <h1>Opportunities</h1>
      <div className="rows">
        {items.slice(0, 5).map(opp => <OppRow key={opp.id} opp={opp} mySkills={mySkills} />)}
      </div>
      <div className="box">
        <Bars rows={[{ label: 'Python', value: 11, mine: true }, { label: 'Power BI', value: 5 }]} />
      </div>
    </Shell>
  )
}
