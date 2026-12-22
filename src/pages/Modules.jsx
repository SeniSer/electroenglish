import { Link } from 'react-router-dom'
import { Rail } from '../components/Rail.jsx'
import { useStore } from '../store.jsx'
import { moduleStatus, modules, unitsOf, weeksOf } from '../lib/course.js'

export const Modules = () => {
  const { data } = useStore()
  return (
    <div className="wrap section">
      <h1 style={{ marginBottom: 12 }}>Learning modules</h1>
      <p className="lead" style={{ marginBottom: 36 }}>Eight modules, two weeks each. Go in order: each module uses the words and grammar of the ones before. Safety comes early because you need its language everywhere.</p>
      <Rail items={modules.map((m) => {
        const t = data.tests[m.n]
        return {
          key: m.n,
          status: moduleStatus(data, m.n),
          children: (
            <div className="row between" style={{ alignItems: 'flex-start', paddingBottom: 10 }}>
              <div style={{ flex: '1 1 420px' }}>
                <h2 style={{ fontSize: 21, marginBottom: 6 }}><Link to={`/modules/${m.n}`} style={{ color: 'var(--ink)' }}>{m.n}. {m.title}</Link></h2>
                <p className="small muted">Weeks {weeksOf(m.n)}. {unitsOf(m).join('; ')}</p>
                <p style={{ marginTop: 4 }}>You will produce: {m.outcome.charAt(0).toLowerCase() + m.outcome.slice(1)}</p>
              </div>
              <p style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: t && t.best < 70 ? 'var(--bad)' : 'var(--ink)' }}>
                {t ? `Test: ${t.best} %` : ''}
              </p>
            </div>
          ),
        }
      })} />
    </div>
  )
}
