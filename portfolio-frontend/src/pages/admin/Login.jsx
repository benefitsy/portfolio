import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { FiLock, FiUser, FiLogIn, FiAlertCircle } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import './Login.css'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/admin'

  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.username.trim() || !form.password.trim()) {
      setError('Nom d\u2019utilisateur et mot de passe requis.')
      return
    }

    setLoading(true)
    try {
      await login(form.username.trim(), form.password)
      navigate(from, { replace: true })
    } catch (err) {
      const status = err.response?.status
      if (status === 401) {
        setError('Identifiants incorrects.')
      } else {
        setError('Connexion impossible. Vérifiez que l\u2019API est démarrée.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login__card">

        <div className="admin-login__body">
          <h1 className="admin-login__title">Espace administrateur</h1>
          <p className="admin-login__subtitle">Connectez-vous pour gérer le contenu du portfolio.</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="admin-field">
              <label htmlFor="username"><FiUser size={15} /> Nom d'utilisateur</label>
              <input
                id="username"
                name="username"
                type="text"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                placeholder="admin"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="password"><FiLock size={15} /> Mot de passe</label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="admin-login__error">
                <FiAlertCircle size={15} /> {error}
              </p>
            )}

            <button type="submit" className="admin-login__submit" disabled={loading}>
              {loading ? 'Connexion…' : <><FiLogIn size={16} /> Se connecter</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
