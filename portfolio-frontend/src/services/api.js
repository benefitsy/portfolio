import axios from 'axios'
import { API_URL } from '../config'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Intercepteur : attache le token JWT (espace admin) si présent
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Intercepteur : si le token est invalide/expiré (401) sur une route admin,
// on nettoie la session et on renvoie vers la page de login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const isAdminRoute = error.config?.url?.includes('/admin')
    if (status === 401 && isAdminRoute) {
      localStorage.removeItem('jwt_token')
      localStorage.removeItem('admin_user')
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
