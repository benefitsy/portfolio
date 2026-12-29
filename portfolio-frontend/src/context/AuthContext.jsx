import { createContext, useContext, useState, useCallback } from 'react'
import * as authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getStoredUser())
  const [isAuthenticated, setIsAuthenticated] = useState(() => authService.isAuthenticated())

  const handleLogin = useCallback(async (username, password) => {
    const data = await authService.login(username, password)
    setUser({ username: data.username, email: data.email, fullName: data.fullName })
    setIsAuthenticated(true)
    return data
  }, [])

  const handleLogout = useCallback(() => {
    authService.logout()
    setUser(null)
    setIsAuthenticated(false)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login: handleLogin, logout: handleLogout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth doit être utilisé à l\u2019intérieur de <AuthProvider>')
  }
  return ctx
}
