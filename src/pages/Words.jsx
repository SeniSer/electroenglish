import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { getModule, plain } from '../lib/course.js'
import { deckOf } from '../lib/glossary.js'
import { Says } from '../components/Engineer.jsx'
import { guideOf } from '../data/crew.js'
import { NotFound } from './NotFound.jsx'

// Spaced repetition in five boxes: box 1 comes back the same day, box 5 after 16 days.
const DAYS = [0, 1, 3, 7, 16]
const DAY = 24 * 60 * 60 * 1000

export const Words = () => {
  const { n } = useParams()
  const m = getModule(n)
  const { data, update } = useStore()
  const lang = data.prefs?.lang || 'ru'
  const [flipped, setFlipped] = useState(false)
  const [seen, setSeen] = useState(0)
  const now = Date.now()
  const deck = useMemo(() => (m ? deckOf(m, data.words) : []), [m, data.words])
  const due = deck.filter((v) => (data.words[v.en]?.due ?? 0) <= now)
  if (!m) return <NotFound />
  const card = due[0]
  const learned = deck.filter((v) => (data.words[v.en]?.box ?? 0) >= 3).length

  const answer = (knew) => {
    const box = Math.min(5, Math.max(1, knew ? (data.words[card.en]?.box ?? 0) + 1 : 1))
    update('words', card.en, { box, due: knew ? now + DAYS[box - 1] * DAY + (box === 1 ? 10 * 60 * 1000 : 0) : now + 60 * 1000 })
    setFlipped(false)
    setSeen(seen + 1)
  }

  return (
    <div className="wrap section" style={{ maxWidth: 760 }}>
      <p className="small" style={{ marginBottom: 12 }}><Link to={`/modules/${m.n}`}>Module {m.n}</Link> / Vocabulary trainer</p>
      <h1 style={{ marginBottom: 10 }}>Module {m.n} words</h1>
      <p style={{ marginBottom: 6 }}>Say the translation aloud, then turn the card. Words you know come back later; words you don’t know come back soon.</p>
      <p className="small muted" style={{ marginBottom: 24 }}>{learned} of {deck.length} words learned. {due.length} to repeat now.</p>
      <div className="row" style={{ gap: 8, marginBottom: 20 }}>
        <span className="small" id="wl">Translate into</span>
        <span className="chips" role="group" aria-labelledby="wl">
          {[['ru', 'Russian'], ['kz', 'Kazakh']].map(([id, label]) => <button key={id} type="button" className="chip" aria-pressed={lang === id} onClick={() => update('prefs', 'lang', id)}>{label}</button>)}
        </span>
      </div>
      {card ? (
        <div className="panel">
          <div className="card-flip" aria-live="polite">
            <p key={seen} className={seen ? 'slide-next' : undefined} style={{ font: '600 clamp(24px, 4vw, 34px)/1.2 var(--display)' }}>{card.en}</p>
            {flipped && <p className="fade-up" style={{ fontSize: 22 }}>{plain(card[lang])}</p>}
          </div>
          <div className="row" style={{ justifyContent: 'center', gap: 14 }}>
            {!flipped
              ? <button type="button" className="btn" onClick={() => setFlipped(true)}>Show the translation</button>
              : <><button type="button" className="btn line" onClick={() => answer(false)}>I didn’t know it</button><button type="button" className="btn" onClick={() => answer(true)}>I knew it</button></>}
          </div>
        </div>
      ) : (
        <div className="panel stack">
          <h2 style={{ fontSize: 22 }}>Nothing to repeat right now</h2>
          <Says who={guideOf(m.n)} pose={seen ? 'thumbs' : 'stand'} mood={seen ? 'happy' : 'smile'}>
            <p>{seen ? `You went through ${seen} ${seen === 1 ? 'card' : 'cards'}. ` : ''}Come back tomorrow: the words you know will return when it is time to repeat them.</p>
          </Says>
          <Link className="btn line" to={`/modules/${m.n}/test`}>Take the module test</Link>
        </div>
      )}
    </div>
  )
}
