import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'

export const DeleteAccount = () => {
  const { deleteAccount } = useStore()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!password) return setError('Write your password to confirm.')
    setBusy(true)
    try {
      await deleteAccount(password)
      nav('/?deleted=1')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <section className="stack" style={{ '--gap': '14px' }}>
      <h2>Delete account</h2>
      {!open
        ? <p><button type="button" className="btn line small" onClick={() => setOpen(true)}>Delete my account</button></p>
        : (
          <form className="panel stack" style={{ '--gap': '14px', maxWidth: 560, borderColor: 'var(--bad)' }} onSubmit={submit} noValidate>
            <h3>Delete your account?</h3>
            <p>This removes your account and all your progress from the database: test results, ratings, flashcards, drafts and study hours. It cannot be undone.</p>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="del-pass">Your password</label>
              <input id="del-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row">
              <button type="submit" className="btn danger" disabled={busy}>{busy ? 'Deleting…' : 'Delete my account'}</button>
              <button type="button" className="btn line" onClick={() => { setOpen(false); setPassword(''); setError('') }}>Keep my account</button>
            </div>
          </form>
        )}
    </section>
  )
}
