import { useEffect, useState } from 'react'
import { Figure } from './Engineer.jsx'

// The end of a module test: an engineer closes the module's switch with a hot
// stick, the current runs down the feeder and the lights in the town come on.
//   state "open"     the switch stays open and the town is dark
//   state "closing"  plays the whole story once
//   state "closed"   shows its last picture
// Everything is worked out from one clock, so the stick never leaves the blade.

const LENGTH = 3.2 // seconds
const LINE_Y = 60
const CONTACT = 204
const PIVOT = 300
const BLADE = PIVOT - CONTACT
const OPEN_ANGLE = 48
const GROUND = 282
const SCALE = .85
const CENTRE = 125 // the engineer's place

const clamp = (v) => Math.max(0, Math.min(1, v))
const part = (t, from, to) => clamp((t - from) / (to - from))
const smooth = (v) => v * v * (3 - 2 * v)
const mix = (a, b, v) => a + (b - a) * v
const rad = (deg) => (deg * Math.PI) / 180

const HOUSES = [
  { x: 372, w: 44, h: 74, windows: [[8, 14], [26, 14], [8, 36], [26, 36]], on: 2.1 },
  { x: 422, w: 56, h: 112, windows: [[9, 14], [34, 14], [9, 38], [34, 38], [9, 62], [34, 62], [9, 86]], on: 2.25 },
  { x: 484, w: 50, h: 60, windows: [[9, 16], [30, 16]], roof: true, on: 2.4 },
]
const STARS = [[56, 34], [110, 32], [262, 24], [330, 110], [392, 22], [452, 34], [526, 58], [540, 18], [330, 28]]
const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  x: 20 + i * 20.5, delay: ((i * 5) % 13) * .045, turn: (i * 67) % 360,
  color: ['#F7C95C', '#B9A8FF', '#8FA6FF', '#FFFFFF'][i % 4], bolt: i % 3 === 0,
}))

const useClock = (running) => {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!running) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setT(LENGTH)
    let frame
    let start
    const tick = (now) => {
      start ??= now
      const passed = Math.min(LENGTH, (now - start) / 1000)
      setT(passed)
      if (passed < LENGTH) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running])
  return t
}

