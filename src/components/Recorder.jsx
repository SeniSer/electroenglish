import { useEffect, useRef, useState } from 'react'

// Record-and-compare: records the microphone in the browser and plays it back.
// Nothing is uploaded; the recording is lost when the page is closed.
export const Recorder = ({ label = 'Record my answer' }) => {
  const [state, setState] = useState('idle') // idle | recording | done | error
  const [url, setUrl] = useState('')
  const [seconds, setSeconds] = useState(0)
  const rec = useRef(null)
  const timer = useRef(null)

  useEffect(() => () => { clearInterval(timer.current); if (url) URL.revokeObjectURL(url) }, [url])

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks = []
      const mr = new MediaRecorder(stream)
      mr.ondataavailable = (e) => chunks.push(e.data)
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        setUrl(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })))
        setState('done')
      }
      mr.start()
      rec.current = mr
      setSeconds(0)
      timer.current = setInterval(() => setSeconds((s) => s + 1), 1000)
      setState('recording')
    } catch {
      setState('error')
    }
  }
  const stop = () => { clearInterval(timer.current); rec.current?.stop() }
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <div className="stack" style={{ '--gap': '12px' }}>
      <div className="row">
        {state === 'recording'
          ? <button type="button" className="btn" style={{ background: 'var(--bad)' }} onClick={stop}>Stop recording <span style={{ fontVariantNumeric: 'tabular-nums' }}>{time}</span></button>
          : <button type="button" className="btn" onClick={start}>{state === 'done' ? 'Record again' : label}</button>}
      </div>
      {state === 'done' && <audio controls src={url} style={{ width: '100%', maxWidth: 420 }}>Your recording</audio>}
      {state === 'error' && <p className="error">The browser could not use a microphone. Allow microphone access in the address bar, or connect a microphone, then try again.</p>}
    </div>
  )
}
