import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useStore } from '../store.jsx'

const LINKS = [
  ['/start', 'Start here'],
  ['/modules', 'Modules'],
  ['/glossary', 'Glossary'],
  ['/grammar', 'Grammar'],
  ['/writing', 'Writing Lab'],
  ['/speaking', 'Speaking Studio'],
]

export const Logo = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
    <rect x="1.5" y="1.5" width="29" height="29" fill="#D8CFF6" stroke="#161A4A" strokeWidth="3" />
    <path d="M8 16c2.7-6.5 5.3-6.5 8 0s5.3 6.5 8 0" fill="none" stroke="#3446B8" strokeWidth="3" />
  </svg>
)

const Header = () => {
  const { user, logout } = useStore()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])
  return (
    <header className={`site-header${open ? ' open' : ''}`}>
      <div className="wrap">
        <Link to="/" className="brand"><Logo /> ElectroEnglish <b>B1</b></Link>
        <button type="button" className="btn small line menu-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close menu' : 'Menu'}
        </button>
        <nav className="nav" aria-label="Main">
          {LINKS.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
        </nav>
        <div className="account">
          {user ? (
            <>
              <button type="button" className="linkish" onClick={logout}>Log out</button>
              <Link className="btn small" to="/progress">My progress</Link>
            </>
          ) : (
            <>
              <Link to="/login" style={{ color: 'var(--ink)' }}>Log in</Link>
              <Link className="btn small" to="/register">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

const Footer = () => (
  <footer className="site-footer">
    <div className="wrap">
      <p style={{ maxWidth: '64ch' }}>
        The digital part of the methodological guide “Professional English for Electrical Engineers: A Self-Study Guide (B1)”,
        to the coursebook “Career Paths: Electrical Engineering” (Express Publishing). [AUTHOR NAME], [UNIVERSITY], [YEAR].
      </p>
      <p className="row" style={{ gap: 20 }}>
        <Link to="/resources">Useful resources</Link>
        <Link to="/learn">Learning to learn</Link>
      </p>
    </div>
  </footer>
)

export const Layout = ({ children }) => (
  <>
    <a href="#main" className="sr-only">Skip to content</a>
    <Header />
    <main id="main">{children}</main>
    <Footer />
  </>
)