export const SwitchScene = ({ who, state, cheering = true }) => {
  const clock = useClock(state === 'closing')
  const t = state === 'open' ? 0 : state === 'closed' ? LENGTH : clock

  const push = part(t, .7, 1.4) ** 2 // slow start, hard contact
  const live = part(t, 1.4, 2.1)
  const rest = smooth(part(t, 1.7, 2.1)) // stick down, thumb up
  const jump = Math.sin(part(t, 2.1, 2.5) * Math.PI) * 14

  // The blade and the stick that pushes its end
  const angle = rad(mix(OPEN_ANGLE, 0, push))
  const end = { x: PIVOT - BLADE * Math.cos(angle), y: LINE_Y + BLADE * Math.sin(angle) }
  const lean = rad(mix(mix(130, 112, push), 90, rest))
  const tip = { x: mix(end.x, 184, rest), y: mix(end.y, 104, rest) - jump }
  const along = (d) => ({ x: tip.x + Math.cos(lean) * d, y: tip.y + Math.sin(lean) * d })
  const grip = along(91)
  const lowGrip = along(113)
  const stickEnd = along(150)

  // From the scene to the engineer's own coordinates
  const top = GROUND - 226 * SCALE - Math.sin(push * Math.PI / 2) * 10 * (1 - rest) - jump
  const left = CENTRE - 80 * SCALE
  const own = (p) => ({ x: (p.x - left) / SCALE, y: (p.y - top) / SCALE })
  const holding = own(lowGrip)
  const thumbs = rest > .5 && cheering
  const hands = {
    right: { ...own(grip), hand: 'fist' },
    left: thumbs || rest > 0
      ? { x: mix(holding.x, cheering ? 20 : 31, rest), y: mix(holding.y, cheering ? 122 : 174, rest), hand: thumbs ? 'thumb' : 'fist' }
      : { ...holding, hand: 'fist' },
  }
  const mood = rest > .5 ? (cheering ? 'happy' : 'kind') : push > 0 ? 'effort' : state === 'open' ? 'kind' : 'smile'
  const a = own(tip)
  const b = own(stickEnd)
  const stick = (
    <g strokeLinecap="round">
      <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke="#F7C95C" strokeWidth="6" />
      <circle cx={a.x} cy={a.y} r="6" fill="#A23A49" />
    </g>
  )
  const wire = `M${PIVOT} ${LINE_Y}H352V${GROUND - 128}H560`
  const contactDone = t >= 1.4

  return (
    <svg className="switch-scene" viewBox="0 0 560 300" aria-hidden="true">
      <rect width="560" height="300" fill="#27306F" />
      {STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="#C9CEF0" />)}
      <rect y={GROUND} width="560" height="18" fill="#3D488F" />

      {/* The town */}
      {HOUSES.map((h) => {
        const lit = t >= h.on
        const y = GROUND - h.h
        return (
          <g key={h.x}>
            {h.roof && <path d={`M${h.x - 6} ${y}L${h.x + h.w / 2} ${y - 26}L${h.x + h.w + 6} ${y}Z`} fill="#6A74B8" />}
            <rect x={h.x} y={y} width={h.w} height={h.h} fill="#4C579F" />
            {h.windows.map(([wx, wy], i) => <rect key={i} className="window" x={h.x + wx} y={y + wy} width="12" height="14" rx="1.5" fill={lit ? '#F7C95C' : '#343E82'} style={{ transitionDelay: `${i * .04}s` }} />)}
            {h.roof && <rect x={h.x + 19} y={y + 38} width="13" height="22" fill="#343E82" />}
          </g>
        )
      })}

      {/* The feeder: busbar, contact, blade, line to the town */}
      <g fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 22V98" stroke="#F7C95C" strokeWidth="10" />
        <path d={`M24 ${LINE_Y}H${CONTACT}`} stroke="#F7C95C" />
        <path d={`M352 ${GROUND}V${GROUND - 140}M342 ${GROUND - 128}H362`} stroke="#6A74B8" />
        <path d={wire} stroke="#7F88C4" />
        <path d={wire} stroke="#F7C95C" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - live} opacity={live > 0 ? 1 : 0} />
        <path d={`M${PIVOT} ${LINE_Y}L${end.x} ${end.y}`} stroke={contactDone ? '#F7C95C' : '#C9CEF0'} strokeWidth="7" />
      </g>
      {[CONTACT, PIVOT].map((x) => <circle key={x} cx={x} cy={LINE_Y} r="7" fill={contactDone || x === CONTACT ? '#F7C95C' : '#C9CEF0'} />)}
      {t >= 1.4 && t < 1.85 && (
        <g stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity={1 - part(t, 1.55, 1.85)}>
          {[200, 235, 270, 305, 340, 20].map((deg) => {
            const from = 12 + part(t, 1.4, 1.7) * 10
            return <path key={deg} d={`M${CONTACT + Math.cos(rad(deg)) * from} ${LINE_Y + Math.sin(rad(deg)) * from}L${CONTACT + Math.cos(rad(deg)) * (from + 9)} ${LINE_Y + Math.sin(rad(deg)) * (from + 9)}`} />
          })}
        </g>
      )}

      <g transform={`translate(${left} ${top}) scale(${SCALE})`}>
        <Figure who={who} onSite pose="working" hands={hands} mood={mood} behindHands={stick} />
      </g>

      {state === 'closing' && t >= 2.1 && t < LENGTH && CONFETTI.map((c, i) => (
        <g key={i} className="confetti" style={{ '--delay': `${c.delay}s` }}>
          <path transform={`translate(${c.x} -12) rotate(${c.turn})`} d={c.bolt ? 'M3 -9L-5 2H0L-3 9L6 -3H1Z' : 'M-4 -3H4V3H-4Z'} fill={c.color} />
        </g>
      ))}
    </svg>
  )
}
