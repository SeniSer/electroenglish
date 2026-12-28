import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { Avatar } from './Avatar.jsx'

const LINKS = [
  ['/start', 'Start here'],
  ['/modules', 'Modules'],
  ['/glossary', 'Glossary'],
  ['/grammar', 'Grammar'],
  ['/writing', 'Writing Lab'],
  ['/speaking', 'Speaking Studio'],
  ['/progress', 'Self-Check and Progress'],
  ['/resources', 'Resources'],
]

/* The letter E as a circuit: a busbar with three branches, the middle one a resistor. Same drawing as public/favicon.svg. */
export const Logo = () => (
  <svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="7" fill="#27306F" />
    <g fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 7v18" strokeWidth="4" />
      <path d="M9 7h14.5M9 25h14.5" />
      <path d="M12.6 16h1l1.6-3.6 2.9 7.2 2.9-7.2 1.6 3.6h1.9" stroke="#F0BD57" />
    </g>
  </svg>
)

const Header = () => {
  const { user } = useStore()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false) }, [pathname])
  return (
    <header className={`site-header${open ? ' open' : ''}`}>
      <div className="wrap">
        <Link to="/" className="brand"><Logo /> <span>ElectroEnglish <b>B1</b></span></Link>
        <button type="button" className="btn small line menu-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav className="nav" aria-label="Main">
          {LINKS.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
        </nav>
        <div className="account">
          {user ? (
            <NavLink to="/profile" className="profile-link" title="Your profile">
              <Avatar user={user} />
              <span className="profile-name"><span className="sr-only">Your profile: </span>{user.name}</span>
            </NavLink>
          ) : (
            <>
              <Link to="/login">Log in</Link>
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

export const Layout = ({ children }) => {
  const { ready, saveError } = useStore()
  return (
    <>
      <a href="#main" className="sr-only">Skip to content</a>
      <Header />
      {saveError && <div className="wrap" style={{ paddingTop: 16 }}><p className="error" role="alert">Your last change was not saved. {saveError}</p></div>}
      <main id="main">{ready ? children : <p className="loading">Loading…</p>}</main>
      <Footer />
    </>
  )
}
