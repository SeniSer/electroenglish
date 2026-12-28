import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// On your own computer the database is one SQLite file, data/electroenglish.db,
// created on the first start. On Vercel, where files are not kept, it is a
// Turso database (hosted SQLite): Vercel sets TURSO_DATABASE_URL and
// TURSO_AUTH_TOKEN when Turso is connected to the project.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const localFile = process.env.EE_DB || resolve(root, 'data', 'electroenglish.db')
export const DB_LOCATION = process.env.TURSO_DATABASE_URL ? 'Turso' : process.env.VERCEL ? 'none' : localFile

const connect = async () => {
  if (process.env.TURSO_DATABASE_URL) {
    // The web client talks to Turso over HTTPS and needs no native code.
    const { createClient } = await import('@libsql/client/web')
    return createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })
  }
  if (process.env.VERCEL) throw new NoDatabaseError('Accounts are not available yet: the site has no database connected.')
  mkdirSync(dirname(localFile), { recursive: true })
  const { createClient } = await import('@libsql/client')
  return createClient({ url: pathToFileURL(localFile).href })
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN ('student', 'engineer')),
    affiliation   TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS progress (
    user_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    data       TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  // Profile pictures: small JPEGs as data: URLs, made in the learner's browser.
  `CREATE TABLE IF NOT EXISTS pictures (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    image   TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS placement_attempts (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    method     TEXT NOT NULL,
    start      INTEGER NOT NULL,
    result     TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
]

export class NoDatabaseError extends Error {}

let ready = null
const init = () => {
  ready ??= connect()
    .then(async (client) => { await client.batch(SCHEMA, 'write'); return client })
    .catch((err) => { ready = null; throw err })
  return ready
}

export const query = async (sql, args = []) => {
  const client = await init()
  return client.execute({ sql, args })
}

// Runs several statements as one transaction: all of them or none.
export const queryAll = async (statements) => {
  const client = await init()
  return client.batch(statements.map(([sql, args]) => ({ sql, args })), 'write')
}

export const one = async (sql, args) => (await query(sql, args)).rows[0] || null
