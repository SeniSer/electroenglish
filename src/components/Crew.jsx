import { useRef, useState } from 'react'
import { crew, crewIds } from '../data/crew.js'
import { Engineer } from './Engineer.jsx'

// The crew on the main page. They look at the pointer; press one and they
// hop and say something about their job.
export const Crew = ({ greeting }) => {
  const ref = useRef(null)
  const [talk, setTalk] = useState({ who: 'timur', text: greeting, presses: 0 })
  const said = useRef({})

  const speak = (who) => {
    const next = said.current[who] ?? 0
    said.current[who] = next + 1
    const { lines } = crew[who]
    setTalk({ who, text: lines[next % lines.length], presses: talk.presses + 1 })
  }

  const look = (e) => {
    const box = ref.current.getBoundingClientRect()
    const limit = (v) => Math.max(-1, Math.min(1, v))
    ref.current.style.setProperty('--look-x', `${limit((e.clientX - box.left - box.width / 2) / 260) * 3}px`)
    ref.current.style.setProperty('--look-y', `${limit((e.clientY - box.bottom + box.width / 4) / 200) * 3.5}px`)
  }

  return (
    <div className="crew" ref={ref} onPointerMove={look}>
      <div className="bubble" style={{ '--from': crewIds.indexOf(talk.who) }} role="status">
        <p key={talk.presses} className={talk.presses ? 'fade-up' : undefined}><b>{crew[talk.who].name}: </b>{talk.text}</p>
      </div>
      <div className="crew-row">
        {crewIds.map((who) => {
          const speaking = talk.who === who
          return (
            <button key={who} type="button" onClick={() => speak(who)} aria-label={`Talk to ${crew[who].name}, ${crew[who].role}`}>
              <span key={speaking ? talk.presses : 'quiet'} className={speaking && talk.presses ? 'hop' : undefined}>
                <Engineer who={who} pose={speaking ? 'wave' : 'stand'} mood={speaking ? 'happy' : 'smile'} />
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
