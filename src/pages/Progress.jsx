import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Rail } from '../components/Rail.jsx'
import { Rating, canDoStatements } from './Start.jsx'
import { useStore } from '../store.jsx'
import { modules, moduleStatus, PASS_MARK, unitsOf, weeksOf } from '../lib/course.js'

const num = (v) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : 0)
const fmt = (v) => (Math.round(v * 10) / 10).toFixed(1)

export const Progress = () => {
  const { data, update, user } = useStore()
  const [msg, setMsg] = useState('')
  const fileRef = useRef(null)
  const current = modules.find((m) => moduleStatus(data, m.n) !== 'done') || modules[7]
  const unitsDone = unitsOf(current).filter((_, i) => data.units[`${current.n}-${i}`]).length
  const passed = modules.filter((m) => moduleStatus(data, m.n) === 'done').length
  const totals = modules.reduce((t, m) => {
    const l = data.log[m.n] || {}
    return { c: t.c + num(l.c), g: t.g + num(l.g), w: t.w + num(l.w) }
  }, { c: 0, g: 0, w: 0 })
  const hours = totals.c + totals.g + totals.w
  const setLog = (n, k, v) => update('log', n, { ...(data.log[n] || {}), [k]: v })

  const download = () => {
    const blob = new Blob([JSON.stringify({ app: 'ElectroEnglish B1', user: user ? { name: user.name, email: user.email, group: user.group } : null, exported: new Date().toISOString(), data }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `electroenglish-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const restore = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (parsed.app !== 'ElectroEnglish B1' || !parsed.data) throw new Error()
      Object.entries(parsed.data).forEach(([section, value]) => Object.entries(value || {}).forEach(([k, v]) => update(section, k, v)))
      setMsg('Progress loaded from the file.')
    } catch {
      setMsg('This file is not an ElectroEnglish progress file. Choose the .json file you downloaded from this page.')
    }
    e.target.value = ''
  }

  return (
    <div className="wrap section">
      <div className="row between" style={{ alignItems: 'flex-end', marginBottom: 32 }}>
        <div className="stack" style={{ '--gap': '8px' }}>
          <h1>My progress</h1>
          <p className="lead">{user ? `${user.name}${user.group ? `, ${user.group}` : ''}. ` : ''}{passed} of 8 modules passed, {fmt(hours)} hours in the log.</p>
        </div>
        <div className="row no-print">
          <button type="button" className="btn line small" onClick={() => window.print()}>Print for my teacher</button>
          <button type="button" className="btn line small" onClick={download}>Download my progress</button>
          <button type="button" className="btn line small" onClick={() => fileRef.current?.click()}>Load from a file</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={restore} />
        </div>
      </div>
      {msg && <p role="status" className={msg.startsWith('Progress') ? 'success' : 'error'} style={{ marginBottom: 24 }}>{msg}</p>}
      {!user && <p className="panel no-print" style={{ marginBottom: 32 }}>You are not logged in. Your work is saved in this browser as a guest. <Link to="/register">Create an account</Link> to keep it under your name.</p>}

      <div className="split">
        <div className="main stack" style={{ '--gap': '48px' }}>
          <section className="band ink no-print" style={{ padding: '26px 28px', border: '3px solid var(--ink)' }}>
            <p className="small" style={{ color: '#C9C6EA', marginBottom: 6 }}>Continue with Module {current.n}, weeks {weeksOf(current.n)}</p>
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
                      <p className="small muted">{t ? (t.best >= PASS_MARK ? `Test passed, ${t.attempts} attempt${t.attempts > 1 ? 's' : ''}` : 'Test below the pass mark') : st === 'now' ? 'In progress' : `Weeks ${weeksOf(m.n)}`}</p>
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
            <p className="muted">Write the hours you really spent. It helps you plan the next modules and shows your teacher your independent work.</p>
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
    </div>
  )
}
