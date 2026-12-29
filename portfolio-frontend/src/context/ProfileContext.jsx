import { createContext, useContext, useMemo } from 'react'
import useFetch from '../hooks/useFetch'
import { fetchProfile } from '../services/profileService'

const ProfileContext = createContext(null)

/** Charge le profil une seule fois pour tout le site public (navigation, pied de page, pages). */
export function ProfileProvider({ children }) {
  const { data, loading, error } = useFetch(fetchProfile, [])
  const value = useMemo(
    () => ({ profile: data && typeof data === 'object' ? data : null, loading, error }),
    [data, loading, error]
  )
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

export function useProfile() {
  const ctx = useContext(ProfileContext)
  if (!ctx) throw new Error('useProfile doit être utilisé à l’intérieur de <ProfileProvider>')
  return ctx
}
