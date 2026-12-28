import { createHash } from 'node:crypto'
import express from 'express'
import { DB_LOCATION, NoDatabaseError, one, query, queryAll } from './db.js'
import { checkPassword, currentUser, endSession, hashPassword, requireUser, startSession } from './auth.js'
import { aiConfigured, countWords, MIN_WORDS, publicTest, scorePlacement } from './placement.js'

export const api = express.Router()
api.use(express.json({ limit: '1mb' }))

const ROLES = ['student', 'engineer']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_DATA = 500_000
const MAX_PICTURE = 150_000

// The site always sends a small JPEG (src/lib/picture.js). Anything else, such
// as an SVG with a script in it, is refused. "/9j/" is how a JPEG starts in base64.
const isPicture = (v) => typeof v === 'string' && v.length <= MAX_PICTURE && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(v)

const loadProgress = async (userId) => {
  const row = await one('SELECT data FROM progress WHERE user_id = ?', [userId])
  return row ? JSON.parse(row.data) : {}
}

const saveProgress = (userId, data) => query(`
  INSERT INTO progress (user_id, data, updated_at) VALUES (?, ?, datetime('now'))
  ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`, [userId, JSON.stringify(data)])

const userById = async (id) => {
  const u = await one(`
    SELECT u.id, u.email, u.name, u.role, u.affiliation, p.image
    FROM users u LEFT JOIN pictures p ON p.user_id = u.id
    WHERE u.id = ?`, [id])
  return u && { id: Number(u.id), email: u.email, name: u.name, role: u.role, affiliation: u.affiliation, picture: u.image }
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// A small brake on password guessing: 10 failed logins per email per 15 minutes.
const failures = new Map()
const tooManyFailures = (email) => {
  const f = failures.get(email)
  if (!f || f.until < Date.now()) return false
  return f.count >= 10
}
const noteFailure = (email) => {
  const f = failures.get(email)
  if (!f || f.until < Date.now()) failures.set(email, { count: 1, until: Date.now() + 15 * 60000 })
  else f.count += 1
}

api.post('/register', async (req, res) => {
  const { name = '', email = '', password = '', role = 'student', affiliation = '', data } = req.body || {}
  const cleanEmail = String(email).trim().toLowerCase()
  if (!String(name).trim()) return res.status(400).json({ error: 'Write your name.' })
  if (!EMAIL.test(cleanEmail)) return res.status(400).json({ error: 'Write a full email address, for example aigerim@mail.kz.' })
  if (String(password).length < 8) return res.status(400).json({ error: 'The password needs at least 8 characters.' })
  if (!ROLES.includes(role)) return res.status(400).json({ error: 'Choose student or practising engineer.' })
  if (await one('SELECT 1 FROM users WHERE email = ?', [cleanEmail])) {
    return res.status(409).json({ error: 'An account with this email already exists. Log in instead.' })
  }
  const result = await query('INSERT INTO users (email, name, role, affiliation, password_hash) VALUES (?, ?, ?, ?, ?)',
    [cleanEmail, String(name).trim().slice(0, 120), role, String(affiliation).trim().slice(0, 160), await hashPassword(String(password))])
  const userId = Number(result.lastInsertRowid)
  // Work done before signing up comes along into the new account.
  const start = isPlainObject(data) && JSON.stringify(data).length < MAX_DATA ? data : {}
  await saveProgress(userId, start)
  await startSession(res, userId)
  res.status(201).json({ user: await userById(userId), data: start })
})

api.post('/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')
  if (tooManyFailures(email)) return res.status(429).json({ error: 'Too many wrong attempts. Wait 15 minutes and try again.' })
  const row = await one('SELECT id, password_hash FROM users WHERE email = ?', [email])
  if (!row || !(await checkPassword(password, row.password_hash))) {
    noteFailure(email)
    return res.status(401).json({ error: 'The email or password is wrong. Check both and try again.' })
  }
  failures.delete(email)
  const id = Number(row.id)
  await startSession(res, id)
  res.json({ user: await userById(id), data: await loadProgress(id) })
})

api.post('/logout', async (req, res) => {
  await endSession(req, res)
  res.status(204).end()
})

// For checking that every deployment uses the same database: a short
// fingerprint of the database address (not the address itself) and how many
// accounts it holds. No account details.
api.get('/health', async (req, res) => {
  const url = process.env.TURSO_DATABASE_URL || ''
  const row = await one('SELECT COUNT(*) AS n, MIN(created_at) AS first FROM users')
  res.json({
    database: DB_LOCATION === 'Turso' ? 'Turso' : DB_LOCATION === 'none' ? 'none' : 'local file',
    fingerprint: url ? createHash('sha256').update(url).digest('hex').slice(0, 10) : null,
    accounts: Number(row.n),
    oldestAccount: row.first,
    deployment: process.env.VERCEL_DEPLOYMENT_ID || null,
    env: process.env.VERCEL_ENV || null,
  })
})

api.get('/me', async (req, res) => {
  const user = await currentUser(req)
  if (!user) return res.json({ user: null })
  res.json({ user: await userById(user.id), data: await loadProgress(user.id) })
})

api.put('/progress', requireUser, async (req, res) => {
  const data = req.body?.data
  if (!isPlainObject(data)) return res.status(400).json({ error: 'Progress must be an object.' })
  if (JSON.stringify(data).length > MAX_DATA) return res.status(413).json({ error: 'Progress is too large to save.' })
  await saveProgress(req.user.id, data)
  res.status(204).end()
})

