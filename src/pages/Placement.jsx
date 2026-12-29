import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Says } from '../components/Engineer.jsx'
import { guideOf } from '../data/crew.js'
import { useStore } from '../store.jsx'
import { getModule, modules } from '../lib/course.js'

const countWords = (text) => (text.trim().match(/\S+/g) || []).length

const api = async (path, options = {}) => {
  const res = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
  }).catch(() => null)
  if (!res) throw new Error('The site cannot reach its server. Check your internet connection and try again.')
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error || 'Something went wrong on the server. Try again.')
  return json
}

const REASONS = {
  'not-configured': 'The writing check is not switched on yet, so your start module comes from the questions only.',
  'ai-error': 'The writing check did not answer this time, so your start module comes from the questions only.',
  'daily-limit': 'Many people took the test today, so the writing check is resting until tomorrow. Your start module comes from the questions only.',
}

export const Placement = () => {
  const { user, data, update } = useStore()
  const [test, setTest] = useState(null)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('intro') // intro | test | checking | result
  const [answers, setAnswers] = useState({})
  const [writing, setWriting] = useState({})
  const saved = data.placement?.result

  useEffect(() => {
    if (!user) return
    api('/placement').then(setTest).catch((err) => setError(err.message))
  }, [user])

  if (!user) {
    return (
      <div className="wrap section stack" style={{ maxWidth: 760 }}>
        <h1>Placement test for engineers</h1>
        <p className="lead">If you already use English at work, this test shows which module to start from. Log in first, so the result is kept in your account.</p>
        <p className="row"><Link className="btn" to="/login">Log in</Link><Link className="btn line" to="/register">Create an account</Link></p>
      </div>
    )
  }

  const result = mode === 'result' || (mode === 'intro' && saved) ? saved : null
  const unanswered = test ? test.questions.filter((q) => answers[q.i] === undefined).length : 0
  const short = test ? test.tasks.filter((t) => countWords(writing[t.id] || '') < 10) : []

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (unanswered) return setError(`Answer every question first. ${unanswered} left.`)
    if (short.length) return setError('Write at least 10 words for each writing task.')
    setMode('checking')
    try {
      const res = await api('/placement', {
        method: 'POST',
        body: JSON.stringify({ answers: test.questions.map((q) => answers[q.i]), writing }),
      })
      update('placement', 'result', res.result)
      setTest((t) => ({ ...t, attemptsLeft: res.attemptsLeft }))
      setMode('result')
      window.scrollTo(0, 0)
    } catch (err) {
      setError(err.message)
      setMode('test')
    }
  }

  return (
    <div className="wrap section stack" style={{ '--gap': '24px', maxWidth: 860 }}>
      <h1>Placement test for engineers</h1>

      {result && <PlacementResult result={result} attemptsLeft={test?.attemptsLeft} onRetake={() => { setAnswers({}); setWriting({}); setMode('test') }} />}

      {!result && mode === 'intro' && (
        <>
          <p className="lead">If you already use English at work, you may not need the first modules. This test shows where to start. It takes about 20 minutes.</p>
          <div className="panel stack" style={{ '--gap': '12px' }}>
            <h2 style={{ fontSize: 22 }}>How it works</h2>
            <ul style={{ margin: 0, paddingLeft: 22 }}>
              <li>24 short questions, three for each module.</li>
              <li>Three short writing tasks about your work.</li>
              <li>You start from the first module you don’t know yet. The modules before it are marked as done, and you don’t need to pass their tests. They stay open if you want to watch the lessons or practise.</li>
              <li>You can take the test {test ? test.attemptsLeft : 3} more time{test?.attemptsLeft === 1 ? '' : 's'} this week.</li>
            </ul>
            {test && (test.aiAvailable
              ? <p className="small muted">Your writing is checked by Google’s Gemini AI. Only your answers are sent, never your name or email. Google may use them to improve its products, so don’t write personal details.</p>
              : <p className="small muted">The AI writing check is not switched on yet. Your start module will come from the questions only.</p>)}
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <p><button type="button" className="btn" disabled={!test || test.attemptsLeft < 1} onClick={() => setMode('test')}>Start the test</button></p>
        </>
      )}

      {(mode === 'test' || mode === 'checking') && test && (
        <form className="stack" style={{ '--gap': '32px' }} onSubmit={submit} noValidate>
          <section className="stack" style={{ '--gap': '18px' }}>
            <h2>Part 1. Questions</h2>
            {test.questions.map((q, k) => (
              <fieldset key={q.i} className="panel" style={{ padding: '18px 22px' }}>
                <legend className="sr-only">Question {k + 1}</legend>
                <p style={{ fontWeight: 600, marginBottom: 10 }}>{k + 1}. {q.q}</p>
                <div className="stack" style={{ '--gap': '6px' }}>
                  {q.options.map((o, j) => (
                    <label key={j} className="row" style={{ gap: 10, fontWeight: 400, alignItems: 'flex-start', flexWrap: 'nowrap', marginBottom: 0, cursor: 'pointer' }}>
                      <input type="radio" name={`pq${q.i}`} checked={answers[q.i] === j} onChange={() => setAnswers({ ...answers, [q.i]: j })} style={{ marginTop: 6 }} />
                      <span>{o}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </section>

          <section className="stack" style={{ '--gap': '18px' }}>
            <h2>Part 2. Writing</h2>
            <p className="muted">Write in English, in your own words. Don’t use a translator: the test should show what you can do now.</p>
            {test.tasks.map((t, k) => {
              const words = countWords(writing[t.id] || '')
              return (
                <div key={t.id} className="field">
                  <label htmlFor={`pw-${t.id}`}>{k + 1}. {t.prompt} <span className="muted">({t.hint})</span></label>
                  <textarea id={`pw-${t.id}`} value={writing[t.id] || ''} maxLength={2000} onChange={(e) => setWriting({ ...writing, [t.id]: e.target.value })} />
                  <p className="hint">{words} word{words === 1 ? '' : 's'}{words < 10 ? ' (at least 10)' : ''}</p>
                </div>
              )
            })}
          </section>

          {error && <p className="error" role="alert">{error}</p>}
          <p className="row">
            <button type="submit" className="btn" disabled={mode === 'checking'}>{mode === 'checking' ? 'Checking your answers…' : 'Finish and see my result'}</button>
            {mode === 'checking' && <span className="muted small" role="status">This can take up to half a minute.</span>}
          </p>
        </form>
      )}
    </div>
  )
}

const PlacementResult = ({ result, attemptsLeft, onRetake }) => {
  const start = getModule(result.start)
  return (
    <>
      <section className="band ink fade-up" style={{ padding: '26px 28px', borderRadius: 'var(--radius)' }}>
        <p className="small" style={{ color: '#C9CEF0', marginBottom: 6 }}>Your result, {new Date(result.date).toLocaleDateString()}</p>
        <div className="row between">
          <h2 style={{ fontSize: 26 }}>Start with Module {start.n}: {start.title}</h2>
          <Link className="btn on-dark" to={`/modules/${start.n}`}>Go to Module {start.n}</Link>
        </div>
        {start.n > 1 && <p style={{ marginTop: 8 }}>Modules 1{start.n > 2 ? `–${start.n - 1}` : ''} are marked as done. They stay open if you want to watch the lessons or practise.</p>}
      </section>

      <Says who={guideOf(start.n)} pose="thumbs" mood="happy" size={110}>
        <p>Good work, that was a long test. I’ll be with you in Module {start.n}.</p>
      </Says>

      {result.method === 'basic' && <p className="panel">{REASONS[result.reason] || REASONS['ai-error']}</p>}

      <section className="stack" style={{ '--gap': '12px' }}>
        <h2>What the test showed</h2>
        <div className="table-box">
          <table>
            <thead><tr><th scope="col">Module</th><th scope="col" className="num">Correct</th><th scope="col">Result</th></tr></thead>
            <tbody>{modules.map((m) => {
              const r = result.modules[m.n]
              return (
                <tr key={m.n}>
                  <td><Link to={`/modules/${m.n}`}>{m.n}. {m.title}</Link></td>
                  <td className="num">{r.correct} of {r.of}</td>
                  <td>{m.n < result.start ? 'You know this' : m.n === result.start ? 'Start here' : r.known ? 'Looks familiar' : 'To learn'}</td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      </section>

      {result.writing && (
        <section className="stack" style={{ '--gap': '12px' }}>
          <h2>Your writing</h2>
          {Object.entries(result.writing).map(([id, w], k) => (
            <div key={id} className="panel" style={{ padding: '18px 22px' }}>
              <p style={{ fontWeight: 600 }}>Task {k + 1}: {w.score} of 4</p>
              <p>{w.feedback}</p>
            </div>
          ))}
          <p className="small muted">Checked by Google’s Gemini AI. It can be wrong, so if a module feels too easy or too hard, choose another one.</p>
        </section>
      )}

      <p className="row">
        {attemptsLeft > 0
          ? <button type="button" className="btn line" onClick={onRetake}>Take the test again ({attemptsLeft} left this week)</button>
          : <span className="muted">You can take the test again next week.</span>}
      </p>
    </>
  )
}
