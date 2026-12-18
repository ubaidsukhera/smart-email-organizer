import { Fragment } from 'react'

// pieces of an email, found with one capture group each so split() puts the match at the odd places
const WEB = /(https?:\/\/[^\s<>"')\]]+)/
const MAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/
const CUE = /((?:deadline|apply (?:by|before)|last date(?: to apply)?|closing date|closes? on|due (?:by|on))[^.\n]{0,50})/i
const BULLET = /^\s*(?:[-*•–]|\d+[.)])\s+/

// long web addresses are shortened on screen; the link still goes to the full one
function UrlLink({ url }) {
  const href = url.replace(/[.,;:!?]+$/, '')
  const shown = href.replace(/^https?:\/\/(www\.)?/, '')
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {shown.length > 48 ? `${shown.slice(0, 45)}…` : shown}
    </a>
  )
}

// one line of text: links first, then email addresses, then deadline wording marked
function Inline({ text }) {
  return text.split(WEB).map((part, i) => {
    if (i % 2) return <UrlLink key={i} url={part} />
    return part.split(MAIL).map((piece, j) => {
      if (j % 2) return <a key={j} href={`mailto:${piece}`}>{piece}</a>
      return piece.split(CUE).map((bit, k) => (k % 2 ? <mark key={k}>{bit}</mark> : bit))
    })
  })
}

// cuts the text into runs of list lines and runs of ordinary lines; a blank line always starts a new run
function runsOf(text) {
  const runs = []
  text.split(/\n\s*\n/).forEach(block => {
    let last = null
    block.split('\n').forEach(line => {
      if (!line.trim()) return
      const type = BULLET.test(line) ? 'list' : 'text'
      if (last && last.type === type) {
        last.lines.push(line.replace(BULLET, '').trim())
      } else {
        last = { type, lines: [line.replace(BULLET, '').trim()] }
        runs.push(last)
      }
    })
  })
  return runs
}

export function EmailBody({ text }) {
  return (
    <div className="mail">
      {runsOf(text).map((run, i) => {
        if (run.type === 'list') {
          return <ul key={i}>{run.lines.map((line, j) => <li key={j}><Inline text={line} /></li>)}</ul>
        }
        const [first] = run.lines
        if (run.lines.length === 1 && first.endsWith(':') && first.length < 70) {
          return <h3 key={i}>{first}</h3>
        }
        // lines cut short by the sender at about 70 characters belong to one paragraph; short lines are kept as lines
        const wrapped = run.lines.join(' ').length / run.lines.length > 45
        return (
          <p key={i}>
            {wrapped
              ? <Inline text={run.lines.join(' ')} />
              : run.lines.map((line, j) => <Fragment key={j}>{j > 0 && <br />}<Inline text={line} /></Fragment>)}
          </p>
        )
      })}
    </div>
  )
}
