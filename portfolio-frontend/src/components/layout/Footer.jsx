import { Link } from 'react-router-dom'
import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import { useProfile } from '../../context/ProfileContext'
import { splitName } from '../../utils/name'
import './Footer.css'

const LINKS = [
  { to: '/a-propos', label: 'À propos' },
  { to: '/competences', label: 'Compétences' },
  { to: '/experiences', label: 'Expériences' },
  { to: '/formations', label: 'Formations' },
  { to: '/realisations', label: 'Réalisations' },
  { to: '/contact', label: 'Contact' }
]

export default function Footer() {
  const { profile } = useProfile()
  const { shortName } = splitName(profile?.fullName || '')

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__identity">
          <p className="footer__name">{profile?.fullName || 'Portfolio'}</p>
          {profile?.title && <p>{profile.title}</p>}
          {profile?.address && <p>{profile.address}</p>}
        </div>

        <nav className="footer__nav" aria-label="Pied de page">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="footer__social">
          {profile?.githubUrl && (
            <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <FiGithub size={18} />
            </a>
          )}
          {profile?.linkedinUrl && (
            <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <FiLinkedin size={18} />
            </a>
          )}
          {profile?.email && (
            <a href={`mailto:${profile.email}`} aria-label="Envoyer un email">
              <FiMail size={18} />
            </a>
          )}
        </div>
      </div>

      <div className="container footer__legal">
        <p>
          © {new Date().getFullYear()} {shortName || 'Portfolio'}. Tous droits réservés.
        </p>
      </div>
    </footer>
  )
}
