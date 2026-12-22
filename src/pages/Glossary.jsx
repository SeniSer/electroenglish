import { useMemo, useState } from 'react'
import { useStore } from '../store.jsx'
import { modules } from '../lib/course.js'
import content from '../data/content.json'

const LETTERS = [...new Set(content.glossary.map((g) => g.en.replace(/^to /, '')[0].toUpperCase()))].sort()
const firstLetter = (g) => g.en.replace(/^to /, '')[0].toUpperCase()

const speak = (text) => {
  if (!('speechSynthesis' in window)) return
  const u = new SpeechSynthesisUtterance(text.replace(/\s*\(.*?\)/g, ''))
  u.lang = 'en-GB'
  u.rate = 0.9
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
}

export const Glossary = () => {
  const { data, update } = useStore()
  const [q, setQ] = useState('')
  const [mod, setMod] = useState('all')
  const [letter, setLetter] = useState('')
  const [onlySaved, setOnlySaved] = useState(false)
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return content.glossary.filter((g) =>
      (mod === 'all' || g.m === mod) &&
      (!letter || firstLetter(g) === letter) &&
      (!onlySaved || data.words[g.en]) &&
      (!s || [g.en, g.kz, g.ru].some((x) => x.toLowerCase().includes(s))))
  }, [q, mod, letter, onlySaved, data.words])
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  return (
    <div className="wrap section">
      <h1 style={{ marginBottom: 10 }}>Technical Glossary</h1>
      <p className="lead" style={{ marginBottom: 28 }}>The key words of all eight modules in English, Kazakh and Russian. Save a word to add it to your flashcards.</p>
      <div className="row" style={{ alignItems: 'flex-end', gap: '16px 24px', marginBottom: 16 }}>
        <div style={{ flex: '1 1 300px', maxWidth: 440 }}>
          <label htmlFor="gq">Find a word in any language</label>
          <input id="gq" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="busbar, шина, шиналар" />
        </div>
        <div style={{ flex: '0 1 320px' }}>
          <label htmlFor="gm">Module</label>
          <select id="gm" value={mod} onChange={(e) => setMod(e.target.value)}>
            <option value="all">All modules</option>
            {modules.map((m) => <option key={m.n} value={String(m.n)}>{m.n}. {m.title}</option>)}
          </select>
        </div>
        <button type="button" className="chip" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>Only my saved words</button>
      </div>
      <div role="group" aria-label="First letter" className="row" style={{ gap: 4, marginBottom: 20 }}>
        {LETTERS.map((l) => (
          <button key={l} type="button" className="chip" style={{ minWidth: 40, padding: '6px 8px', minHeight: 40 }} aria-pressed={letter === l} onClick={() => setLetter(letter === l ? '' : l)}>{l}</button>
        ))}
      </div>
      <p className="small muted" role="status" style={{ marginBottom: 10 }}>{shown.length === 1 ? '1 term' : `${shown.length} terms`}</p>
      {shown.length > 0 ? (
        <div className="table-box">
          <table>
            <thead><tr><th scope="col">English</th><th scope="col">Kazakh</th><th scope="col">Russian</th><th scope="col" className="num">Module</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{shown.map((g) => {
              const saved = !!data.words[g.en]
              return (
                <tr key={g.en}>
                  <td style={{ fontWeight: 600, minWidth: 180 }}>{g.en}</td>
                  <td style={{ minWidth: 160 }}>{g.kz}</td>
                  <td style={{ minWidth: 160 }}>{g.ru}</td>
                  <td className="num">{g.m}</td>
                  <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                    {canSpeak && <button type="button" className="btn line small" aria-label={`Listen: ${g.en}`} onClick={() => speak(g.en)} style={{ marginRight: 8 }}>
                      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8v4h3l4 3V5L6 8z" fill="currentColor" /><path d="M13 7c1.3 1.6 1.3 4.4 0 6M15.5 5c2.4 2.8 2.4 7.2 0 10" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                    </button>}
                    <button type="button" className={`btn small${saved ? '' : ' line'}`} style={{ minWidth: 86 }} aria-pressed={saved}
                      onClick={() => update('words', g.en, saved ? undefined : { box: 0, due: 0 })}>{saved ? 'Saved' : 'Save'}</button>
                  </td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      ) : <p className="panel">No term matches. Check the spelling, choose “All modules”, or clear the letter.</p>}
      <p className="small muted" style={{ marginTop: 18, maxWidth: '70ch' }}>† Kazakh terms marked with a dagger vary between sources; check them with your teacher or a terminological dictionary. The audio uses your computer’s English voice.</p>
    </div>
  )
}
