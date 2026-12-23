import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { one, query } from './db.js'

const scryptAsync = promisify(scrypt)
const SESSION_DAYS = 30
const COOKIE = 'ee_session'

export const hashPassword = async (password) => {
  const salt = randomBytes(16)
  const key = await scryptAsync(password, salt, 64)
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`
}

export const checkPassword = async (password, stored) => {
  const [, salt, key] = stored.split('$')
  const expected = Buffer.from(key, 'base64')
  const actual = await scryptAsync(password, Buffer.from(salt, 'base64'), expected.length)
  return timingSafeEqual(expected, actual)
}

// The browser keeps a random token; the database keeps only its hash.
const hashToken = (token) => createHash('sha256').update(token).digest('hex')
const secure = () => Boolean(process.env.VERCEL) || process.env.EE_SECURE === '1'

const readCookie = (req) => {
  const raw = req.headers.cookie || ''
  const pair = raw.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))
  return pair ? decodeURIComponent(pair.slice(COOKIE.length + 1)) : null
}

export const startSession = async (res, userId) => {
  const token = randomBytes(32).toString('base64url')
  const expires = Date.now() + SESSION_DAYS * 86400000
  await query('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [hashToken(token), userId, expires])
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: secure(), maxAge: SESSION_DAYS * 86400000, path: '/' })
}

export const endSession = async (req, res) => {
  const token = readCookie(req)
  if (token) await query('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)])
  res.clearCookie(COOKIE, { path: '/' })
}

export const currentUser = async (req) => {
  const token = readCookie(req)
  if (!token) return null
  const row = await one(`
    SELECT u.id, u.email, u.name, u.role, u.affiliation, s.expires_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?`, [hashToken(token)])
  if (!row || Number(row.expires_at) < Date.now()) return null
  return { id: Number(row.id), email: row.email, name: row.name, role: row.role, affiliation: row.affiliation }
}

export const requireUser = async (req, res, next) => {
  const user = await currentUser(req)
  if (!user) return res.status(401).json({ error: 'Log in to save your progress.' })
  req.user = user
  next()
}

export const pruneSessions = () => query('DELETE FROM sessions WHERE expires_at < ?', [Date.now()])
