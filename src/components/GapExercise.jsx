import { useState } from 'react'
import { Says } from './Engineer.jsx'

// Choose-the-right-form exercise with feedback after checking.
export const GapExercise = ({ items, onScore, guide = 'dana' }) => {
  const [answers, setAnswers] = useState({})
  const [checked, setChecked] = useState(false)
  const right = items.filter((it, i) => answers[i] === it.answer).length
  const check = () => { setChecked(true); onScore?.(right, items.length) }
  return (
    <div className="stack" style={{ '--gap': '18px' }}>
      <ol style={{ margin: 0, paddingLeft: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {items.map((it, i) => {
          const ok = answers[i] === it.answer
          return (
            <li key={i}>
              <label htmlFor={`g${i}`} style={{ fontWeight: 400, fontSize: 18 }}>{it.text}</label>
              <select id={`g${i}`} value={answers[i] || ''} style={{ maxWidth: 340, borderColor: checked ? (ok ? 'var(--ok)' : 'var(--bad)') : undefined }}
                onChange={(e) => { setAnswers({ ...answers, [i]: e.target.value }); setChecked(false) }}>
                <option value="">Choose…</option>
                {it.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              {checked && <p className="fade-up" style={{ marginTop: 6, fontSize: 15, color: ok ? 'var(--ok)' : 'var(--bad)' }}>{ok ? 'Correct' : `Not quite. Answer: ${it.answer}`}</p>}
            </li>
          )
        })}
      </ol>
      <div className="row" style={{ gap: 18 }}>
        <button type="button" className="btn" onClick={check}>Check answers</button>
      </div>
      {checked && (
        <Says who={guide} pose={right === items.length ? 'thumbs' : 'explain'} mood={right === items.length ? 'happy' : 'kind'} role="status">
          <p style={{ fontWeight: 600 }}>{right} of {items.length} correct{right === items.length ? '. Well done.' : '. Fix the red ones and check again.'}</p>
        </Says>
      )}
    </div>
  )
}
