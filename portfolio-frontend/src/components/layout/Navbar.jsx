import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { FiMenu, FiX, FiSun, FiMoon } from 'react-icons/fi'
import Button from '../common/Button'
import useTheme from '../../hooks/useTheme'
import { useProfile } from '../../context/ProfileContext'
import { splitName } from '../../utils/name'
import './Navbar.css'

const LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/a-propos', label: 'À propos' },
  { to: '/competences', label: 'Compétences' },
  { to: '/experiences', label: 'Expériences' },
  { to: '/formations', label: 'Formations' },
  { to: '/realisations', label: 'Réalisations' }
]

export default function Navbar() {
  const { profile } = useProfile()
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const { shortName, initials } = splitName(profile?.fullName || 'RANDRIANTINA Benefitsy Andréo')

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const linkClass = ({ isActive }) => `navbar__link${isActive ? ' navbar__link--active' : ''}`

  return (
    <header className={`navbar${scrolled || open ? ' navbar--raised' : ''}`}>
      <div className="container navbar__inner">
        <Link to="/" className="brand" aria-label={`${shortName} — accueil`}>
          <span className="brand__mark" aria-hidden="true">
            {initials}
          </span>
          <span className="brand__name">{shortName}</span>
        </Link>

        <nav className="navbar__links" aria-label="Navigation principale">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
          >
            {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>
          <span className="navbar__cta">
            <Button to="/contact" size="sm">
              Me contacter
            </Button>
          </span>
          <button
            type="button"
            className="icon-btn navbar__toggle"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {open ? <FiX size={19} /> : <FiMenu size={19} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-mobile" className="navbar__drawer" aria-label="Menu mobile">
          {[...LINKS, { to: '/contact', label: 'Contact' }].map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
