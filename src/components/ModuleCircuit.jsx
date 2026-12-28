import { Link } from 'react-router-dom'
import { moduleStatus, modules, PASS_MARK, shortTitles } from '../lib/course.js'
import { useStore } from '../store.jsx'

// The course drawn as a substation: a transformer feeds a busbar, and every
// module is a feeder with a switch and a lamp. The switch is open until the
// module is completed; then it closes and the lamp lights.
// The styles are in the "module circuit" part of styles.css.

const STATUS_TEXT = { done: 'Completed', now: 'In progress', todo: 'Not started' }

// One feeder. It is drawn from top to bottom; `sideways` swaps x and y, so the
// same drawing runs from left to right. `closing` plays the switch closing.
export const Feeder = ({ closed, sideways = false, closing = false }) => (
  <svg className={`feeder ${sideways ? 'sideways' : 'upright'}${closed ? ' closed' : ''}${closing ? ' closing' : ''}`}
    viewBox={sideways ? '0 0 146 60' : '0 0 60 146'} aria-hidden="true">
    <g transform={sideways ? 'matrix(0 1 1 0 0 0)' : undefined}>
      <path className="live" d="M30 0V26" />
      <circle className="live contact" cx="30" cy="29" r="3.5" />
      <path className="load" d="M30 66V100" />
      <path className="load blade" d="M30 66V30" />
      <circle className="load contact" cx="30" cy="66" r="3.5" />
      <circle className="glow" cx="30" cy="118" r="26" />
      <circle className="load lamp" cx="30" cy="118" r="17" />
      <path className="load" d="M18 106L42 130M42 106L18 130" />
    </g>
  </svg>
)

const Incomer = () => (
  <div className="incomer">
    <svg viewBox="0 0 60 134" aria-hidden="true">
      <path d="M30 0V18M30 78V92M30 110V134" />
      <circle cx="30" cy="36" r="18" /><circle cx="30" cy="60" r="18" />
      <rect x="21" y="92" width="18" height="18" />
    </svg>
    <p className="small muted">Power supply: the coursebook, the guide and this site</p>
  </div>
)

// `rows` keeps the busbar vertical at every width, which leaves room for
// `renderDetails(module, status)` next to each lamp. Without it the busbar is
// horizontal and turns vertical only where eight feeders do not fit.
export const ModuleCircuit = ({ rows = false, renderDetails }) => {
  const { data } = useStore()
  const states = modules.map((m) => ({ m, status: moduleStatus(data, m.n) }))
  const completed = states.filter((s) => s.status === 'done').length
  return (
    <div className={`circuit${rows ? ' rows' : ''}`}>
      <div className="circuit-drawing">
        <Incomer />
        <ol className="feeders">
          {states.map(({ m, status }) => (
            <li key={m.n} className={status}>
              <Feeder closed={status === 'done'} />
              <Feeder closed={status === 'done'} sideways />
              <div className="load-label">
                <Link to={`/modules/${m.n}`}>
                  <span className="number">{m.n}<i>. </i></span><span className="full">{m.title}</span><span className="short">{shortTitles[m.n]}</span>
                </Link>
                {renderDetails ? renderDetails(m, status) : <p className="status">{STATUS_TEXT[status]}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="small circuit-note"><b>{completed} of {modules.length} circuits closed.</b> Pass a module test with {PASS_MARK} % or more: the switch closes and the lamp lights.</p>
    </div>
  )
}
