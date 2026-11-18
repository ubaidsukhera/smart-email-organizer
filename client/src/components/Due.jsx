import { CLOSING_SOON_DAYS } from '../constants.js'
import { daysLeft } from '../dates.js'

export function Due({ deadline }) {
  const days = daysLeft(deadline)
  if (days === null) return <span className="muted">No deadline</span>
  const text = days === 0 ? 'today' : days === 1 ? '1 day left' : `${days} days left`
  return <span className={`mono ${days <= CLOSING_SOON_DAYS ? 'soon' : 'muted'}`}>{text}</span>
}
