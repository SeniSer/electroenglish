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

export const Logo = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="#EFEBFB" />
    <path d="M8 16c2.7-6.5 5.3-6.5 8 0s5.3 6.5 8 0" fill="none" stroke="#3A52BE" strokeWidth="2.5" strokeLinecap="round" />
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
        <Link to="/" className="brand"><Logo /> ElectroEnglish <b>B1</b></Link>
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
