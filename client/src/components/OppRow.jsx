import { Fragment } from 'react'
import { Link } from 'react-router-dom'

import { CATEGORY_LABELS } from '../constants.js'
import { Due } from './Due.jsx'
import { cleanTitle } from '../text.js'

// mySkills are the CV skills; the ones an opportunity asks for that you have are set in darker text
export function OppRow({ opp, mySkills }) {
  return (
    <Link className="opp" to={`/opportunity/${opp.id}`}>
      <span>
        <b>{cleanTitle(opp.subject)}</b><br />
        <span className="muted">{opp.organisation}</span>
      </span>
      <span className="right">
        <span className={`tag ${opp.category}`}>{CATEGORY_LABELS[opp.category]}{opp.needsReview && '?'}</span><br />
        <Due deadline={opp.deadline} />
      </span>
      {opp.skills.length > 0 && (
        <span className="sk">
          {opp.skills.map((skill, i) => (
            <Fragment key={skill}>
              {i > 0 && ' · '}
              {mySkills.includes(skill) ? <em>{skill}</em> : skill}
            </Fragment>
          ))}
        </span>
      )}
    </Link>
  )
}
