import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Rail } from '../components/Rail.jsx'
import { Rating, canDoStatements } from './Start.jsx'
import { useStore } from '../store.jsx'
import { modules, moduleStatus, PASS_MARK, skippedByPlacement, unitsOf, weeksOf } from '../lib/course.js'

const num = (v) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : 0)
const fmt = (v) => (Math.round(v * 10) / 10).toFixed(1)

export const Progress = () => {
  const { data, update, user } = useStore()
  const current = modules.find((m) => moduleStatus(data, m.n) !== 'done') || modules[7]
  const unitsDone = unitsOf(current).filter((_, i) => data.units[`${current.n}-${i}`]).length
  const passed = modules.filter((m) => moduleStatus(data, m.n) === 'done').length
  const totals = modules.reduce((t, m) => {
    const l = data.log[m.n] || {}
    return { c: t.c + num(l.c), g: t.g + num(l.g), w: t.w + num(l.w) }
  }, { c: 0, g: 0, w: 0 })
  const hours = totals.c + totals.g + totals.w
  const setLog = (n, k, v) => update('log', n, { ...(data.log[n] || {}), [k]: v })

  return (
    <div className="wrap section">
      <div className="row between" style={{ alignItems: 'flex-end', marginBottom: 32 }}>
        <div className="stack" style={{ '--gap': '8px' }}>
          <h1>My progress</h1>
          <p className="lead">{user ? `${user.name}${user.affiliation ? `, ${user.affiliation}` : ''}. ` : ''}{passed} of 8 modules done, {fmt(hours)} hours in the log.</p>
          <SaveStatus />
        </div>
      </div>
      {user?.role === 'engineer' && (data.placement?.result
        ? <p className="no-print" style={{ marginBottom: 24 }}>Your placement test put you at Module {data.placement.result.start}. <Link to="/placement">See the result or take it again</Link>.</p>
        : <div className="panel row between no-print" style={{ marginBottom: 32 }}><p>Already use English at work? A 20-minute placement test shows which module to start from.</p><Link className="btn" to="/placement">Take the placement test</Link></div>)}
      {!user && <p className="panel no-print" style={{ marginBottom: 32 }}>You are not logged in, so your work is saved only in this browser. <Link to="/register">Create an account</Link> to keep it and open it from any computer.</p>}

      <div className="split">
        <div className="main stack" style={{ '--gap': '48px' }}>
          <section className="band ink no-print" style={{ padding: '26px 28px', borderRadius: 'var(--radius)' }}>
            <p className="small" style={{ color: '#C9CEF0', marginBottom: 6 }}>Continue with Module {current.n}, weeks {weeksOf(current.n)}</p>
            <div className="row between">
              <h2 style={{ fontSize: 24 }}>{current.title}</h2>
              <Link className="btn on-dark" to={`/modules/${current.n}`}>Continue</Link>
            </div>
            <p style={{ marginTop: 8 }}>{unitsDone} of 3 coursebook units done. {data.tests[current.n] ? `Best test result ${data.tests[current.n].best} %.` : 'Test not taken yet.'}</p>
          </section>

          <section>
            <div className="row between" style={{ marginBottom: 18 }}>
              <h2>Modules and test results</h2>
              <p className="small muted">Pass mark: {PASS_MARK} %</p>
            </div>
            <Rail items={modules.map((m) => {
              const t = data.tests[m.n]
              const st = moduleStatus(data, m.n)
              return {
                key: m.n, status: st,
                children: (
                  <div className="row between" style={{ alignItems: 'flex-start' }}>
                    <div>
                      <Link to={`/modules/${m.n}`} style={{ color: 'var(--ink)', fontWeight: 600 }}>{m.n}. {m.title}</Link>
                      <p className="small muted">{skippedByPlacement(data, m.n) && !(t && t.best >= PASS_MARK) ? 'Done by the placement test' : t ? (t.best >= PASS_MARK ? `Test passed, ${t.attempts} attempt${t.attempts > 1 ? 's' : ''}` : 'Test below the pass mark') : st === 'now' ? 'In progress' : `Weeks ${weeksOf(m.n)}`}</p>
                    </div>
                    <div className="row" style={{ gap: 14 }}>
                      {t && t.best < PASS_MARK && <Link to={`/modules/${m.n}/test`} className="no-print">Retake</Link>}
                      <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', minWidth: 52, textAlign: 'right', color: t && t.best < PASS_MARK ? 'var(--bad)' : 'var(--ink)' }}>{t ? `${t.best} %` : ''}</span>
                    </div>
                  </div>
                ),
              }
            })} />
          </section>

          <section className="stack" style={{ '--gap': '12px' }}>
            <h2>Progress log</h2>
            <p className="muted">Write the hours you really spent. It helps you plan the next modules.</p>
            <div className="table-box">
              <table>
                <thead><tr><th scope="col">Module</th><th scope="col" className="num">Coursebook</th><th scope="col" className="num">Guide</th><th scope="col" className="num">Website</th><th scope="col">Test</th></tr></thead>
                <tbody>
                  {modules.map((m) => (
                    <tr key={m.n}>
                      <td style={{ minWidth: 200 }}>{m.n}. {m.title}</td>
                      {['c', 'g', 'w'].map((k) => (
                        <td key={k} className="num">
                          <label className="sr-only" htmlFor={`log-${m.n}-${k}`}>{`Module ${m.n}, ${{ c: 'coursebook', g: 'guide', w: 'website' }[k]} hours`}</label>
                          <input id={`log-${m.n}-${k}`} type="number" min="0" step="0.5" inputMode="decimal" value={data.log[m.n]?.[k] ?? ''}
                            onChange={(e) => setLog(m.n, k, e.target.value)} style={{ width: 84, padding: '6px 8px', textAlign: 'right', borderWidth: 2 }} />
                        </td>
                      ))}
                      <td style={{ fontVariantNumeric: 'tabular-nums' }}>{data.tests[m.n] ? `${data.tests[m.n].best} %` : '–'}</td>
                    </tr>
                  ))}
                  <tr style={{ fontWeight: 600, background: 'var(--paper)' }}>
                    <td>Total</td><td className="num">{fmt(totals.c)}</td><td className="num">{fmt(totals.g)}</td><td className="num">{fmt(totals.w)}</td><td style={{ whiteSpace: 'nowrap' }}>{fmt(hours)} h</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="side stack" style={{ '--gap': '32px' }}>
          <section className="panel stack" style={{ '--gap': '10px' }}>
            <h2 style={{ fontSize: 19 }}>Module {current.n}: can I do it?</h2>
            <p className="small muted">Start and End ratings, 1 to 4. Change them on the module page.</p>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {current.cando.map((c, i) => {
                const r = data.cando[current.n]?.[i] || {}
                return (
                  <li key={i} className="row between" style={{ padding: '8px 0', borderTop: '1px solid var(--line)', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                    <span className="small">{c}</span>
                    <span style={{ fontWeight: 600, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: 'var(--violet)' }}>{r.start ?? '–'} / {r.end ?? '–'}</span>
                  </li>
                )
              })}
            </ul>
            <Link to={`/modules/${current.n}`} className="small">Rate on the module page</Link>
          </section>

          <section className="panel stack" style={{ '--gap': '10px' }}>
            <h2 style={{ fontSize: 19 }}>Saved words</h2>
            <p>{Object.values(data.words).filter(Boolean).length} words in your flashcards.</p>
            <Link className="btn line small" to={`/modules/${current.n}/words`}>Train Module {current.n} words</Link>
          </section>
        </aside>
      </div>

      <section className="stack" style={{ '--gap': '14px', marginTop: 56 }}>
        <h2>Final self-assessment</h2>
        <p className="muted">Rate yourself at the beginning and at the end of the course.</p>
        <div className="table-box">
          <table>
            <thead><tr><th scope="col">Can-do statement</th><th scope="col">Start</th><th scope="col">End</th></tr></thead>
            <tbody>{canDoStatements.map((s, i) => {
              const r = data.finalCando[i] || {}
              const set = (k, v) => update('finalCando', i, { ...r, [k]: v })
              return (
                <tr key={i}>
                  <td id={`fc${i}`} style={{ minWidth: 240 }}>{s}</td>
                  <td><Rating compact labelledBy={`fc${i}`} value={r.start ?? data.level[i]} onChange={(v) => set('start', v)} /></td>
                  <td><Rating compact labelledBy={`fc${i}`} value={r.end} onChange={(v) => set('end', v)} /></td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      </section>

      {user && <Account />}
    </div>
  )
}

const timeOf = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export const SaveStatus = () => {
  const { user, saveState, savedAt } = useStore()
  if (!user) return null
  const text = saveState === 'saving' ? 'Saving…'
    : saveState === 'error' ? 'Not saved yet. Trying again…'
    : savedAt ? `All changes saved to your account at ${timeOf(savedAt)}.` : 'Everything here is saved to your account.'
  return <p className={`small ${saveState === 'error' ? 'error' : 'muted'}`} role="status">{text}</p>
}

const Account = () => {
  const { user, deleteAccount } = useStore()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!password) return setError('Write your password to confirm.')
    setBusy(true)
    try {
      await deleteAccount(password)
      nav('/?deleted=1')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <section className="stack no-print" style={{ '--gap': '14px', marginTop: 56 }}>
      <h2>Your account</h2>
      <p>{user.name}, {user.email}. {user.role === 'engineer' ? 'Practising engineer' : 'Student'}{user.affiliation ? `, ${user.affiliation}` : ''}.</p>
      {!open
        ? <p><button type="button" className="btn line small" onClick={() => setOpen(true)}>Delete my account</button></p>
        : (
          <form className="panel stack" style={{ '--gap': '14px', maxWidth: 560, borderColor: 'var(--bad)' }} onSubmit={submit} noValidate>
            <h3>Delete your account?</h3>
            <p>This removes your account and all your progress from the database: test results, ratings, flashcards, drafts and study hours. It cannot be undone.</p>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="del-pass">Your password</label>
              <input id="del-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row">
              <button type="submit" className="btn danger" disabled={busy}>{busy ? 'Deleting…' : 'Delete my account'}</button>
              <button type="button" className="btn line" onClick={() => { setOpen(false); setPassword(''); setError('') }}>Keep my account</button>
            </div>
          </form>
        )}
    </section>
  )
}
