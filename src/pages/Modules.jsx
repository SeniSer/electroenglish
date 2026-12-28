import { Link } from 'react-router-dom'
import { ModuleCircuit } from '../components/ModuleCircuit.jsx'
import { useStore } from '../store.jsx'
import { modules, PASS_MARK, unitsOf, weeksOf } from '../lib/course.js'

export const Modules = () => {
  const { data } = useStore()
  return (
    <div className="wrap section">
      <h1 style={{ marginBottom: 12 }}>Learning modules</h1>
      <p className="lead" style={{ marginBottom: 36 }}>Eight modules, two weeks each. Go in order: each module uses the words and grammar of the ones before. Safety comes early because you need its language everywhere.</p>
      <div className="panel"><ModuleCircuit /></div>
      <h2 style={{ marginTop: 56, marginBottom: 12 }}>What each module covers</h2>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {modules.map((m) => {
          const t = data.tests[m.n]
          return (
            <li key={m.n} className="row between" style={{ alignItems: 'flex-start', padding: '22px 0', borderTop: '1px solid var(--line)', maxWidth: 'none' }}>
              <div style={{ flex: '1 1 420px' }}>
                <h3 style={{ marginBottom: 6 }}><Link to={`/modules/${m.n}`} style={{ color: 'var(--ink)' }}>{m.n}. {m.title}</Link></h3>
                <p className="small muted">Weeks {weeksOf(m.n)}. {unitsOf(m).join('; ')}</p>
                <p style={{ marginTop: 4 }}>You will produce: {m.outcome.charAt(0).toLowerCase() + m.outcome.slice(1)}</p>
              </div>
              {t && <p style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: t.best < PASS_MARK ? 'var(--bad)' : 'var(--ink)' }}>Test: {t.best} %</p>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
