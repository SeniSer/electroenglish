import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

// Accounts and progress live in the server's database (see /server).
// Before logging in, a visitor's work is kept in this browser. It moves into
// the account when they register or log in.
const GUEST_KEY = 'ee.data.guest'
const SAVE_DELAY = 600
const RETRY_DELAY = 5000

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

const hasWork = (data) => Object.entries(data).some(([section, v]) => section !== 'prefs' && v && Object.keys(v).length > 0)

// Guest work joins an existing account. Where both have an entry, the
// account keeps its own, except a better test result, which wins.
const mergeGuest = (account, guest) => {
  const merged = withDefaults(account)
  for (const [section, entries] of Object.entries(guest)) {
    if (section === 'prefs') continue
    merged[section] = { ...entries, ...merged[section] }
  }
  for (const [n, t] of Object.entries(guest.tests || {})) {
    const own = account.tests?.[n]
    if (own && t.best > own.best) merged.tests[n] = { ...own, best: t.best, attempts: own.attempts + t.attempts }
  }
  return merged
}

const call = async (path, { method = 'GET', body, keepalive = false } = {}) => {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      keepalive,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('The site cannot reach its server. Check your internet connection.')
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
  const [saveState, setSaveState] = useState('saved') // 'saved' | 'saving' | 'error'
  const [saveError, setSaveError] = useState('')
  const [savedAt, setSavedAt] = useState(null)

  const latest = useRef(data)     // the data to send next
  const pending = useRef(false)   // a change not yet sent to the server
  const changed = useRef(false)   // the learner changed something (not just loaded)
  const queue = useRef(Promise.resolve())
  const timer = useRef(null)

  // Sends the latest data. Saves run one after another, so an older save
  // can never land after a newer one.
  const pushNow = useCallback((keepalive = false) => {
    clearTimeout(timer.current)
    if (!pending.current) return queue.current
    pending.current = false
    const body = { data: latest.current }
    setSaveState('saving')
    queue.current = queue.current
      .then(() => call('/progress', { method: 'PUT', body, keepalive }))
      .then(() => {
        setSaveError('')
        if (!pending.current) { setSaveState('saved'); setSavedAt(Date.now()) }
      })
      .catch((err) => {
        pending.current = true
        setSaveState('error')
        setSaveError(err.message)
        timer.current = setTimeout(() => pushNow(), RETRY_DELAY)
      })
    return queue.current
  }, [])

  const load = useCallback((nextUser, nextData) => {
    clearTimeout(timer.current)
    pending.current = false
    changed.current = false
    setSaveState('saved')
    setSaveError('')
    setUser(nextUser)
    setData(nextData)
  }, [])

  useEffect(() => {
    call('/me')
      .then((res) => (res.user ? load(res.user, withDefaults(res.data)) : load(null, readGuest())))
      .catch(() => load(null, readGuest()))
      .finally(() => setReady(true))
  }, [load])

  // After each change: to the database for a signed-in learner, to this
  // browser for a guest.
  useEffect(() => {
    latest.current = data
    if (!ready || !changed.current) return
    if (!user) {
      localStorage.setItem(GUEST_KEY, JSON.stringify(data))
      return
    }
    pending.current = true
    setSaveState('saving')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => pushNow(), SAVE_DELAY)
  }, [data, user, ready, pushNow])

  // Send the last change when the learner leaves or hides the page.
  useEffect(() => {
    const flush = () => { if (document.visibilityState === 'hidden') pushNow(true) }
    const onHide = () => pushNow(true)
    document.addEventListener('visibilitychange', flush)
    window.addEventListener('pagehide', onHide)
    return () => {
      document.removeEventListener('visibilitychange', flush)
      window.removeEventListener('pagehide', onHide)
    }
  }, [pushNow])

  const update = useCallback((section, key, value) => {
    changed.current = true
    setData((d) => ({ ...d, [section]: { ...d[section], [key]: value } }))
  }, [])

  const register = useCallback(async (form) => {
    const res = await call('/register', { method: 'POST', body: { ...form, data: readGuest() } })
    localStorage.removeItem(GUEST_KEY)
    load(res.user, withDefaults(res.data))
  }, [load])

  const login = useCallback(async ({ email, password }) => {
    const res = await call('/login', { method: 'POST', body: { email, password } })
    const guest = readGuest()
    const account = withDefaults(res.data)
    if (!hasWork(guest)) return load(res.user, account)
    const merged = mergeGuest(account, guest)
    localStorage.removeItem(GUEST_KEY)
    load(res.user, merged)
    latest.current = merged
    pending.current = true
    await pushNow()
  }, [load, pushNow])

  const logout = useCallback(async () => {
    await pushNow()
    await call('/logout', { method: 'POST' }).catch(() => {})
    load(null, readGuest())
  }, [load, pushNow])

  // `changes` holds only the fields to change; `picture: null` removes the picture.
  const updateProfile = useCallback(async (changes) => {
    const res = await call('/me', { method: 'PATCH', body: changes })
    setUser(res.user)
  }, [])

  const deleteAccount = useCallback(async (password) => {
    clearTimeout(timer.current)
    pending.current = false
    await queue.current.catch(() => {})
    await call('/me', { method: 'DELETE', body: { password } })
    localStorage.removeItem(GUEST_KEY)
    load(null, emptyData())
  }, [load])

  const value = useMemo(() => ({ user, data, ready, saveState, saveError, savedAt, update, register, login, logout, updateProfile, deleteAccount }),
    [user, data, ready, saveState, saveError, savedAt, update, register, login, logout, updateProfile, deleteAccount])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
