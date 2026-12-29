import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Engineer, Says } from '../components/Engineer.jsx'
import { SwitchScene } from '../components/SwitchScene.jsx'
import { answerLine, crew, crewIds, guideOf } from '../data/crew.js'
import { useStore } from '../store.jsx'
import { getModule, modules, moduleStatus, PASS_MARK } from '../lib/course.js'
import { buildTest } from '../lib/tests.js'
import { NotFound } from './NotFound.jsx'

export const Test = () => {
  const { n } = useParams()
  const m = getModule(n)
  const { data, update } = useStore()
  const lang = data.prefs?.lang || 'ru'
  const [round, setRound] = useState(0)
  const questions = useMemo(() => (m ? buildTest(m.n, lang) : []), [m, lang, round])
  const [i, setI] = useState(0)
  const [picks, setPicks] = useState([])
  const [done, setDone] = useState(false)
  const [justClosed, setJustClosed] = useState(false)
  const result = useRef(null)
  // Bring the result into view, so nobody misses the switch closing.
  useEffect(() => {
    if (!done) return
    result.current.focus({ preventScroll: true })
    result.current.scrollIntoView({ block: 'nearest' })
  }, [done])
  if (!m) return <NotFound />

  const cur = questions[i]
  const pick = picks[i]
  const answered = pick !== undefined
  const right = picks.filter((p, k) => p === questions[k].answer).length
  const pct = Math.round((right / questions.length) * 100)
  const passed = pct >= PASS_MARK

  const finish = () => {
    const prev = data.tests[m.n]
    setJustClosed(passed && moduleStatus(data, m.n) !== 'done')
    update('tests', m.n, { best: Math.max(prev?.best ?? 0, pct), last: pct, attempts: (prev?.attempts ?? 0) + 1, date: Date.now() })
    setDone(true)
  }
  const restart = () => { setRound(round + 1); setI(0); setPicks([]); setDone(false) }
  const closed = moduleStatus(data, m.n) === 'done'
  const allClosed = modules.every((x) => moduleStatus(data, x.n) === 'done')
  const guide = guideOf(m.n)
  // Right answers in a row, up to this question
  const streak = questions.slice(0, i + 1).reduce((run, q, k) => (picks[k] === q.answer ? run + 1 : 0), 0)
  const wrong = questions.filter((q, k) => picks[k] !== undefined && picks[k] !== q.answer)
  const review = [...new Set(wrong.map((q) => q.review))]

  return (
    <div className="wrap section" style={{ maxWidth: 820 }}>
      <p className="small" style={{ marginBottom: 12 }}><Link to={`/modules/${m.n}`}>Module {m.n}</Link> / Test</p>
      <h1 style={{ marginBottom: 10 }}>Module {m.n} test: {m.title}</h1>
      <div className="row between" style={{ marginBottom: 24 }}>
        <p>{questions.length} questions. You see the right answer after each one. Aim for {PASS_MARK} % or more.</p>
        <div className="row" style={{ gap: 8 }}>
          <span className="small" id="lang-l">Translations in</span>
          <span className="chips" role="group" aria-labelledby="lang-l">
            {[['ru', 'Russian'], ['kz', 'Kazakh']].map(([id, label]) => (
              <button key={id} type="button" className="chip" aria-pressed={lang === id} disabled={picks.length > 0 && !done} onClick={() => update('prefs', 'lang', id)}>{label}</button>
            ))}
          </span>
        </div>
      </div>
      <div className="row" style={{ gap: 6, marginBottom: 32 }} role="img" aria-label={`${picks.filter((p) => p !== undefined).length} of ${questions.length} answered`}>
        {questions.map((q, k) => (
          <span key={k} className="step" style={{ flex: 1, minWidth: 12, height: 10, border: '1px solid var(--line-strong)', background: picks[k] === undefined ? 'var(--white)' : picks[k] === q.answer ? 'var(--blue)' : 'var(--violet)' }} />
        ))}
      </div>

      {!done && cur && (
        <>
          <fieldset key={`${round}-${i}`} className={i > 0 ? 'slide-next' : undefined} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="small muted" style={{ marginBottom: 8 }}>Question {i + 1} of {questions.length}</legend>
            <p style={{ font: '600 23px/1.3 var(--display)', marginBottom: 22 }}>{cur.q}</p>
            <div className="stack" style={{ '--gap': '10px' }}>
              {cur.options.map((o, k) => {
                const cls = answered ? (k === cur.answer ? ' right' : k === pick ? ' wrong' : '') : ''
                return (
                  <button key={k} type="button" className={`option${cls}`} disabled={answered} aria-pressed={k === pick}
                    onClick={() => { const p = picks.slice(); p[i] = k; setPicks(p) }}>
                    <span>{o}</span>
                    <span className="mark">{answered && k === cur.answer ? 'Right answer' : answered && k === pick ? 'Your answer' : ''}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>
          {answered && (
            <Says who={guide} pose={pick === cur.answer ? 'thumbs' : 'explain'} mood={pick === cur.answer ? 'happy' : 'kind'} role="status" className={pick === cur.answer ? 'right' : 'wrong'} style={{ marginTop: 20 }}>
              <p><b>{pick === cur.answer ? 'Correct. ' : 'Not this time. '}{answerLine(pick === cur.answer, i, streak)}</b></p>
              <p>{cur.explain}</p>
            </Says>
          )}
          <div className="row" style={{ justifyContent: 'flex-end', marginTop: 24 }}>
            <button type="button" className="btn" disabled={!answered} onClick={() => (i === questions.length - 1 ? finish() : setI(i + 1))}>
              {i === questions.length - 1 ? 'See my result' : 'Next question'}
            </button>
          </div>
        </>
      )}

      {done && (
        <section ref={result} tabIndex={-1} aria-label="Your result" className="panel stack result" style={{ '--gap': '16px' }}>
          <SwitchScene who={guide} state={justClosed ? 'closing' : closed ? 'closed' : 'open'} cheering={passed} />
          <div className="row" style={{ gap: '6px 20px' }}>
            <p style={{ font: '600 56px/1 var(--display)', color: passed ? 'var(--ink)' : 'var(--bad)' }}>{pct} %</p>
            <p style={{ flex: '1 1 260px' }}>{!closed ? `The Module ${m.n} circuit is still open. We close it together at ${PASS_MARK} %.` : justClosed ? `${crew[guide].name} closed the Module ${m.n} circuit. The town has light, thanks to you.` : `The Module ${m.n} circuit is closed.`}</p>
          </div>
          {justClosed && allClosed && (
            <div className="whole-crew">
              <div className="crew-row">{crewIds.map((who) => <Engineer key={who} who={who} pose="cheer" mood="happy" className="pop" />)}</div>
              <p><b>All eight circuits are closed.</b> You have finished every module of the course.</p>
            </div>
          )}
          <p className="lead">{passed ? 'Passed. Now rate your can-do statements again and fill in the progress log.' : `Below ${PASS_MARK} %. Go back to the parts below, then take the test again.`}</p>
          {review.length > 0 && <><h2 style={{ fontSize: 19 }}>Go back to</h2><ul style={{ margin: 0, paddingLeft: 20 }}>{review.map((r) => <li key={r}>{r}</li>)}</ul></>}
          <div className="row" style={{ gap: 16 }}>
            <button type="button" className="btn line" onClick={restart}>Take the test again</button>
            <Link className="btn" to={`/modules/${m.n}`}>Rate my can-do statements</Link>
          </div>
        </section>
      )}
    </div>
  )
}
