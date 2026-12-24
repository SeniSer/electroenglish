import { Link } from 'react-router-dom'
import { Blocks } from '../components/Blocks.jsx'
import { useStore } from '../store.jsx'
import content from '../data/content.json'

const SCALE = ['I can’t do it yet', 'I can do it with help', 'I can do it', 'I can do it well']
export const canDoStatements = content.b1.blocks.find((b) => b.t === 'table').rows.map((r) => r[2])

export const Rating = ({ value, onChange, labelledBy, compact }) => (
  <span role="group" aria-labelledby={labelledBy} className={`rate${compact ? ' compact' : ''}`}>
    {[1, 2, 3, 4].map((n) => (
      <button key={n} type="button" aria-pressed={value === n} title={SCALE[n - 1]} aria-label={`${n}: ${SCALE[n - 1]}`} onClick={() => onChange(value === n ? undefined : n)}>{n}</button>
    ))}
  </span>
)

const verdictFor = (values) => {
  if (values.length < canDoStatements.length) return `Rate all ${canDoStatements.length} statements to see a suggestion (${values.length} done).`
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  if (avg < 1.6) return 'Most of this is new for you. The course expects general English at about A2+. Revise general English first, or start Module 1 slowly and use the glossary a lot.'
  if (avg > 3.4) return 'You can already do most of this. Take the module tests first to find the gaps, and spend your time where you score below 70 %.'
  return 'This course fits you. Start with Module 1 and follow the plan: two weeks per module.'
}

export const Start = () => {
  const { data, update, user } = useStore()
  const values = Object.values(data.level).filter(Boolean)
  const howBlocks = content.howto.blocks.filter((b) => b.t === 'p')
  return (
    <div className="wrap section">
      <div className="split">
        <div className="main stack" style={{ '--gap': '20px' }}>
          <h1>Start here</h1>
          <p className="lead">Check if B1 is the right level for you, then see how the coursebook, the guide and this site fit together.</p>

          <section className="panel stack" aria-labelledby="lvl" style={{ '--gap': '14px' }}>
            <h2 id="lvl" style={{ fontSize: 22 }}>Is B1 the right level for me?</h2>
            <p className="small">Rate each statement: 1, I can’t do it yet. 2, with help. 3, I can do it. 4, I can do it well. Be honest: nobody else sees this.</p>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {canDoStatements.map((s, i) => (
                <li key={i} className="row between" style={{ padding: '12px 0', borderTop: '1px solid var(--line)', alignItems: 'center' }}>
                  <span id={`cd${i}`} style={{ flex: '1 1 300px' }}>{s}</span>
                  <Rating labelledBy={`cd${i}`} value={data.level[i]} onChange={(v) => update('level', i, v)} />
                </li>
              ))}
            </ul>
            <p role="status" className={values.length === canDoStatements.length ? 'success' : 'muted'}>{verdictFor(values)}</p>
          </section>
        </div>

        <aside className="side stack" style={{ '--gap': '24px' }}>
          <div className="panel stack" style={{ '--gap': '12px' }}>
            <h2 style={{ fontSize: 20 }}>{user ? `Logged in as ${user.name}` : 'Save your work'}</h2>
            {user
              ? <><p>Your ratings are saved to your account.</p><Link className="btn" to="/modules/1">Go to Module 1</Link></>
              : <><p>Your ratings already work without an account. Create one to keep them with your test results and study hours.</p><Link className="btn" to="/register">Create a free account</Link><p className="small">Have one? <Link to="/login">Log in</Link></p></>}
          </div>
          <div className="panel stack" style={{ '--gap': '12px' }}>
            <h2 style={{ fontSize: 20 }}>Already use English at work?</h2>
            <p>Practising engineers can take a 20-minute placement test and skip the modules they already know.</p>
            <Link className="btn line" to="/placement">Take the placement test</Link>
          </div>
          <div className="stack" style={{ '--gap': '10px' }}>
            <h2 style={{ fontSize: 20 }}>You will need</h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>The coursebook “Career Paths: Electrical Engineering”, Books 2 and 3</li>
              <li>The self-study guide</li>
              <li>This site, with headphones and a microphone</li>
            </ul>
          </div>
        </aside>
      </div>

      <section className="stack" style={{ marginTop: 56, '--gap': '16px', maxWidth: 780 }}>
        <h2>{content.howto.title}</h2>
        <Blocks blocks={howBlocks} />
        <p><Link to="/learn">Learning to learn: how to study without a teacher</Link></p>
      </section>
    </div>
  )
}
