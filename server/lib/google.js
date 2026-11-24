import { google } from 'googleapis'

import { MAX_MESSAGES } from './constants.js'

// gmail.readonly is the only Gmail scope; the other three only tell us who signed in
const SCOPES = ['openid', 'email', 'profile', 'https://www.googleapis.com/auth/gmail.readonly']

const oauthClient = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  )

// offline makes Google return a refresh token; consent forces it to again while developing
export function signInUrl(state) {
  const options = { access_type: 'offline', scope: SCOPES, state }
  if (process.env.NODE_ENV !== 'production') options.prompt = 'consent'
  return oauthClient().generateAuthUrl(options)
}

export async function profileFromCode(code) {
  const client = oauthClient()
  const { tokens } = await client.getToken(code)
  client.setCredentials(tokens)
  const { data } = await google.oauth2({ version: 'v2', auth: client }).userinfo.get()
  return { refreshToken: tokens.refresh_token, profile: data }
}

export function gmailFor(refreshToken) {
  const client = oauthClient()
  client.setCredentials({ refresh_token: refreshToken })
  return google.gmail({ version: 'v1', auth: client })
}

// the error object can carry a token, so callers log only its code and message
export const isTokenExpired = err =>
  err?.response?.data?.error === 'invalid_grant' || err?.message?.includes('invalid_grant') || err?.code === 401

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

// first plain-text part wins; an html-only email falls back to its text without tags
function bodyText(part) {
  if (part.mimeType === 'text/plain' && part.body?.data) return decode(part.body.data)
  for (const child of part.parts || []) {
    const text = bodyText(child)
    if (text) return text
  }
  if (part.mimeType === 'text/html' && part.body?.data) {
    return decode(part.body.data).replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  }
  return ''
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
    labels: data.labelIds || [],
  }
}
