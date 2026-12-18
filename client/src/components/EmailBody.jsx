import { Fragment } from 'react'

// pieces of an email, found with one capture group each so split() puts the match at the odd places
const WEB = /(https?:\/\/[^\s<>"')\]]+)/
const MAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/
const CUE = /((?:deadline|(?:apply|submit(?:ted)?|register) (?:by|before)|last date(?: to apply)?|closing date|closes? on|due (?:by|on))[^.\n]{0,50})/i
const BULLET = /^\s*(?:[-*•–]|\d+[.)]|[a-z][.)])\s+/
const QUOTED = /^\s*>/
const ATTRIBUTION = /^on .{5,90} wrote:$/i

// short addresses are shown as they are; long tracking links, which say nothing, show only the site
function UrlLink({ url }) {
  const href = url.replace(/[.,;:!?]+$/, '')
  const shown = href.replace(/^https?:\/\/(www\.)?/, '')
  const host = shown.split('/')[0]
  return <a href={href} target="_blank" rel="noreferrer">{shown.length > 40 ? `link on ${host}` : shown}</a>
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
      if (!/[\p{L}\p{N}]/u.test(line)) return // a line of only symbols is layout, not text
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

// lines starting with > are an earlier message; they are grouped and shown as a quote, one level at a time
function partsOf(text) {
  const parts = []
  text.replace(/[\u00a0\u200b]/g, ' ').split('\n').forEach(line => {
    const quoted = QUOTED.test(line)
    const last = parts[parts.length - 1]
    const clean = quoted ? line.replace(/^\s*> ?/, '') : line
    if (last && last.quoted === quoted) last.lines.push(clean)
    else parts.push({ quoted, lines: [clean] })
  })
  return parts
}

export function EmailBody({ text }) {
  return (
    <div className="mail">
      {partsOf(text).map((part, n) => part.quoted
        ? <blockquote key={n}><EmailBody text={part.lines.join('\n')} /></blockquote>
        : <Runs key={n} text={part.lines.join('\n')} />)}
    </div>
  )
}

function Runs({ text }) {
  return (
    <>
      {runsOf(text).map((run, i) => {
        if (run.type === 'list') {
          return <ul key={i}>{run.lines.map((line, j) => <li key={j}><Inline text={line} /></li>)}</ul>
        }
        const [first] = run.lines
        if (run.lines.length === 1 && ATTRIBUTION.test(first)) return <p key={i} className="muted attrib">{first}</p>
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
    </>
  )
}
