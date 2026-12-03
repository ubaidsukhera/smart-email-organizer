import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

const MESSAGES = {
  cancelled: 'Google sign-in was cancelled. You can try again when you are ready.',
  failed: 'Google sign-in did not finish. Please try again.',
  server: 'The local server is unavailable. Start it in the server folder, then try again.',
  expired: 'Your Google sign-in has expired. Sign in again to keep reading your mail.',
  gmail: 'Opportune needs permission to read your Gmail. Sign in again and tick the box for reading your email.',
}

export function Connect() {
  const [params] = useSearchParams()
  const error = params.get('error')
  const reconnect = error === 'expired' || error === 'gmail'

  useEffect(() => {
    document.title = 'Connect Gmail · Opportune'
  }, [])

  return (
    <div className="center">
      <div className="box">
        <Link className="wordmark" to="/">opportune</Link>
        <h1 className="connect-title">Before you connect Gmail</h1>
        <p className="muted">This is what Opportune asks Google for and what it does with it.</p>
        {MESSAGES[error] && <p role="status">{MESSAGES[error]}</p>}
        <dl className="access-facts">
          <dt>We read</dt><dd>Emails from the last 2 weeks that look like opportunities.</dd>
          <dt>We keep</dt><dd>Sender, subject, date, a short snippet, and the deadline, organisation and link we find.</dd>
          <dt>We never</dt><dd>Send or delete mail, keep full emails, or show anything to another user.</dd>
        </dl>
        <a className="btn" href={reconnect ? '/auth/google?reconnect=1' : '/auth/google'}>Continue to Google</a>{' '}
        <Link className="btn ghost" to="/">Go back</Link>
        <p className="muted access-note">Google then asks you to allow read-only access.</p>
      </div>
    </div>
  )
}