api.patch('/me', requireUser, async (req, res) => {
  const { name, affiliation, role, picture } = req.body || {}
  if (name !== undefined && !String(name).trim()) return res.status(400).json({ error: 'Write your name.' })
  if (role !== undefined && !ROLES.includes(role)) return res.status(400).json({ error: 'Choose student or practising engineer.' })
  if (picture !== undefined && picture !== null && !isPicture(picture)) return res.status(400).json({ error: 'This picture cannot be used. Choose another one.' })
  const changes = [
    ['UPDATE users SET name = COALESCE(?, name), affiliation = COALESCE(?, affiliation), role = COALESCE(?, role) WHERE id = ?',
      [name === undefined ? null : String(name).trim().slice(0, 120), affiliation === undefined ? null : String(affiliation).trim().slice(0, 160), role ?? null, req.user.id]],
  ]
  if (picture === null) changes.push(['DELETE FROM pictures WHERE user_id = ?', [req.user.id]])
  else if (picture) changes.push(['INSERT INTO pictures (user_id, image) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET image = excluded.image', [req.user.id, picture]])
  await queryAll(changes)
  res.json({ user: await userById(req.user.id) })
})

// Placement test. Limits keep the free Gemini allowance for real learners:
// each account gets ATTEMPTS_PER_WEEK tries a week, and after DAILY_AI_LIMIT
// AI-checked tests in a day the rest are scored without AI until tomorrow.
const ATTEMPTS_PER_WEEK = 3
const DAILY_AI_LIMIT = Number(process.env.EE_AI_DAILY_LIMIT) || 150
const WEEK = 7 * 86400000

const attemptsThisWeek = async (userId) =>
  Number((await one('SELECT COUNT(*) AS n FROM placement_attempts WHERE user_id = ? AND created_at > ?', [userId, Date.now() - WEEK])).n)

const aiChecksToday = async () => {
  const midnight = new Date(); midnight.setUTCHours(0, 0, 0, 0)
  return Number((await one("SELECT COUNT(*) AS n FROM placement_attempts WHERE method = 'ai' AND created_at >= ?", [midnight.getTime()])).n)
}

api.get('/placement', requireUser, async (req, res) => {
  res.json({ ...publicTest(), aiAvailable: aiConfigured(), attemptsLeft: ATTEMPTS_PER_WEEK - await attemptsThisWeek(req.user.id) })
})

api.post('/placement', requireUser, async (req, res) => {
  const { answers, writing } = req.body || {}
  const test = publicTest()
  if (!Array.isArray(answers) || answers.length !== test.questions.length) return res.status(400).json({ error: 'Answer every question before you finish.' })
  if (!isPlainObject(writing)) return res.status(400).json({ error: 'Write an answer for each task.' })
  const clean = Object.fromEntries(test.tasks.map((t) => [t.id, String(writing[t.id] || '').slice(0, 2000)]))
  if (test.tasks.some((t) => countWords(clean[t.id]) < MIN_WORDS)) return res.status(400).json({ error: `Write at least ${MIN_WORDS} words for each writing task.` })
  if (await attemptsThisWeek(req.user.id) >= ATTEMPTS_PER_WEEK) {
    return res.status(429).json({ error: `You have taken the placement test ${ATTEMPTS_PER_WEEK} times this week. You can take it again in a few days, or start from the module it gave you.` })
  }

  const result = await scorePlacement({ answers: answers.map(Number), writing: clean }, { useAi: await aiChecksToday() < DAILY_AI_LIMIT })
  await query('INSERT INTO placement_attempts (user_id, method, start, result, created_at) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, result.method, result.start, JSON.stringify(result), Date.now()])
  // Keep the result with the rest of the learner's progress.
  const data = await loadProgress(req.user.id)
  await saveProgress(req.user.id, { ...data, placement: { result } })
  res.json({ result, attemptsLeft: ATTEMPTS_PER_WEEK - await attemptsThisWeek(req.user.id) })
})

// Deleting an account removes the learner's row, every session and all
// progress. It asks for the password again so a borrowed computer with an
// open session cannot do it.
api.delete('/me', requireUser, async (req, res) => {
  const row = await one('SELECT password_hash FROM users WHERE id = ?', [req.user.id])
  if (!row || !(await checkPassword(String(req.body?.password || ''), row.password_hash))) {
    return res.status(401).json({ error: 'The password is wrong. Your account was not deleted.' })
  }
  await queryAll([
    ['DELETE FROM placement_attempts WHERE user_id = ?', [req.user.id]],
    ['DELETE FROM pictures WHERE user_id = ?', [req.user.id]],
    ['DELETE FROM progress WHERE user_id = ?', [req.user.id]],
    ['DELETE FROM sessions WHERE user_id = ?', [req.user.id]],
    ['DELETE FROM users WHERE id = ?', [req.user.id]],
  ])
  res.clearCookie('ee_session', { path: '/' })
  res.status(204).end()
})

api.use((req, res) => res.status(404).json({ error: 'Unknown address.' }))
// eslint-disable-next-line no-unused-vars
api.use((err, req, res, next) => {
  if (err instanceof NoDatabaseError) return res.status(503).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: 'The server could not save this. Try again in a minute.' })
})
