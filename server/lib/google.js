import { google } from 'googleapis'

import { MAX_MESSAGES } from './constants.js'

// gmail.readonly is the only Gmail scope; the other three only tell us who signed in
export const GMAIL_READONLY = 'https://www.googleapis.com/auth/gmail.readonly'
const SCOPES = ['openid', 'email', 'profile', GMAIL_READONLY]

const oauthClient = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  )

// offline makes Google return a refresh token; consent forces it to again while developing
export function signInUrl(state, reconnect = false) {
  const options = { access_type: 'offline', scope: SCOPES, state }
  if (reconnect || process.env.NODE_ENV !== 'production') options.prompt = 'consent'
  return oauthClient().generateAuthUrl(options)
}

export async function profileFromCode(code) {
  const client = oauthClient()
  const { tokens } = await client.getToken(code)
  client.setCredentials(tokens)
  const { data } = await google.oauth2({ version: 'v2', auth: client }).userinfo.get()
  return { refreshToken: tokens.refresh_token, scope: tokens.scope || '', profile: data }
}

export function gmailFor(refreshToken) {
  const client = oauthClient()
  client.setCredentials({ refresh_token: refreshToken })
  return google.gmail({ version: 'v1', auth: client })
}

export function isTokenExpired(err) {
  const error = err?.response?.data?.error
  const status = Number(err?.response?.status ?? err?.code)
  return status === 401 || error === 'invalid_grant' || err?.message?.includes('invalid_grant') || (
    status === 403 && (error?.errors?.some(({ reason }) => reason === 'insufficientPermissions') ||
      error?.details?.some(({ reason }) => reason === 'ACCESS_TOKEN_SCOPE_INSUFFICIENT'))
  )
}

export async function listMessageIds(gmail, query, max = MAX_MESSAGES) {
  const ids = []
  let pageToken
  do {
    const { data } = await gmail.users.messages.list({ userId: 'me', q: query, maxResults: 100, pageToken })
    ids.push(...(data.messages || []).map(message => message.id))
    pageToken = data.nextPageToken
  } while (pageToken && ids.length < max)
  return ids.slice(0, max)
}

const decode = data => Buffer.from(data, 'base64url').toString('utf8')

// the text of every part of one type
const partsOf = (part, type) =>
  [...(part.mimeType === type && part.body?.data ? [decode(part.body.data)] : []), ...(part.parts || []).flatMap(p => partsOf(p, type))]

// block tags become blank lines, so each paragraph or list item stays separate ("How to apply: ...")
// html entities (including the invisible ones newsletters pad with) become real characters
const NAMED = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", shy: '', zwnj: '', zwj: '', ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', bull: '•', middot: '·', copy: '©' }
const fromCode = (code, original) => (code > 0 && code < 0x110000 ? String.fromCodePoint(code) : original)
const decoded = text => text
  .replace(/&#x([0-9a-f]+);/gi, (all, hex) => fromCode(parseInt(hex, 16), all))
  .replace(/&#(\d+);/g, (all, number) => fromCode(Number(number), all))
  .replace(/&([a-z]+);/gi, (all, name) => NAMED[name.toLowerCase()] ?? all)
  .replace(/[\u00ad\u034f\u180e\u200b-\u200f\u2060-\u2064\ufeff]/g, '') // invisible padding
  .replace(/[\u00a0\u2000-\u200a\u202f\u205f\u3000]/g, ' ') // odd spaces

export const withoutTags = html => decoded(
  html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(head|style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<\/(p|div|li|tr|h\d)>/gi, '\n\n')
    .replace(/<\/t[dh]>/gi, ' ')
    .replace(/<[^>]+>/g, ' '),
).replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n')

// for reading: a link becomes "its words (its address)", so it is not lost when the tags go
const showLinks = html =>
  html.replace(/<a\b[^>]*?href=["'](https?:[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (all, url, label) => {
    const words = withoutTags(label).trim()
    const address = decoded(url)
    return !words || words === address ? ` ${address} ` : `${words} (${address})`
  })

// plain text is used, unless it is a stub and the html part holds much more
function bodyText(payload, prepare = html => html) {
  const plain = partsOf(payload, 'text/plain').join('\n')
  const html = withoutTags(prepare(partsOf(payload, 'text/html').join('\n')))
  const size = text => text.replace(/\s+/g, ' ').trim().length
  return size(html) > 2 * size(plain) ? html : plain
}

// every link with the words around it: an anchor's own text plus the text just before it, or for plain text the words before
function linksOf(payload) {
  const links = []
  for (const html of partsOf(payload, 'text/html')) {
    for (const found of html.matchAll(/<a\b[^>]*?href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const before = withoutTags(html.slice(Math.max(0, found.index - 600), found.index)).replace(/\s+/g, ' ').slice(-80)
      links.push({ url: found[1].replace(/&amp;/g, '&'), label: `${before} ${withoutTags(found[2])}` })
    }
  }
  for (const text of partsOf(payload, 'text/plain')) {
    for (const found of text.matchAll(/https?:\/\/[^\s<>"')\]]+/g)) {
      links.push({ url: found[0], label: text.slice(Math.max(0, found.index - 80), found.index) })
    }
  }
  return links.filter(link => /^https?:\/\//i.test(link.url))
}

// the whole email for reading on the detail page: fetched when it is opened, never stored
export async function readEmail(gmail, id) {
  const { data } = await gmail.users.messages.get({ userId: 'me', id, format: 'full' })
  return bodyText(data.payload, showLinks)
}

export async function fetchMessage(gmail, id) {
  const { data } = await gmail.users.messages.get({ userId: 'me', id, format: 'full' })
  const header = name => data.payload.headers.find(h => h.name.toLowerCase() === name)?.value || ''
  return {
    id,
    from: header('from'),
    subject: header('subject'),
    receivedAt: new Date(Number(data.internalDate)),
    text: bodyText(data.payload),
    links: linksOf(data.payload),
    labels: data.labelIds || [],
  }
}
