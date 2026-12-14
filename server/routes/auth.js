import { randomBytes } from 'node:crypto'

import { Router } from 'express'

import { beginAccountWrite } from '../lib/accountactivity.js'
import { encrypt } from '../lib/crypto.js'
import { GMAIL_READONLY, profileFromCode, signInUrl } from '../lib/google.js'
import { User } from '../models/User.js'

export const authRoutes = Router()

authRoutes.get('/google', (req, res) => {
  req.session.oauthState = randomBytes(16).toString('hex')
  res.redirect(signInUrl(req.session.oauthState, req.query.reconnect === '1'))
})

authRoutes.get('/google/callback', async (req, res) => {
  const { code, state, error } = req.query
  const expected = req.session.oauthState
  delete req.session.oauthState
  if (error === 'access_denied') return res.redirect('/connect?error=cancelled')
  // a callback we did not start (wrong or missing state) is refused
  if (error || !code || !state || state !== expected) return res.redirect('/connect?error=failed')

  let finish
  try {
    const { refreshToken, scope, profile } = await profileFromCode(code)
    // Google lets the user untick the Gmail box; without it every read fails with 403
    if (!scope.split(/\s+/).includes(GMAIL_READONLY)) return res.redirect('/connect?error=gmail')
    const user = (await User.findOne({ googleId: profile.id })) || new User({ googleId: profile.id })
    finish = beginAccountWrite(user._id)
    if (!finish) return res.redirect('/connect?error=failed')
    user.email = profile.email
    user.name = profile.name
    // Google only sends a refresh token on consent; a returning user keeps the one already saved
    if (refreshToken) user.encryptedRefreshToken = encrypt(refreshToken)
    if (!user.encryptedRefreshToken) return res.redirect('/connect?error=failed')
    await user.save()

    // a new session id at sign-in, so an id set before sign-in is useless
    await new Promise((resolve, reject) => req.session.regenerate(err => (err ? reject(err) : resolve())))
    req.session.userId = user._id
    await new Promise((resolve, reject) => req.session.save(err => err ? reject(err) : resolve()))
    res.redirect('/sync')
  } catch (err) {
    console.error('[auth/callback]', err.name, err.code)
    res.redirect('/connect?error=failed')
  } finally {
    finish?.()
  }
})

authRoutes.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('[auth/logout]', err.name, err.code)
      return res.status(500).json({ error: 'Something went wrong' })
    }
    res.clearCookie('connect.sid')
    res.json({ ok: true })
  })
})
