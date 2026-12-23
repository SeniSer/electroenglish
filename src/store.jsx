import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

// Accounts and progress live in the server's database (see /server).
// Before signing up, a visitor's work is kept in this browser and moves into
// the account when they register.
const GUEST_KEY = 'ee.data.guest'
const SAVE_DELAY = 600

const emptyData = () => ({
  units: {},        // "6-0": true  (coursebook unit of a module marked done)
  tests: {},        // "6": { best, last, attempts, date }
  cando: {},        // "6": { 0: { start: 2, end: 3 } }
  finalCando: {},   // 0: { start, end }
  log: {},          // "6": { c: '4.5', g: '5', w: '4' }
  words: {},        // "busbar": { box: 1, due: 1700000000000 }
  reflections: {},  // "6": { 0: 'text' }
  drafts: {},       // "6": 'text'
  level: {},        // placement self-check, 0..7 -> 1..4
  exercises: {},    // "6-grammar": { score, total }
  prefs: { lang: 'ru' }, // translation language in tests and flashcards: 'ru' | 'kz'
})

const withDefaults = (data) => ({ ...emptyData(), ...(data || {}) })

const readGuest = () => {
  try {
    return withDefaults(JSON.parse(localStorage.getItem(GUEST_KEY) || '{}'))
  } catch {
    return emptyData()
  }
}

const call = async (path, { method = 'GET', body } = {}) => {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('The site cannot reach its server. Check that the server window is still open.')
  }
  if (res.status === 204) return null
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error || 'Something went wrong on the server. Try again.')
  return json
}

const StoreContext = createContext(null)

export const StoreProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [data, setData] = useState(emptyData)
  const [ready, setReady] = useState(false)
  const [saveError, setSaveError] = useState('')
  const dirty = useRef(false)
  const timer = useRef(null)

  useEffect(() => {
    call('/me')
      .then((res) => {
        if (res.user) { setUser(res.user); setData(withDefaults(res.data)) } else setData(readGuest())
      })
      .catch(() => setData(readGuest()))
      .finally(() => setReady(true))
  }, [])

  // Save after each change: to the database for a signed-in learner,
  // to this browser for a guest.
  useEffect(() => {
    if (!ready || !dirty.current) return
    if (!user) {
      localStorage.setItem(GUEST_KEY, JSON.stringify(data))
      return
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      call('/progress', { method: 'PUT', body: { data } })
        .then(() => setSaveError(''))
        .catch((err) => setSaveError(err.message))
    }, SAVE_DELAY)
    return () => clearTimeout(timer.current)
  }, [data, user, ready])

  const update = useCallback((section, key, value) => {
    dirty.current = true
    setData((d) => ({ ...d, [section]: { ...d[section], [key]: value } }))
  }, [])

  const register = useCallback(async (form) => {
    const res = await call('/register', { method: 'POST', body: { ...form, data: readGuest() } })
    localStorage.removeItem(GUEST_KEY)
    dirty.current = false
    setUser(res.user)
    setData(withDefaults(res.data))
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const res = await call('/login', { method: 'POST', body: { email, password } })
    dirty.current = false
    setUser(res.user)
    setData(withDefaults(res.data))
  }, [])

  const logout = useCallback(async () => {
    await call('/logout', { method: 'POST' }).catch(() => {})
    dirty.current = false
    setUser(null)
    setData(readGuest())
  }, [])

  const value = useMemo(() => ({ user, data, ready, saveError, update, register, login, logout }),
    [user, data, ready, saveError, update, register, login, logout])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
