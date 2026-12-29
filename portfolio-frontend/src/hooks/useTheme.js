import { useCallback, useState } from 'react'

/** Thème clair/sombre. Le thème initial est posé par le script d'index.html (préférence enregistrée ou système). */
export default function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  )

  const toggle = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      /* stockage indisponible : le thème reste valable pour la session */
    }
  }, [theme])

  return { theme, toggle }
}
