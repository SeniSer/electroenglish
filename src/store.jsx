import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// Everything is kept in this browser's localStorage. There is no server:
// accounts and progress stay on the computer where the site is opened.
const USERS_KEY = 'ee.users'
const SESSION_KEY = 'ee.session'
const GUEST = 'guest'

const emptyData = () => ({
  units: {},        // "6-0": true  (coursebook unit of a module marked done)
  tests: {},        // "6": { best, last, attempts, date }
  cando: {},        // "6": { 0: { start: 2, end: 3 } }
  finalCando: {},   // 0: { start, end }
  log: {},          // "6": { c: '4.5', g: '5', w: '4', products: '' }
  words: {},        // "busbar": { box: 1, due: 1700000000000 }
  reflections: {},  // "6": { 0: 'text' }
  drafts: {},       // "6": 'text'
  level: {},        // placement self-check, 0..7 -> 1..4
  exercises: {},    // "6-grammar": { score, total }
  prefs: { lang: 'ru' }, // translation language in tests and flashcards: 'ru' | 'kz'
})

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const dataKey = (id) => `ee.data.${id}`

const hashPassword = async (email, password) => {
  const bytes = new TextEncoder().encode(`${email.toLowerCase()}::${password}`)
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  return btoa(String.fromCharCode(...bytes))
}

const StoreContext = createContext(null)

export const StoreProvider = ({ children }) => {
  const [users, setUsers] = useState(() => readJson(USERS_KEY, {}))
  const [session, setSession] = useState(() => readJson(SESSION_KEY, null))
  const owner = session && users[session] ? session : GUEST
  const load = (id) => ({ ...emptyData(), ...readJson(dataKey(id), {}) })
  const [state, setState] = useState(() => ({ owner, data: load(owner) }))
  if (state.owner !== owner) setState({ owner, data: load(owner) })
  const data = state.owner === owner ? state.data : load(owner)

  useEffect(() => {
    localStorage.setItem(dataKey(state.owner), JSON.stringify(state.data))
  }, [state])

  const update = useCallback((section, key, value) => {
    setState((s) => ({ ...s, data: { ...s.data, [section]: { ...s.data[section], [key]: value } } }))
  }, [])

  const register = useCallback(async ({ name, email, password, role, group }) => {
    const id = email.trim().toLowerCase()
    if (users[id]) throw new Error('An account with this email already exists. Log in instead.')
    const user = { name: name.trim(), email: id, role, group: group.trim(), pass: await hashPassword(id, password), created: Date.now() }
    const next = { ...users, [id]: user }
    localStorage.setItem(USERS_KEY, JSON.stringify(next))
    // Work done as a guest moves into the new account.
    const guestData = readJson(dataKey(GUEST), {})
    localStorage.setItem(dataKey(id), JSON.stringify({ ...emptyData(), ...guestData }))
    localStorage.removeItem(dataKey(GUEST))
    localStorage.setItem(SESSION_KEY, JSON.stringify(id))
    setUsers(next)
    setSession(id)
  }, [users])

  const login = useCallback(async ({ email, password }) => {
    const id = email.trim().toLowerCase()
    const user = users[id]
    if (!user || user.pass !== (await hashPassword(id, password))) {
      throw new Error('The email or password is wrong. Check both and try again.')
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(id))
    setSession(id)
  }, [users])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
  }, [])

  const value = useMemo(() => ({
    user: owner === GUEST ? null : users[owner],
    data, update, register, login, logout,
  }), [owner, users, data, update, register, login, logout])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
