import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Blocks } from '../components/Blocks.jsx'
import { GapExercise } from '../components/GapExercise.jsx'
import { Recorder } from '../components/Recorder.jsx'
import { Rating } from './Start.jsx'
import { useStore } from '../store.jsx'
import { getModule, PASS_MARK, unitsOf, weeksOf } from '../lib/course.js'
import { grammarPractice } from '../data/practice.js'
import content from '../data/content.json'
import { NotFound } from './NotFound.jsx'
import { YouTube } from '../components/YouTube.jsx'
import { videos } from '../data/videos.js'

const TABS = [
  ['overview', 'Goals and words'],
  ['video', 'Video lesson'],
  ['coursebook', 'Coursebook units'],
  ['listening', 'Listening'],
  ['grammar', 'Grammar'],
  ['tasks', 'Guide tasks'],
  ['speaking', 'Speaking and writing'],
  ['reflect', 'Reflection'],
]

const grammarFor = (n) => content.grammar.sections
  .map((s, i) => ({ ...s, i }))
  .filter((s) => (s.title.match(/\(Modules? ([\d, ]+)\)/)?.[1] || '').split(',').map((x) => Number(x.trim())).includes(n))

const Overview = ({ m }) => {
  const { data, update } = useStore()
  const rates = data.cando[m.n] || {}
  const setRate = (i, which, v) => update('cando', m.n, { ...rates, [i]: { ...rates[i], [which]: v } })
  return (
    <div className="stack" style={{ '--gap': '40px' }}>
      <section className="stack" style={{ '--gap': '14px' }}>
        <h2>After this module, I can…</h2>
        <p className="muted">Rate yourself before you start, and again after the module test. 1 can’t do it yet, 2 with help, 3 I can, 4 I can do it well.</p>
        <div className="table-box">
          <table>
            <thead><tr><th scope="col">I can…</th><th scope="col">Start</th><th scope="col">End</th></tr></thead>
            <tbody>{m.cando.map((c, i) => (
              <tr key={i}>
                <td id={`c${m.n}-${i}`} style={{ minWidth: 220 }}>{c}</td>
                <td><Rating compact labelledBy={`c${m.n}-${i}`} value={rates[i]?.start} onChange={(v) => setRate(i, 'start', v)} /></td>
                <td><Rating compact labelledBy={`c${m.n}-${i}`} value={rates[i]?.end} onChange={(v) => setRate(i, 'end', v)} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <section className="stack" style={{ '--gap': '14px' }}>
        <div className="row between">
          <h2>Key vocabulary</h2>
          <Link className="btn line small" to={`/modules/${m.n}/words`}>Train these {m.vocab.length} words</Link>
        </div>
        <div className="table-box">
          <table>
            <thead><tr><th scope="col">English</th><th scope="col">Kazakh</th><th scope="col">Russian</th></tr></thead>
            <tbody>{m.vocab.map((v) => <tr key={v.en}><td style={{ fontWeight: 600 }}>{v.en}</td><td>{v.kz}</td><td>{v.ru}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="small muted">† The Kazakh term varies between sources. Check it in a terminological dictionary.</p>
      </section>
    </div>
  )
}

const Coursebook = ({ m }) => {
  const { data, update } = useStore()
  return (
    <div className="stack" style={{ '--gap': '20px' }}>
      <p className="lead">Work through the three units in this order. Read the note before each unit, then mark it done.</p>
      {m.route.map((r, i) => {
        const key = `${m.n}-${i}`
        const done = !!data.units[key]
        return (
          <article key={key} className="panel stack" style={{ '--gap': '10px', boxShadow: done ? 'none' : undefined, background: done ? 'var(--paper)' : undefined }}>
            <h3>{r.title}</h3>
            {r.lines.map((l, j) => <p key={j}>{l}</p>)}
            <div className="row" style={{ marginTop: 6 }}>
              <button type="button" className={`btn small${done ? ' line' : ''}`} aria-pressed={done} onClick={() => update('units', key, !done)}>
                {done ? 'Done. Mark as not done' : 'Mark this unit as done'}
              </button>
            </div>
          </article>
        )
      })}
    </div>
  )
}

const Video = ({ m }) => (
  <div className="stack" style={{ '--gap': '20px', maxWidth: 860 }}>
    <h2>Video lesson: {m.title}</h2>
    <YouTube id={videos[m.n].id} title={`Video lesson for Module ${m.n}: ${m.title}`} />
    <p>Watch the whole video once without stopping. Then watch it again with English subtitles and write down five new words. Then practise the module words with the <Link to={`/modules/${m.n}/words`}>flashcards</Link>.</p>
  </div>
)

const Listening = ({ m }) => (
  <div className="stack" style={{ '--gap': '20px', maxWidth: 820 }}>
    <h2>{m.listening.title}</h2>
    <div className="figure-slot">
      <p style={{ margin: '0 auto' }}>The audio recording of this text will be added here. Until then, read the transcript aloud.</p>
    </div>
    <p>Listen once for the main idea. Listen again and note the key words. Then open the transcript and listen a third time while you read.</p>
    <details className="fold">
      <summary>Transcript</summary>
      <div>
        <dl style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, max-content) 1fr', gap: '8px 16px', margin: 0 }}>
          {m.listening.lines.map((l, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <dt style={{ fontWeight: 600, color: 'var(--violet)' }}>{l.who}</dt>
              <dd style={{ margin: 0 }}>{l.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  </div>
)

const Grammar = ({ m }) => {
  const { update } = useStore()
  const practice = grammarPractice[m.n]
  const sections = grammarFor(m.n)
  return (
    <div className="stack" style={{ '--gap': '28px', maxWidth: 820 }}>
      {practice && (
        <section className="stack" style={{ '--gap': '14px' }}>
          <h2>Practice: {practice.title}</h2>
          <p className="muted">{practice.rule}</p>
          <GapExercise items={practice.items} onScore={(score, total) => update('exercises', `${m.n}-grammar`, { score, total, date: Date.now() })} />
        </section>
      )}
      <section className="stack" style={{ '--gap': '12px' }}>
        <h2 style={{ fontSize: practice ? 20 : undefined }}>{practice ? 'Read the rules' : 'Grammar for this module'}</h2>
        {sections.length ? (
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {sections.map((s) => <li key={s.i}><Link to={`/grammar/${s.i}`}>{s.title.replace(/^3\.1\.\d+\s*/, '')}</Link></li>)}
          </ul>
        ) : <p>See <Link to="/grammar">Grammar for Engineers</Link>.</p>}
        {!practice && <p className="muted">Interactive practice for this module has not been written yet. Use Task B in the guide and check it with the keys in the “Guide tasks” tab.</p>}
      </section>
    </div>
  )
}

const Tasks = ({ m }) => (
  <div className="stack" style={{ '--gap': '0px', maxWidth: 860 }}>
    <p className="lead" style={{ marginBottom: 20 }}>The offline tasks of the guide, A to E. Do them in your notebook, then check with the keys at the end.</p>
    {m.tasks.map((t) => (
      <details key={t.title} className="fold">
        <summary>{t.title}</summary>
        <div><Blocks blocks={t.blocks} /></div>
      </details>
    ))}
    <details className="fold" style={{ background: 'var(--lilac)' }}>
      <summary>Keys to the tasks</summary>
      <div><Blocks blocks={m.keys} /></div>
    </details>
  </div>
)

const Speaking = ({ m }) => {
  const { data, update } = useStore()
  const taskD = m.tasks.find((t) => t.title.startsWith('Task D'))
  const taskE = m.tasks.find((t) => t.title.startsWith('Task E'))
  const checklist = taskE?.blocks.find((b) => b.t === 'box' && b.title.toLowerCase().startsWith('writing checklist'))
  const draft = data.drafts[m.n] || ''
  const words = draft.trim() ? draft.trim().split(/\s+/).length : 0
  return (
    <div className="stack" style={{ '--gap': '48px', maxWidth: 860 }}>
      {taskD && (
        <section className="stack" style={{ '--gap': '14px' }}>
          <h2>Speaking: {taskD.title.replace(/^Task D\.\s*Speaking alone:\s*/i, '')}</h2>
          <Blocks blocks={taskD.blocks.filter((b) => b.t === 'p')} />
          <Recorder label="Record my answer" />
          <p className="small muted">The recording stays in your browser. Listen to it, compare it with the model and record again.</p>
        </section>
      )}
      {taskE && (
        <section className="stack" style={{ '--gap': '14px' }}>
          <h2>Writing: {taskE.title.replace(/^Task E\.\s*Writing:\s*/i, '')}</h2>
          <p>Use the model and the template in the <Link to="/writing">Writing Lab</Link>. Write here; your text is saved as you type.</p>
          <label htmlFor="draft" className="sr-only">Your text</label>
          <textarea id="draft" value={draft} onChange={(e) => update('drafts', m.n, e.target.value)} style={{ minHeight: 220 }} />
          <p className="small muted" aria-live="polite">{words} words</p>
          {checklist && <div className="blocks"><div className="box"><h4>{checklist.title}</h4><ul style={{ margin: 0, paddingLeft: 20 }}>{checklist.lines.map((l) => <li key={l}>{l}</li>)}</ul></div></div>}
        </section>
      )}
    </div>
  )
}

const Reflect = ({ m }) => {
  const { data, update } = useStore()
  const answers = data.reflections[m.n] || {}
  return (
    <div className="stack" style={{ '--gap': '22px', maxWidth: 760 }}>
      <p className="lead">Answer after the module test. Short answers are fine.</p>
      {m.reflection.map((q, i) => (
        <div key={i}>
          <label htmlFor={`rq${i}`}>{q}</label>
          <textarea id={`rq${i}`} style={{ minHeight: 90 }} value={answers[i] || ''} onChange={(e) => update('reflections', m.n, { ...answers, [i]: e.target.value })} />
        </div>
      ))}
      <p><Link to="/progress">Fill in the progress log</Link></p>
    </div>
  )
}

const PANES = { overview: Overview, video: Video, coursebook: Coursebook, listening: Listening, grammar: Grammar, tasks: Tasks, speaking: Speaking, reflect: Reflect }

export const Module = () => {
  const { n } = useParams()
  const m = getModule(n)
  const [params, setParams] = useSearchParams()
  const { data } = useStore()
  if (!m) return <NotFound />
  const tab = PANES[params.get('tab')] ? params.get('tab') : 'overview'
  const Pane = PANES[tab]
  const test = data.tests[m.n]
  return (
    <>
      <section className="band lilac">
        <div className="wrap" style={{ padding: '32px 24px 0' }}>
          <p className="small" style={{ marginBottom: 14 }}><Link to="/modules">Modules</Link> / Module {m.n}, weeks {weeksOf(m.n)}</p>
          <div className="split" style={{ alignItems: 'flex-end', gap: 24 }}>
            <div className="main stack" style={{ '--gap': '12px' }}>
              <h1>Module {m.n}. {m.title}</h1>
              {m.intro.slice(0, 1).map((p, i) => <p key={i} style={{ maxWidth: '68ch' }}>{p.text}</p>)}
              <p className="small">{unitsOf(m).join('; ')}<br />{m.time}. Result: {m.outcome.charAt(0).toLowerCase() + m.outcome.slice(1)}.</p>
            </div>
            <div className="side panel stack" style={{ '--gap': '10px', flexGrow: 0, flexBasis: 280 }}>
              <p style={{ fontWeight: 600 }}>Module test</p>
              <p>{test ? <>Best result: <b style={{ color: test.best < PASS_MARK ? 'var(--bad)' : 'var(--ok)' }}>{test.best} %</b></> : `Aim for ${PASS_MARK} % or more.`}</p>
              <Link className="btn" to={`/modules/${m.n}/test`}>{test ? 'Take the test again' : 'Take the test'}</Link>
            </div>
          </div>
          <div className="tabs" role="tablist" aria-label="Parts of the module" style={{ marginTop: 28, borderBottom: 0 }}>
            {TABS.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} aria-controls="pane" onClick={() => setParams({ tab: id }, { replace: true })}>{label}</button>
            ))}
          </div>
        </div>
      </section>
      <div className="wrap section" id="pane" role="tabpanel"><Pane m={m} /></div>
      <div className="wrap" style={{ paddingBottom: 56 }}>
        <div className="row between" style={{ borderTop: '1px solid var(--line)', paddingTop: 20 }}>
          {m.n > 1 ? <Link to={`/modules/${m.n - 1}`}>Module {m.n - 1}</Link> : <span />}
          {m.n < 8 ? <Link to={`/modules/${m.n + 1}`}>Module {m.n + 1}</Link> : <span />}
        </div>
      </div>
    </>
  )
}
