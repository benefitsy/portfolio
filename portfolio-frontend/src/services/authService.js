import api from './api'

const TOKEN_KEY = 'jwt_token'
const USER_KEY = 'admin_user'

/**
 * Connecte l'administrateur via POST /api/auth/login.
 * Stocke le token JWT et les infos utilisateur en localStorage.
 */
export async function login(username, password) {
  const { data } = await api.post('/auth/login', { username, password })
  localStorage.setItem(TOKEN_KEY, data.token)
  localStorage.setItem(USER_KEY, JSON.stringify({
    username: data.username,
    email: data.email,
    fullName: data.fullName
  }))
  return data
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY)
  return raw ? JSON.parse(raw) : null
}

export function isAuthenticated() {
  return !!getToken()
}
