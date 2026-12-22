import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'

const ROLES = [['student', 'A student'], ['engineer', 'A practising engineer'], ['teacher', 'A teacher']]

const LocalNote = () => (
  <p className="small muted" style={{ marginTop: 20, maxWidth: '52ch' }}>
    Accounts are kept in this browser on this computer. If you open the site on another computer, create the account there too, or move your progress with the download on the progress page.
  </p>
)

export const Register = () => {
  const { register } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'student', group: '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setError('Write your name.')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setError('Write a full email address, for example aigerim@mail.kz.')
    if (f.password.length < 8) return setError('The password needs at least 8 characters.')
    try { await register(f); nav('/progress') } catch (err) { setError(err.message) }
  }
  return (
    <div className="wrap section" style={{ maxWidth: 620 }}>
      <h1 style={{ marginBottom: 12 }}>Create your account</h1>
      <p className="lead" style={{ marginBottom: 28 }}>Free. Your ratings, test results and study hours will be kept. Anything you did before signing up moves into the account.</p>
      <form className="panel" onSubmit={submit} noValidate>
        <div className="field"><label htmlFor="r-name">Your name</label><input id="r-name" type="text" autoComplete="name" value={f.name} onChange={set('name')} /></div>
        <div className="field"><label htmlFor="r-email">Email</label><input id="r-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} /></div>
        <div className="field"><label htmlFor="r-pass">Password</label><input id="r-pass" type="password" autoComplete="new-password" aria-describedby="r-pass-h" value={f.password} onChange={set('password')} /><p id="r-pass-h" className="hint">At least 8 characters.</p></div>
        <fieldset className="field" style={{ border: 0, padding: 0, margin: '0 0 18px' }}>
          <legend className="label">I am…</legend>
          <div className="chips">{ROLES.map(([id, label]) => <button key={id} type="button" className="chip" aria-pressed={f.role === id} onClick={() => setF({ ...f, role: id })}>{label}</button>)}</div>
        </fieldset>
        <div className="field"><label htmlFor="r-group">{f.role === 'teacher' ? 'Your group name' : 'Group or teacher (optional)'}</label><input id="r-group" type="text" value={f.group} onChange={set('group')} style={{ maxWidth: 280 }} /><p className="hint">It is printed on your progress log, so your teacher knows whose it is.</p></div>
        {error && <p className="error" role="alert" style={{ marginBottom: 18 }}>{error}</p>}
        <button className="btn" type="submit">Create account</button>
        <p style={{ marginTop: 16 }}>Already have an account? <Link to="/login">Log in</Link></p>
      </form>
      <LocalNote />
    </div>
  )
}

export const Login = () => {
  const { login } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    try { await login(f); nav('/progress') } catch (err) { setError(err.message) }
  }
  return (
    <div className="wrap section" style={{ maxWidth: 560 }}>
      <h1 style={{ marginBottom: 28 }}>Log in</h1>
      <form className="panel" onSubmit={submit} noValidate>
        <div className="field"><label htmlFor="l-email">Email</label><input id="l-email" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div className="field"><label htmlFor="l-pass">Password</label><input id="l-pass" type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        {error && <p className="error" role="alert" style={{ marginBottom: 18 }}>{error}</p>}
        <button className="btn" type="submit">Log in</button>
        <p style={{ marginTop: 16 }}>New here? <Link to="/register">Create an account</Link></p>
      </form>
      <LocalNote />
    </div>
  )
}
