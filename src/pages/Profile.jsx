import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../components/Avatar.jsx'
import { DeleteAccount } from '../components/DeleteAccount.jsx'
import { ModuleCircuit } from '../components/ModuleCircuit.jsx'
import { currentModule, hoursLogged, modules, moduleStatus, PASS_MARK, unitsOf } from '../lib/course.js'
import { PICTURE_TYPES, toProfilePicture } from '../lib/picture.js'
import { useStore } from '../store.jsx'
import { ROLES } from './Auth.jsx'

const roleName = (role) => (role === 'engineer' ? 'Practising engineer' : 'Student')
const affiliationLabel = (role) => (role === 'engineer' ? 'Company or job title (optional)' : 'University and group (optional)')

const Guest = () => (
  <div className="wrap section stack" style={{ '--gap': '20px' }}>
    <h1>Your profile</h1>
    <p className="lead">Log in to see your profile. Without an account, your work is saved only in this browser.</p>
    <div className="row">
      <Link className="btn" to="/login">Log in</Link>
      <Link className="btn line" to="/register">Create account</Link>
    </div>
  </div>
)

const PictureEditor = () => {
  const { user, updateProfile } = useStore()
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async (makePicture) => {
    setBusy(true)
    setError('')
    try {
      await updateProfile({ picture: await makePicture() })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  const choose = (e) => {
    const file = e.target.files[0]
    e.target.value = '' // so the same file can be chosen again
    if (file) save(() => toProfilePicture(file))
  }

  return (
    <div className="field">
      <p className="label">Profile picture</p>
      <div className="row" style={{ gap: 16 }}>
        <Avatar user={user} size={72} />
        <input ref={input} type="file" accept={PICTURE_TYPES} hidden onChange={choose} />
        <button type="button" className="btn line small" disabled={busy} onClick={() => input.current.click()}>
          {busy ? 'Saving…' : user.picture ? 'Change picture' : 'Add a picture'}
        </button>
        {user.picture && <button type="button" className="linkish" disabled={busy} onClick={() => save(() => null)}>Remove picture</button>}
      </div>
      <p className="hint">JPG, PNG or WebP. The middle of the picture is used. Without a picture, the circle shows the first letter of your name.</p>
      {error && <p className="error" role="alert" style={{ marginTop: 12 }}>{error}</p>}
    </div>
  )
}

const DetailsForm = () => {
  const { user, updateProfile } = useStore()
  const [form, setForm] = useState({ name: user.name, role: user.role, affiliation: user.affiliation })
  const [status, setStatus] = useState('idle') // 'idle' | 'saving' | 'saved'
  const [error, setError] = useState('')
  const change = (field, value) => { setForm({ ...form, [field]: value }); setStatus('idle'); setError('') }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Write your name.')
    setStatus('saving')
    setError('')
    try {
      await updateProfile(form)
      setStatus('saved')
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="p-name">Your name</label><input id="p-name" type="text" autoComplete="name" maxLength={120} value={form.name} onChange={(e) => change('name', e.target.value)} /></div>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: '0 0 18px' }}>
        <legend className="label">I am…</legend>
        <div className="chips">{ROLES.map(([id, label]) => <button key={id} type="button" className="chip" aria-pressed={form.role === id} onClick={() => change('role', id)}>{label}</button>)}</div>
      </fieldset>
      <div className="field"><label htmlFor="p-aff">{affiliationLabel(form.role)}</label><input id="p-aff" type="text" maxLength={160} value={form.affiliation} onChange={(e) => change('affiliation', e.target.value)} /></div>
      {error && <p className="error" role="alert" style={{ marginBottom: 18 }}>{error}</p>}
      <div className="row">
        <button className="btn" type="submit" disabled={status === 'saving'}>{status === 'saving' ? 'Saving…' : 'Save changes'}</button>
        <p role="status" style={{ color: 'var(--ok)' }}>{status === 'saved' ? 'Saved.' : ''}</p>
      </div>
    </form>
  )
}

const ProgressSummary = () => {
  const { data } = useStore()
  const current = currentModule(data)
  const hours = hoursLogged(data)
  const unitCount = modules.reduce((n, m) => n + unitsOf(m).length, 0)
  const stats = [
    ['Modules done', `${modules.filter((m) => moduleStatus(data, m.n) === 'done').length} of ${modules.length}`],
    ['Tests passed', Object.values(data.tests).filter((t) => t.best >= PASS_MARK).length],
    ['Coursebook units done', `${Object.values(data.units).filter(Boolean).length} of ${unitCount}`],
    ['Words in flashcards', Object.values(data.words).filter(Boolean).length],
    ['Study hours in the log', (hours.c + hours.g + hours.w).toFixed(1)],
  ]
  return (
    <section className="profile-progress">
      <div className="row between">
        <h2>Your progress</h2>
        <Link to="/progress">All results and the progress log</Link>
      </div>
      <dl className="stats panel">
        {stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <ModuleCircuit />
      <p><Link className="btn" to={`/modules/${current.n}`}>Continue with Module {current.n}</Link></p>
    </section>
  )
}

export const Profile = () => {
  const { user, logout } = useStore()
  const nav = useNavigate()
  if (!user) return <Guest />
  const leave = () => { nav('/'); logout() }
  return (
    <div className="wrap section profile">
      <header className="profile-head">
        <Avatar user={user} size={112} />
        <div className="who">
          <h1>{user.name}</h1>
          <p className="muted">{roleName(user.role)}{user.affiliation ? `, ${user.affiliation}` : ''}</p>
        </div>
        <button type="button" className="btn line small" onClick={leave}>Log out</button>
      </header>
      <ProgressSummary />
      <section className="stack" style={{ '--gap': '18px', maxWidth: 620 }}>
        <h2>Edit your profile</h2>
        <div className="panel">
          <PictureEditor />
          <DetailsForm />
        </div>
        <p className="small muted">You log in with {user.email}.</p>
      </section>
      <DeleteAccount />
    </div>
  )
}
