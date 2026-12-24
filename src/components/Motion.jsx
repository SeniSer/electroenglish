import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Routes, useLocation } from 'react-router-dom'

// The styles for everything here are in the "Motion" part of styles.css.
const LEAVE_MS = 140 // keep equal to the page-out animation

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Sections of one reference page (/grammar/0, /grammar/1) count as the same
// page: only the article changes there, so the whole page does not fade.
const pageOf = ({ pathname }) => pathname.replace(/^\/(grammar|writing|speaking|learn)\/.*/, '/$1')

// Routes that fade the old page out before the new one fades in.
export const PageRoutes = ({ children }) => {
  const location = useLocation()
  const [shown, setShown] = useState(location)
  const leaving = pageOf(location) !== pageOf(shown) && !reducedMotion()
  const current = leaving ? shown : location

  useEffect(() => {
    if (!leaving) return setShown(location)
    const timer = setTimeout(() => setShown(location), LEAVE_MS)
    return () => clearTimeout(timer)
  }, [location, leaving])

  // Go to the top when the new page appears, not while the old one is still visible.
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [current.pathname])

  return (
    <div className={`page ${leaving ? 'leaving' : 'entering'}`}>
      <Routes location={current}>{children}</Routes>
    </div>
  )
}

// Fades and slides its content in, once, when the reader scrolls to it.
// Content that is on the first screen is never hidden.
export const Reveal = ({ className = '', children, ...rest }) => {
  const ref = useRef(null)
  const [waiting, setWaiting] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    const top = el.getBoundingClientRect().top + window.scrollY
    if (reducedMotion() || !('IntersectionObserver' in window) || top < window.innerHeight) return
    setWaiting(true)
    const observer = new IntersectionObserver(([entry]) => {
      // Also show it when the reader has already jumped past it.
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
      setWaiting(false)
      observer.disconnect()
    }, { rootMargin: '0px 0px -12% 0px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref} className={`reveal${waiting ? ' waiting' : ''} ${className}`} {...rest}>{children}</div>
}
