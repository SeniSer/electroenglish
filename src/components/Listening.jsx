import { useRef, useState } from 'react'
import { recordings, dialogues } from '../data/listening.js'

const SPEEDS = [[0.75, 'Slow'], [0.9, 'A little slower'], [1, 'Normal']]
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

const fileUrl = (s) => (s.startsWith('https:') ? s : import.meta.env.BASE_URL + s)

// One recording: player, playback speed and a transcript. Clicking a time in the
// transcript plays the recording from that line. `start` and `end` limit the player to
// a clip of a longer recording.
const Track = ({ src, lines, label, start = 0, end = Infinity }) => {
  const audio = useRef(null)
  const [speed, setSpeed] = useState(1)
  const changeSpeed = (v) => { setSpeed(v); audio.current.playbackRate = v }
  const playFrom = (t) => { audio.current.currentTime = t; audio.current.play() }
  return (
    <div className="stack" style={{ '--gap': '14px' }}>
      <audio ref={audio} controls preload="none" aria-label={label} style={{ width: '100%' }}
        onPlay={(e) => {
          const a = e.currentTarget
          a.playbackRate = speed
          if (a.currentTime < start || a.currentTime >= end) a.currentTime = start
        }}
        onTimeUpdate={(e) => {
          const a = e.currentTarget
          if (a.currentTime >= end && !a.paused) { a.pause(); a.currentTime = start }
        }}>
        {src.map((s) => <source key={s} src={fileUrl(s)} />)}
      </audio>
      {end < Infinity && <p className="small muted">The clip runs from {clock(start)} to {clock(end)} of the original recording and stops by itself.</p>}
      <div className="row" role="group" aria-label="Playback speed" style={{ gap: 8 }}>
        {SPEEDS.map(([v, name]) => (
          <button key={v} type="button" className={`btn small${speed === v ? '' : ' line'}`} aria-pressed={speed === v} onClick={() => changeSpeed(v)}>{name}</button>
        ))}
      </div>
      <details className="fold">
        <summary>Transcript</summary>
        <div>
          <p className="small muted">Select a time to play the recording from that line.</p>
          <ol className="transcript">
            {lines.map((l, i) => (
              <li key={i}>
                <button type="button" onClick={() => playFrom(l.t)} aria-label={`Play from ${clock(l.t)}`}>{clock(l.t)}</button>
                <p>{l.who && <b>{l.who}: </b>}{l.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </details>
    </div>
  )
}

export const Listening = ({ m }) => {
  const dialogue = dialogues[m.n]
  const rec = recordings[m.n]
  const lines = m.listening.lines.map((l, i) => ({ ...l, t: dialogue.times[i] }))
  return (
    <div key={m.n} className="stack" style={{ '--gap': '48px', maxWidth: 820 }}>
      <section className="stack" style={{ '--gap': '16px' }}>
        <h2>{m.listening.title}</h2>
        <p>Listen once for the main idea. Listen again and note the key words. Then open the transcript and listen a third time while you read.</p>
        <Track src={[dialogue.src]} lines={lines} label={m.listening.title} />
        <p className="small muted">Course dialogue, read by computer voices.</p>
      </section>
      {rec && <section className="stack" style={{ '--gap': '16px' }}>
        <h2>Real recording: {rec.title}</h2>
        <p>{rec.about} It was not made for learners, so the speech is faster and less tidy than in the dialogue. You do not need to understand every word.</p>
        <div>
          <p style={{ fontWeight: 600 }}>Listen for the answers:</p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>{rec.questions.map((q) => <li key={q}>{q}</li>)}</ul>
        </div>
        <Track src={rec.src} start={rec.start} end={rec.end} lines={rec.lines} label={rec.title} />
        <p className="small muted">Source: <a href={rec.source} target="_blank" rel="noreferrer">{rec.credit}</a>, {rec.licence}. {rec.edit}</p>
      </section>}
    </div>
  )
}
