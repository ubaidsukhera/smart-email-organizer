import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

export function Connect() {
  const [params] = useSearchParams()

  useEffect(() => {
    document.title = 'Connect Gmail · Opportune'
  }, [])

  return (
    <div className="center">
      <div className="box">
        <Link className="wordmark" to="/">opportune</Link>
        <h1 className="connect-title">Before you connect Gmail</h1>
        <p className="muted">This is what Opportune asks Google for and what it does with it.</p>
        {params.get('error') === 'cancelled' && <p role="status">Google sign-in was cancelled. You can try again when you are ready.</p>}
        <dl className="access-facts">
          <dt>We read</dt><dd>Emails from the last 6 months that look like opportunities.</dd>
          <dt>We keep</dt><dd>Sender, subject, date, a short snippet, and the deadline, organisation and link we find.</dd>
          <dt>We never</dt><dd>Send or delete mail, keep full emails, or show anything to another user.</dd>
        </dl>
        <Link className="btn" to="/sync">Continue to Google</Link>{' '}
        <Link className="btn ghost" to="/">Go back</Link>
        <p className="muted access-note">Google then asks you to allow read-only access. This prototype skips that step.</p>
      </div>
    </div>
  )
}
